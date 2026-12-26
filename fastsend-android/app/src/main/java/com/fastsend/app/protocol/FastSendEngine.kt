package com.fastsend.app.protocol

import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.provider.OpenableColumns
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.DatagramPacket
import java.net.HttpURLConnection
import java.net.Inet4Address
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.MulticastSocket
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket
import java.net.URL
import java.net.URLDecoder
import java.net.URLEncoder
import java.security.SecureRandom
import java.security.cert.X509Certificate
import java.util.UUID
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.TimeUnit
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLContext
import javax.net.ssl.TrustManager
import javax.net.ssl.X509TrustManager

class FastSendEngine(
    private val context: Context,
    private val aliasProvider: () -> String,
    private val fingerprint: String
) {
    companion object {
        const val MULTICAST_ADDR = "224.0.0.167"
        const val DEFAULT_PORT = 53317
    }

    interface Listener {
        fun onPeersUpdated(peers: List<PeerDevice>) {}
        fun onIncomingRequest(request: IncomingTransferRequest) {}
        fun onIncomingCancelled(requestIdOrSession: String) {}
        fun onReceiveProgress(sessionId: String, senderAlias: String, fileName: String, receivedBytes: Long, totalBytes: Long) {}
        fun onReceiveComplete(sessionId: String, senderAlias: String, savedFiles: List<SavedFileRecord>) {}
        fun onReceiveError(sessionId: String, message: String) {}
        fun onClipboardReceived(senderAlias: String, text: String) {}
    }

    private data class IncomingSession(
        val sessionId: String,
        val sender: DeviceInfo,
        val files: Map<String, IncomingFileMeta>,
        val tokens: Map<String, String>,
        val completedIds: MutableSet<String> = ConcurrentHashMap.newKeySet(),
        val savedFiles: MutableList<SavedFileRecord> = CopyOnWriteArrayList(),
        val totalBytes: Long,
        @Volatile var receivedBytes: Long = 0L
    )

    private val listeners = CopyOnWriteArrayList<Listener>()
    private val peers = ConcurrentHashMap<String, PeerDevice>()
    private val pendingDecisions = ConcurrentHashMap<String, CompletableFuture<Boolean>>()
    private val activeSessions = ConcurrentHashMap<String, IncomingSession>()
    val recentFiles = CopyOnWriteArrayList<SavedFileRecord>()

    private val ioPool: ExecutorService = Executors.newCachedThreadPool()
    private val scheduler: ScheduledExecutorService = Executors.newSingleThreadScheduledExecutor()

    @Volatile var running: Boolean = false
        private set
    @Volatile var listenPort: Int = DEFAULT_PORT
        private set

    private var serverSocket: ServerSocket? = null
    private var multicastSocket: MulticastSocket? = null

    fun addListener(listener: Listener) {
        listeners.addIfAbsent(listener)
    }

    fun removeListener(listener: Listener) {
        listeners.remove(listener)
    }

    fun getDeviceInfo(announce: Boolean = false): DeviceInfo = DeviceInfo(
        alias = aliasProvider(),
        version = "2.1",
        deviceModel = "${Build.MANUFACTURER} ${Build.MODEL}".trim(),
        deviceType = "mobile",
        fingerprint = fingerprint,
        port = listenPort,
        protocol = "http",
        download = false,
        announce = announce
    )

    fun getPeers(): List<PeerDevice> = peers.values.sortedBy { it.info.alias.lowercase() }

    fun start() {
        if (running) return
        running = true
        startHttpServer()
        startUdpDiscovery()
        scheduler.scheduleAtFixedRate({ if (running) announce() }, 0, 6, TimeUnit.SECONDS)
        scheduler.scheduleAtFixedRate({ if (running) prunePeers() }, 10, 10, TimeUnit.SECONDS)
    }

    fun stop() {
        running = false
        try { serverSocket?.close() } catch (_: Exception) {}
        try { multicastSocket?.close() } catch (_: Exception) {}
        serverSocket = null
        multicastSocket = null
        pendingDecisions.values.forEach { it.complete(false) }
        pendingDecisions.clear()
        activeSessions.clear()
    }

    fun respondIncoming(requestId: String, accept: Boolean) {
        pendingDecisions.remove(requestId)?.complete(accept)
    }

    private fun getActiveWifiInterfaces(): List<NetworkInterface> {
        val list = ArrayList<NetworkInterface>()
        try {
            val ifaces = NetworkInterface.getNetworkInterfaces() ?: return list
            while (ifaces.hasMoreElements()) {
                val nif = ifaces.nextElement()
                if (!nif.isUp || nif.isLoopback || nif.isVirtual) continue
                val hasIpv4 = nif.inetAddresses.toList().any { it is Inet4Address && !it.isLoopbackAddress }
                if (hasIpv4) list.add(nif)
            }
        } catch (_: Exception) {
        }
        return list
    }

    fun rejoinMulticast() {
        ioPool.execute {
            val sock = multicastSocket ?: return@execute
            val groupAddr = InetSocketAddress(InetAddress.getByName(MULTICAST_ADDR), DEFAULT_PORT)
            val ifaces = getActiveWifiInterfaces()
            if (ifaces.isEmpty()) {
                try {
                    @Suppress("DEPRECATION")
                    sock.joinGroup(InetAddress.getByName(MULTICAST_ADDR))
                } catch (_: Exception) {
                }
            } else {
                for (nif in ifaces) {
                    try {
                        sock.joinGroup(groupAddr, nif)
                    } catch (_: Exception) {
                    }
                }
            }
            announce()
        }
    }

    fun announce() {
        ioPool.execute {
            try {
                val sock = multicastSocket ?: return@execute
                val payload = getDeviceInfo(announce = true).toJson(true).toString().toByteArray(Charsets.UTF_8)
                val group = InetAddress.getByName(MULTICAST_ADDR)
                val ifaces = getActiveWifiInterfaces()
                if (ifaces.isEmpty()) {
                    sock.send(DatagramPacket(payload, payload.size, group, DEFAULT_PORT))
                } else {
                    for (nif in ifaces) {
                        try {
                            sock.networkInterface = nif
                            sock.send(DatagramPacket(payload, payload.size, group, DEFAULT_PORT))
                        } catch (_: Exception) {
                        }
                    }
                }
                // Broadcast fallback for networks/phones that filter multicast when screen is off
                val broadcast = InetAddress.getByName("255.255.255.255")
                sock.send(DatagramPacket(payload, payload.size, broadcast, DEFAULT_PORT))
            } catch (_: Exception) {
            }
        }
    }

    fun loadSavedDownloads(): List<SavedFileRecord> {
        val result = ArrayList<SavedFileRecord>()
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val projection = arrayOf(
                    MediaStore.Downloads._ID,
                    MediaStore.Downloads.DISPLAY_NAME,
                    MediaStore.Downloads.SIZE,
                    MediaStore.Downloads.DATE_ADDED,
                    MediaStore.Downloads.RELATIVE_PATH
                )
                val selection = "${MediaStore.Downloads.RELATIVE_PATH} LIKE ?"
                val selectionArgs = arrayOf("%FastSend%")
                val sortOrder = "${MediaStore.Downloads.DATE_ADDED} DESC"
                context.contentResolver.query(
                    MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                    projection,
                    selection,
                    selectionArgs,
                    sortOrder
                )?.use { cursor ->
                    val idCol = cursor.getColumnIndexOrThrow(MediaStore.Downloads._ID)
                    val nameCol = cursor.getColumnIndexOrThrow(MediaStore.Downloads.DISPLAY_NAME)
                    val sizeCol = cursor.getColumnIndexOrThrow(MediaStore.Downloads.SIZE)
                    val dateCol = cursor.getColumnIndexOrThrow(MediaStore.Downloads.DATE_ADDED)
                    while (cursor.moveToNext() && result.size < 40) {
                        val id = cursor.getLong(idCol)
                        val name = cursor.getString(nameCol) ?: "file"
                        val size = cursor.getLong(sizeCol)
                        val dateSec = cursor.getLong(dateCol)
                        val uri = android.content.ContentUris.withAppendedId(
                            MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                            id
                        )
                        result.add(
                            SavedFileRecord(
                                fileName = name,
                                size = size,
                                senderAlias = "Downloads/FastSend",
                                uri = uri,
                                timestampMs = dateSec * 1000L
                            )
                        )
                    }
                }
            } else {
                @Suppress("DEPRECATION")
                val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "FastSend")
                val files = dir.listFiles()?.sortedByDescending { it.lastModified() }.orEmpty()
                for (f in files.take(40)) {
                    if (f.isFile) {
                        result.add(
                            SavedFileRecord(
                                fileName = f.name,
                                size = f.length(),
                                senderAlias = "Downloads/FastSend",
                                uri = Uri.fromFile(f),
                                timestampMs = f.lastModified()
                            )
                        )
                    }
                }
            }
        } catch (_: Exception) {
        }
        return if (result.isNotEmpty()) result else recentFiles.toList()
    }

    private fun startHttpServer() {
        var port = DEFAULT_PORT
        var bound: ServerSocket? = null
        while (port < DEFAULT_PORT + 20) {
            try {
                val ss = ServerSocket()
                ss.reuseAddress = true
                ss.bind(InetSocketAddress(port))
                bound = ss
                break
            } catch (_: Exception) {
                port++
            }
        }
        val srv = bound ?: return
        listenPort = srv.localPort
        serverSocket = srv

        ioPool.execute {
            while (running && !srv.isClosed) {
                try {
                    val client = srv.accept()
                    ioPool.execute { handleHttpClient(client) }
                } catch (_: Exception) {
                    if (!running) break
                }
            }
        }
    }

    private fun startUdpDiscovery() {
        ioPool.execute {
            try {
                val sock = MulticastSocket(null)
                sock.reuseAddress = true
                sock.broadcast = true
                sock.bind(InetSocketAddress(DEFAULT_PORT))
                multicastSocket = sock

                val groupAddr = InetSocketAddress(InetAddress.getByName(MULTICAST_ADDR), DEFAULT_PORT)
                val ifaces = getActiveWifiInterfaces()
                if (ifaces.isEmpty()) {
                    try {
                        @Suppress("DEPRECATION")
                        sock.joinGroup(InetAddress.getByName(MULTICAST_ADDR))
                    } catch (_: Exception) {
                    }
                } else {
                    for (nif in ifaces) {
                        try {
                            sock.joinGroup(groupAddr, nif)
                        } catch (_: Exception) {
                        }
                    }
                }

                val buf = ByteArray(8192)
                while (running && !sock.isClosed) {
                    val packet = DatagramPacket(buf, buf.size)
                    sock.receive(packet)
                    val text = String(packet.data, 0, packet.length, Charsets.UTF_8)
                    val ip = packet.address.hostAddress ?: continue
                    try {
                        val json = JSONObject(text)
                        val info = DeviceInfo.fromJson(json)
                        if (info.fingerprint.isBlank() || info.fingerprint == fingerprint) continue
                        upsertPeer(PeerDevice(info = info, ip = ip))
                        if (info.announce) {
                            respondToPeer(ip, info.port, info.protocol)
                        }
                    } catch (_: Exception) {
                    }
                }
            } catch (_: Exception) {
            }
        }
    }

    private fun respondToPeer(ip: String, port: Int, protocol: String) {
        ioPool.execute {
            try {
                val body = getDeviceInfo(false).toJson(false).toString()
                val conn = openConnection("$protocol://$ip:$port/api/localsend/v2/register", "POST", 3000)
                conn.setRequestProperty("Content-Type", "application/json")
                conn.doOutput = true
                conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                conn.responseCode
                conn.disconnect()
            } catch (_: Exception) {
                try {
                    val payload = getDeviceInfo(false).toJson(false).toString().toByteArray(Charsets.UTF_8)
                    val group = InetAddress.getByName(MULTICAST_ADDR)
                    multicastSocket?.send(DatagramPacket(payload, payload.size, group, DEFAULT_PORT))
                } catch (_: Exception) {
                }
            }
        }
    }

    private fun upsertPeer(peer: PeerDevice) {
        peers[peer.info.fingerprint] = peer
        val snapshot = getPeers()
        listeners.forEach { it.onPeersUpdated(snapshot) }
    }

    private fun prunePeers() {
        val now = System.currentTimeMillis()
        var changed = false
        for ((key, peer) in peers) {
            if (now - peer.lastSeenMs > 45_000L) {
                peers.remove(key)
                changed = true
            }
        }
        if (changed) {
            val snapshot = getPeers()
            listeners.forEach { it.onPeersUpdated(snapshot) }
        }
    }

    private fun handleHttpClient(socket: Socket) {
        socket.use { sock ->
            try {
                sock.soTimeout = 60_000
                val input = BufferedInputStream(sock.getInputStream(), 64 * 1024)
                val output = sock.getOutputStream()

                val requestLine = readLine(input) ?: return
                val parts = requestLine.split(" ")
                if (parts.size < 2) return
                val method = parts[0].uppercase()
                val fullPath = parts[1]

                val headers = HashMap<String, String>()
                while (true) {
                    val line = readLine(input) ?: break
                    if (line.isEmpty()) break
                    val idx = line.indexOf(':')
                    if (idx > 0) {
                        headers[line.substring(0, idx).trim().lowercase()] = line.substring(idx + 1).trim()
                    }
                }

                val pathOnly = fullPath.substringBefore('?')
                val query = parseQuery(fullPath.substringAfter('?', ""))
                val contentLength = headers["content-length"]?.toLongOrNull() ?: 0L
                val isChunked = headers["transfer-encoding"]?.lowercase()?.contains("chunked") == true
                val remoteIp = sock.inetAddress.hostAddress ?: ""

                when {
                    method == "GET" && pathOnly == "/api/localsend/v2/info" -> {
                        writeJsonResponse(output, 200, getDeviceInfo(false).toJson(false).toString())
                    }

                    method == "POST" && pathOnly == "/api/localsend/v2/register" -> {
                        val bodyBytes = readFixedOrChunked(input, contentLength, isChunked, 2 * 1024 * 1024)
                        val json = JSONObject(String(bodyBytes, Charsets.UTF_8))
                        val info = DeviceInfo.fromJson(json)
                        if (info.fingerprint.isNotBlank() && info.fingerprint != fingerprint) {
                            upsertPeer(PeerDevice(info = info, ip = remoteIp))
                        }
                        writeJsonResponse(output, 200, getDeviceInfo(false).toJson(false).toString())
                    }

                    method == "POST" && pathOnly == "/api/localsend/v2/prepare-upload" -> {
                        val bodyBytes = readFixedOrChunked(input, contentLength, isChunked, 5 * 1024 * 1024)
                        val json = JSONObject(String(bodyBytes, Charsets.UTF_8))
                        val sender = DeviceInfo.fromJson(json.getJSONObject("info"))
                        val filesObj = json.getJSONObject("files")
                        val fileMap = LinkedHashMap<String, IncomingFileMeta>()
                        var totalBytes = 0L
                        val keys = filesObj.keys()
                        while (keys.hasNext()) {
                            val fid = keys.next()
                            val f = filesObj.getJSONObject(fid)
                            val meta = IncomingFileMeta(
                                id = f.optString("id", fid),
                                fileName = f.optString("fileName", "file"),
                                size = f.optLong("size", 0L),
                                fileType = f.optString("fileType", "application/octet-stream")
                            )
                            fileMap[fid] = meta
                            totalBytes += meta.size
                        }

                        val requestId = UUID.randomUUID().toString()
                        val decisionFuture = CompletableFuture<Boolean>()
                        pendingDecisions[requestId] = decisionFuture

                        val reqObj = IncomingTransferRequest(
                            requestId = requestId,
                            sender = sender,
                            files = fileMap.values.toList(),
                            totalBytes = totalBytes
                        )
                        listeners.forEach { it.onIncomingRequest(reqObj) }

                        val accepted = try {
                            decisionFuture.get(45, TimeUnit.SECONDS)
                        } catch (_: Exception) {
                            pendingDecisions.remove(requestId)
                            listeners.forEach { it.onIncomingCancelled(requestId) }
                            false
                        }

                        if (!accepted) {
                            writeJsonResponse(output, 403, """{"message":"Rejected"}""")
                            return
                        }

                        val sessionId = UUID.randomUUID().toString()
                        val tokens = HashMap<String, String>()
                        val tokensJson = JSONObject()
                        for (fid in fileMap.keys) {
                            val tok = UUID.randomUUID().toString().replace("-", "")
                            tokens[fid] = tok
                            tokensJson.put(fid, tok)
                        }

                        activeSessions[sessionId] = IncomingSession(
                            sessionId = sessionId,
                            sender = sender,
                            files = fileMap,
                            tokens = tokens,
                            totalBytes = totalBytes
                        )

                        val respJson = JSONObject().apply {
                            put("sessionId", sessionId)
                            put("files", tokensJson)
                        }
                        writeJsonResponse(output, 200, respJson.toString())
                    }

                    method == "POST" && pathOnly == "/api/localsend/v2/upload" -> {
                        val sessionId = query["sessionId"] ?: ""
                        val fileId = query["fileId"] ?: ""
                        val token = query["token"] ?: ""

                        val session = activeSessions[sessionId]
                        val fileMeta = session?.files?.get(fileId)
                        if (session == null || fileMeta == null || session.tokens[fileId] != token) {
                            writeJsonResponse(output, 403, """{"message":"Invalid session or token"}""")
                            return
                        }

                        val savedUri = streamToDownloads(
                            fileName = fileMeta.fileName,
                            mimeType = fileMeta.fileType,
                            input = input,
                            contentLength = if (contentLength > 0) contentLength else fileMeta.size,
                            isChunked = isChunked
                        ) { delta ->
                            session.receivedBytes += delta
                            listeners.forEach {
                                it.onReceiveProgress(
                                    sessionId = sessionId,
                                    senderAlias = session.sender.alias,
                                    fileName = fileMeta.fileName,
                                    receivedBytes = session.receivedBytes,
                                    totalBytes = session.totalBytes
                                )
                            }
                        }

                        val record = SavedFileRecord(
                            fileName = fileMeta.fileName,
                            size = fileMeta.size,
                            senderAlias = session.sender.alias,
                            uri = savedUri
                        )
                        session.savedFiles.add(record)
                        session.completedIds.add(fileId)
                        recentFiles.add(0, record)
                        if (recentFiles.size > 30) recentFiles.removeAt(recentFiles.lastIndex)

                        writeJsonResponse(output, 200, """{"status":"ok"}""")

                        if (session.completedIds.size >= session.files.size) {
                            activeSessions.remove(sessionId)
                            listeners.forEach {
                                it.onReceiveComplete(sessionId, session.sender.alias, session.savedFiles.toList())
                            }
                        }
                    }

                    method == "POST" && pathOnly == "/api/fastsend/v1/clipboard" -> {
                        val bodyBytes = readFixedOrChunked(input, contentLength, isChunked, 512 * 1024)
                        val json = JSONObject(String(bodyBytes, Charsets.UTF_8))
                        val text = json.optString("text", "")
                        val senderAlias = json.optString("senderAlias", "ElevBot")
                        if (text.isNotEmpty()) {
                            listeners.forEach { it.onClipboardReceived(senderAlias, text) }
                            writeJsonResponse(output, 200, """{"ok":true}""")
                        } else {
                            writeJsonResponse(output, 400, """{"message":"Empty text"}""")
                        }
                    }

                    method == "POST" && pathOnly == "/api/localsend/v2/cancel" -> {
                        val sessionId = query["sessionId"] ?: ""
                        if (sessionId.isNotEmpty()) {
                            activeSessions.remove(sessionId)
                            listeners.forEach { it.onIncomingCancelled(sessionId) }
                        }
                        writeJsonResponse(output, 200, """{"status":"cancelled"}""")
                    }

                    else -> {
                        writeJsonResponse(output, 404, """{"message":"Not found"}""")
                    }
                }
            } catch (e: Exception) {
                try {
                    writeJsonResponse(sock.getOutputStream(), 500, """{"message":"Server error"}""")
                } catch (_: Exception) {
                }
            }
        }
    }

    private fun streamToDownloads(
        fileName: String,
        mimeType: String,
        input: InputStream,
        contentLength: Long,
        isChunked: Boolean,
        onBytes: (Long) -> Unit
    ): Uri? {
        val safeName = fileName.replace(Regex("[<>:\"/\\\\|?*\\x00-\\x1F]"), "_").ifBlank { "file" }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                put(MediaStore.Downloads.MIME_TYPE, mimeType.ifBlank { "application/octet-stream" })
                put(MediaStore.Downloads.RELATIVE_PATH, "${Environment.DIRECTORY_DOWNLOADS}/FastSend")
                put(MediaStore.Downloads.IS_PENDING, 1)
            }
            val resolver = context.contentResolver
            val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("Gagal membuat file di Downloads")

            resolver.openOutputStream(uri)?.use { out ->
                copyRequestStream(input, out, contentLength, isChunked, onBytes)
            }

            values.clear()
            values.put(MediaStore.Downloads.IS_PENDING, 0)
            resolver.update(uri, values, null, null)
            return uri
        } else {
            @Suppress("DEPRECATION")
            val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "FastSend")
            dir.mkdirs()
            val outFile = uniqueFile(dir, safeName)
            FileOutputStream(outFile).use { out ->
                copyRequestStream(input, out, contentLength, isChunked, onBytes)
            }
            return Uri.fromFile(outFile)
        }
    }

    private fun uniqueFile(dir: File, name: String): File {
        var candidate = File(dir, name)
        if (!candidate.exists()) return candidate
        val dot = name.lastIndexOf('.')
        val stem = if (dot > 0) name.substring(0, dot) else name
        val ext = if (dot > 0) name.substring(dot) else ""
        var i = 1
        while (candidate.exists()) {
            candidate = File(dir, "$stem ($i)$ext")
            i++
        }
        return candidate
    }

    private fun copyRequestStream(
        input: InputStream,
        output: OutputStream,
        contentLength: Long,
        isChunked: Boolean,
        onBytes: (Long) -> Unit
    ) {
        val buffer = ByteArray(64 * 1024)
        var lastEmit = 0L
        var acc = 0L
        if (isChunked) {
            while (true) {
                val sizeLine = readLine(input)?.trim() ?: break
                val chunkSize = sizeLine.substringBefore(';').toIntOrNull(16) ?: break
                if (chunkSize == 0) {
                    readLine(input)
                    break
                }
                var remaining = chunkSize
                while (remaining > 0) {
                    val read = input.read(buffer, 0, minOf(buffer.size, remaining))
                    if (read <= 0) break
                    output.write(buffer, 0, read)
                    remaining -= read
                    acc += read
                    val now = System.currentTimeMillis()
                    if (now - lastEmit >= 80) {
                        onBytes(acc)
                        acc = 0L
                        lastEmit = now
                    }
                }
                readLine(input) // trailing CRLF
            }
        } else {
            var remaining = contentLength
            while (remaining > 0) {
                val toRead = minOf(buffer.size.toLong(), remaining).toInt()
                val read = input.read(buffer, 0, toRead)
                if (read <= 0) break
                output.write(buffer, 0, read)
                remaining -= read
                acc += read
                val now = System.currentTimeMillis()
                if (now - lastEmit >= 80) {
                    onBytes(acc)
                    acc = 0L
                    lastEmit = now
                }
            }
        }
        if (acc > 0) onBytes(acc)
        output.flush()
    }

    fun sendUrisToPeer(
        peer: PeerDevice,
        uris: List<Uri>,
        onStatus: (status: String, percent: Int) -> Unit
    ): Result<Int> {
        return try {
            val resolver = context.contentResolver
            val items = uris.mapNotNull { uri ->
                var name = "file"
                var size = 0L
                resolver.query(uri, null, null, null, null)?.use { cursor ->
                    if (cursor.moveToFirst()) {
                        val nameIdx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                        val sizeIdx = cursor.getColumnIndex(OpenableColumns.SIZE)
                        if (nameIdx >= 0) name = cursor.getString(nameIdx) ?: "file"
                        if (sizeIdx >= 0) size = cursor.getLong(sizeIdx)
                    }
                }
                val mime = resolver.getType(uri) ?: "application/octet-stream"
                Triple(UUID.randomUUID().toString().take(8), uri, Triple(name, size, mime))
            }

            if (items.isEmpty()) return Result.failure(IllegalArgumentException("Tidak ada file valid"))

            val totalBytes = items.sumOf { it.third.second }
            val filesJson = JSONObject()
            for ((fid, _, meta) in items) {
                filesJson.put(fid, JSONObject().apply {
                    put("id", fid)
                    put("fileName", meta.first)
                    put("size", meta.second)
                    put("fileType", meta.third)
                    put("sha256", JSONObject.NULL)
                    put("preview", JSONObject.NULL)
                })
            }

            val prepBody = JSONObject().apply {
                put("info", getDeviceInfo(false).toJson(false))
                put("files", filesJson)
            }.toString()

            onStatus("Menunggu konfirmasi ${peer.info.alias}...", 0)

            val base = "${peer.info.protocol}://${peer.ip}:${peer.info.port}"
            val prepConn = openConnection("$base/api/localsend/v2/prepare-upload", "POST", 48_000)
            prepConn.setRequestProperty("Content-Type", "application/json")
            prepConn.doOutput = true
            prepConn.outputStream.use { it.write(prepBody.toByteArray(Charsets.UTF_8)) }

            val prepCode = prepConn.responseCode
            val prepText = (if (prepCode in 200..299) prepConn.inputStream else prepConn.errorStream)
                ?.bufferedReader()?.readText().orEmpty()
            prepConn.disconnect()

            if (prepCode == 403) return Result.failure(IllegalStateException("Ditolak oleh ${peer.info.alias}"))
            if (prepCode != 200) return Result.failure(IllegalStateException("Gagal (HTTP $prepCode)"))

            val prepResp = JSONObject(prepText)
            val sessionId = prepResp.getString("sessionId")
            val tokenObj = prepResp.getJSONObject("files")

            var sentTotal = 0L
            for ((idx, item) in items.withIndex()) {
                val (fid, uri, meta) = item
                val token = tokenObj.optString(fid)
                if (token.isEmpty()) continue

                val uploadUrl = "$base/api/localsend/v2/upload?sessionId=${enc(sessionId)}&fileId=${enc(fid)}&token=${enc(token)}"
                val upConn = openConnection(uploadUrl, "POST", 60_000)
                upConn.setRequestProperty("Content-Type", "application/octet-stream")
                if (meta.second > 0) {
                    upConn.setFixedLengthStreamingMode(meta.second)
                } else {
                    upConn.setChunkedStreamingMode(64 * 1024)
                }
                upConn.doOutput = true

                resolver.openInputStream(uri)?.use { input ->
                    upConn.outputStream.use { out ->
                        val buf = ByteArray(64 * 1024)
                        while (true) {
                            val r = input.read(buf)
                            if (r <= 0) break
                            out.write(buf, 0, r)
                            sentTotal += r
                            val pct = if (totalBytes > 0) ((sentTotal * 100) / totalBytes).toInt().coerceIn(0, 100) else 100
                            onStatus("Mengirim (${idx + 1}/${items.size}): ${meta.first}", pct)
                        }
                        out.flush()
                    }
                }

                val upCode = upConn.responseCode
                upConn.disconnect()
                if (upCode !in 200..299) {
                    return Result.failure(IllegalStateException("Upload gagal (HTTP $upCode)"))
                }
            }

            onStatus("Terkirim ke ${peer.info.alias}", 100)
            Result.success(items.size)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun sendClipboardToPeer(peer: PeerDevice, text: String): Result<Unit> {
        return try {
            val base = "${peer.info.protocol}://${peer.ip}:${peer.info.port}"
            val conn = openConnection("$base/api/fastsend/v1/clipboard", "POST", 6_000)
            conn.setRequestProperty("Content-Type", "application/json")
            conn.doOutput = true
            val body = JSONObject().apply {
                put("senderAlias", getDeviceInfo(false).alias)
                put("text", text)
            }.toString()
            conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val code = conn.responseCode
            conn.disconnect()
            if (code == 200) Result.success(Unit) else Result.failure(IllegalStateException("HTTP $code"))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private fun enc(v: String): String = URLEncoder.encode(v, "UTF-8")

    private fun openConnection(urlStr: String, method: String, timeoutMs: Int): HttpURLConnection {
        val conn = URL(urlStr).openConnection() as HttpURLConnection
        conn.requestMethod = method
        conn.connectTimeout = 8_000
        conn.readTimeout = timeoutMs
        if (conn is HttpsURLConnection) {
            val trustAll = arrayOf<TrustManager>(object : X509TrustManager {
                override fun checkClientTrusted(chain: Array<out X509Certificate>?, authType: String?) {}
                override fun checkServerTrusted(chain: Array<out X509Certificate>?, authType: String?) {}
                override fun getAcceptedIssuers(): Array<X509Certificate> = emptyArray()
            })
            val sc = SSLContext.getInstance("TLS")
            sc.init(null, trustAll, SecureRandom())
            conn.sslSocketFactory = sc.socketFactory
            conn.setHostnameVerifier { _, _ -> true }
        }
        return conn
    }

    private fun readLine(input: InputStream): String? {
        val out = ByteArrayOutputStream()
        var prev = -1
        while (true) {
            val b = input.read()
            if (b == -1) {
                return if (out.size() == 0) null else out.toString("UTF-8")
            }
            if (b == '\n'.code) {
                val bytes = out.toByteArray()
                val len = if (prev == '\r'.code && bytes.isNotEmpty()) bytes.size - 1 else bytes.size
                return String(bytes, 0, len, Charsets.UTF_8)
            }
            out.write(b)
            prev = b
        }
    }

    private fun readFixedOrChunked(
        input: InputStream,
        contentLength: Long,
        isChunked: Boolean,
        maxBytes: Int
    ): ByteArray {
        val out = ByteArrayOutputStream()
        copyRequestStream(input, out, minOf(contentLength, maxBytes.toLong()), isChunked) {}
        return out.toByteArray()
    }

    private fun parseQuery(query: String): Map<String, String> {
        if (query.isBlank()) return emptyMap()
        val map = HashMap<String, String>()
        for (pair in query.split('&')) {
            val idx = pair.indexOf('=')
            if (idx > 0) {
                val k = URLDecoder.decode(pair.substring(0, idx), "UTF-8")
                val v = URLDecoder.decode(pair.substring(idx + 1), "UTF-8")
                map[k] = v
            }
        }
        return map
    }

    private fun writeJsonResponse(output: OutputStream, status: Int, json: String) {
        val reason = when (status) {
            200 -> "OK"
            400 -> "Bad Request"
            403 -> "Forbidden"
            404 -> "Not Found"
            else -> "Internal Server Error"
        }
        val bytes = json.toByteArray(Charsets.UTF_8)
        val header = "HTTP/1.1 $status $reason\r\n" +
            "Content-Type: application/json; charset=utf-8\r\n" +
            "Content-Length: ${bytes.size}\r\n" +
            "Connection: close\r\n\r\n"
        output.write(header.toByteArray(Charsets.US_ASCII))
        output.write(bytes)
        output.flush()
    }
}
