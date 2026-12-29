package com.fastsend.app.service

import android.app.AlarmManager
import android.app.KeyguardManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Handler
import android.os.Looper
import android.widget.Toast
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.wifi.WifiManager
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import com.fastsend.app.overlay.OverlayManager
import com.fastsend.app.protocol.FastSendEngine
import com.fastsend.app.protocol.IncomingTransferRequest
import com.fastsend.app.protocol.SavedFileRecord
import com.fastsend.app.protocol.formatByteSize
import com.fastsend.app.ui.IncomingTransferActivity
import com.fastsend.app.ui.MainActivity
import java.util.UUID

class FastSendService : Service(), FastSendEngine.Listener {

    companion object {
        const val CHANNEL_SERVICE = "fastsend_service"
        const val CHANNEL_TRANSFER = "fastsend_transfer_v2"
        const val CHANNEL_TRANSFER_SILENT = "fastsend_transfer_silent"
        const val NOTIF_SERVICE_ID = 1001
        const val NOTIF_INCOMING_ID = 1002

        const val ACTION_START = "com.fastsend.action.START"
        const val ACTION_STOP = "com.fastsend.action.STOP"
        const val ACTION_ACCEPT = "com.fastsend.action.ACCEPT"
        const val ACTION_DECLINE = "com.fastsend.action.DECLINE"
        const val EXTRA_REQUEST_ID = "request_id"

        @Volatile
        var engine: FastSendEngine? = null
            private set

        @Volatile
        var isRunning: Boolean = false
            private set

        @Volatile
        private var instance: FastSendService? = null

        fun start(context: Context) {
            context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
                .edit()
                .putBoolean("service_enabled", true)
                .apply()
            val intent = Intent(context, FastSendService::class.java).setAction(ACTION_START)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }

        fun stop(context: Context) {
            context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
                .edit()
                .putBoolean("service_enabled", false)
                .apply()
            val intent = Intent(context, FastSendService::class.java).setAction(ACTION_STOP)
            context.startService(intent)
        }

        fun respondFromUi(context: Context, requestId: String, accept: Boolean) {
            engine?.respondIncoming(requestId, accept)
            instance?.cancelIncomingNotification()
            if (!accept) {
                instance?.overlayManager?.dismiss()
            }
        }

        fun getOrCreateFingerprint(context: Context): String {
            val prefs = context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
            return prefs.getString("fingerprint", null) ?: UUID.randomUUID().toString().replace("-", "").also {
                prefs.edit().putString("fingerprint", it).apply()
            }
        }

        fun getAlias(context: Context): String {
            val prefs = context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
            return prefs.getString("alias", null) ?: "${Build.MODEL} (FastSend)"
        }

        fun setAlias(context: Context, alias: String) {
            context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
                .edit()
                .putString("alias", alias.trim().ifEmpty { "${Build.MODEL} (FastSend)" })
                .apply()
            engine?.announce()
        }

        fun getTrustedPeers(context: Context): List<Pair<String, String>> {
            val prefs = context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
            val raw = prefs.getString("trusted_peers_json", "[]") ?: "[]"
            val result = mutableListOf<Pair<String, String>>()
            try {
                val arr = org.json.JSONArray(raw)
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val fp = obj.optString("fingerprint")
                    val alias = obj.optString("alias", "Perangkat")
                    if (fp.isNotBlank()) result.add(fp to alias)
                }
            } catch (_: Exception) {
            }
            return result
        }

        fun isPeerTrusted(context: Context, fingerprint: String): Boolean {
            if (fingerprint.isBlank()) return false
            return getTrustedPeers(context).any { it.first == fingerprint }
        }

        fun trustPeer(context: Context, fingerprint: String, alias: String) {
            if (fingerprint.isBlank()) return
            val list = getTrustedPeers(context).filter { it.first != fingerprint }.toMutableList()
            list.add(0, fingerprint to alias.ifBlank { "Perangkat" })
            saveTrustedPeers(context, list)
        }

        fun untrustPeer(context: Context, fingerprint: String) {
            val list = getTrustedPeers(context).filter { it.first != fingerprint }
            saveTrustedPeers(context, list)
        }

        private fun saveTrustedPeers(context: Context, list: List<Pair<String, String>>) {
            val arr = org.json.JSONArray()
            for ((fp, alias) in list) {
                arr.put(org.json.JSONObject().apply {
                    put("fingerprint", fp)
                    put("alias", alias)
                })
            }
            context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
                .edit()
                .putString("trusted_peers_json", arr.toString())
                .apply()
        }
    }

    private lateinit var overlayManager: OverlayManager
    private var multicastLock: WifiManager.MulticastLock? = null
    private var wifiLock: WifiManager.WifiLock? = null
    private var cpuWakeLock: PowerManager.WakeLock? = null
    private var networkCallback: ConnectivityManager.NetworkCallback? = null

    override fun onCreate() {
        super.onCreate()
        instance = this
        createNotificationChannels()
        overlayManager = OverlayManager(this)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                KeepAliveJobService.cancel(this)
                stopSelf()
                return START_NOT_STICKY
            }
            ACTION_ACCEPT -> {
                val reqId = intent.getStringExtra(EXTRA_REQUEST_ID)
                if (reqId != null) {
                    engine?.respondIncoming(reqId, true)
                    cancelIncomingNotification()
                }
                return START_STICKY
            }
            ACTION_DECLINE -> {
                val reqId = intent.getStringExtra(EXTRA_REQUEST_ID)
                if (reqId != null) {
                    engine?.respondIncoming(reqId, false)
                    overlayManager.dismiss()
                    cancelIncomingNotification()
                }
                return START_STICKY
            }
        }

        try {
            val fgsType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            } else {
                0
            }
            ServiceCompat.startForeground(this, NOTIF_SERVICE_ID, buildServiceNotification(), fgsType)
        } catch (_: Exception) {
            startForeground(NOTIF_SERVICE_ID, buildServiceNotification())
        }
        acquireLocks()
        registerWifiCallback()
        KeepAliveJobService.schedule(this)

        if (engine == null) {
            val eng = FastSendEngine(
                context = applicationContext,
                aliasProvider = { getAlias(applicationContext) },
                fingerprint = getOrCreateFingerprint(applicationContext)
            )
            eng.addListener(this)
            eng.start()
            engine = eng
        }
        isRunning = true
        return START_STICKY
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        scheduleRestartIfEnabled()
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        val shouldRestart = getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
            .getBoolean("service_enabled", true)
        isRunning = false
        instance = null
        unregisterWifiCallback()
        overlayManager.dismiss()
        engine?.removeListener(this)
        engine?.stop()
        engine = null
        releaseLocks()
        if (shouldRestart) {
            scheduleRestartIfEnabled()
        }
        super.onDestroy()
    }

    private fun scheduleRestartIfEnabled() {
        val enabled = getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
            .getBoolean("service_enabled", true)
        if (!enabled) return
        try {
            // Immediate broadcast restart
            sendBroadcast(Intent(applicationContext, RestartReceiver::class.java))
        } catch (_: Exception) {
        }
        try {
            val restartIntent = Intent(applicationContext, RestartReceiver::class.java)
            val pi = PendingIntent.getBroadcast(
                applicationContext,
                2026,
                restartIntent,
                PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_IMMUTABLE
            )
            val am = getSystemService(Context.ALARM_SERVICE) as AlarmManager
            am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 1000, pi)
        } catch (_: Exception) {
        }
    }

    private fun registerWifiCallback() {
        if (networkCallback != null) return
        try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val req = NetworkRequest.Builder()
                .addTransportType(NetworkCapabilities.TRANSPORT_WIFI)
                .build()
            val cb = object : ConnectivityManager.NetworkCallback() {
                override fun onAvailable(network: Network) {
                    engine?.rejoinMulticast()
                }
            }
            cm.registerNetworkCallback(req, cb)
            networkCallback = cb
        } catch (_: Exception) {
        }
    }

    private fun unregisterWifiCallback() {
        try {
            val cb = networkCallback ?: return
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            cm.unregisterNetworkCallback(cb)
        } catch (_: Exception) {
        }
        networkCallback = null
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onIncomingRequest(request: IncomingTransferRequest) {
        if (isPeerTrusted(this, request.sender.fingerprint)) {
            engine?.respondIncoming(request.requestId, true)
            if (overlayManager.canDrawOverlays()) {
                overlayManager.updateProgress(
                    request.sender.alias,
                    request.files.firstOrNull()?.fileName ?: "File masuk",
                    0L,
                    request.totalBytes
                )
            }
            return
        }

        wakeScreenForIncoming()

        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
        val screenOffOrLocked = !pm.isInteractive || km.isKeyguardLocked

        if (!screenOffOrLocked && overlayManager.canDrawOverlays()) {
            // Show floating overlay + silent shade notification (no overlapping heads-up banner)
            showIncomingNotification(request, fullScreen = false, silent = true)
            overlayManager.showIncomingRequest(
                request = request,
                onAccept = {
                    cancelIncomingNotification()
                    engine?.respondIncoming(request.requestId, true)
                },
                onTrustAndAccept = {
                    trustPeer(this, request.sender.fingerprint, request.sender.alias)
                    cancelIncomingNotification()
                    engine?.respondIncoming(request.requestId, true)
                },
                onDecline = {
                    cancelIncomingNotification()
                    engine?.respondIncoming(request.requestId, false)
                },
                onAttachFailed = {
                    showIncomingNotification(request, fullScreen = true, silent = false)
                    launchIncomingPopupActivity(request)
                }
            )
        } else {
            // Screen is off/locked or overlay permission missing: wake via full-screen notification + popup
            showIncomingNotification(request, fullScreen = true, silent = false)
            launchIncomingPopupActivity(request)
        }
    }

    override fun onIncomingCancelled(requestIdOrSession: String) {
        overlayManager.dismiss()
        cancelIncomingNotification()
    }

    override fun onReceiveProgress(
        sessionId: String,
        senderAlias: String,
        fileName: String,
        receivedBytes: Long,
        totalBytes: Long
    ) {
        overlayManager.updateProgress(senderAlias, fileName, receivedBytes, totalBytes)
    }

    override fun onReceiveComplete(sessionId: String, senderAlias: String, savedFiles: List<SavedFileRecord>) {
        cancelIncomingNotification()
        overlayManager.showComplete(senderAlias, savedFiles)
    }

    override fun onClipboardReceived(senderAlias: String, text: String) {
        Handler(Looper.getMainLooper()).post {
            try {
                val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("ElevBot", text))
                Toast.makeText(applicationContext, "Clipboard disalin dari $senderAlias", Toast.LENGTH_SHORT).show()
            } catch (_: Exception) {
            }
        }
    }

    private fun wakeScreenForIncoming() {
        try {
            val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
            @Suppress("DEPRECATION")
            val wake = pm.newWakeLock(
                PowerManager.SCREEN_BRIGHT_WAKE_LOCK or
                    PowerManager.ACQUIRE_CAUSES_WAKEUP or
                    PowerManager.ON_AFTER_RELEASE,
                "FastSend:IncomingWake"
            )
            wake.acquire(15_000L)
        } catch (_: Exception) {
        }
    }

    private fun launchIncomingPopupActivity(request: IncomingTransferRequest) {
        try {
            val summary = if (request.files.size == 1) request.files.first().fileName else "${request.files.size} file"
            val intent = Intent(this, IncomingTransferActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                putExtra(EXTRA_REQUEST_ID, request.requestId)
                putExtra("sender_alias", request.sender.alias)
                putExtra("file_summary", summary)
                putExtra("total_bytes", request.totalBytes)
            }
            startActivity(intent)
        } catch (_: Exception) {
        }
    }

    private fun acquireLocks() {
        try {
            val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
            if (cpuWakeLock == null) {
                cpuWakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "FastSend:BackgroundCpu").apply {
                    setReferenceCounted(false)
                    acquire()
                }
            }
            val wifi = applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
            if (multicastLock == null) {
                multicastLock = wifi.createMulticastLock("FastSendMulticast").apply {
                    setReferenceCounted(false)
                    acquire()
                }
            }
            if (wifiLock == null) {
                @Suppress("DEPRECATION")
                val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                } else {
                    WifiManager.WIFI_MODE_FULL_HIGH_PERF
                }
                wifiLock = wifi.createWifiLock(mode, "FastSendWifi").apply {
                    setReferenceCounted(false)
                    acquire()
                }
            }
        } catch (_: Exception) {
        }
    }

    private fun releaseLocks() {
        try { if (cpuWakeLock?.isHeld == true) cpuWakeLock?.release() } catch (_: Exception) {}
        try { if (multicastLock?.isHeld == true) multicastLock?.release() } catch (_: Exception) {}
        try { if (wifiLock?.isHeld == true) wifiLock?.release() } catch (_: Exception) {}
        cpuWakeLock = null
        multicastLock = null
        wifiLock = null
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_SERVICE,
                    "Layanan Latar Belakang FastSend",
                    NotificationManager.IMPORTANCE_LOW
                )
            )
            nm.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_TRANSFER,
                    "Permintaan File Masuk (Popup)",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                    enableVibration(true)
                }
            )
            nm.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_TRANSFER_SILENT,
                    "Permintaan File Masuk (Shade)",
                    NotificationManager.IMPORTANCE_LOW
                ).apply {
                    lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                }
            )
        }
    }

    private fun buildServiceNotification(): Notification {
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        return NotificationCompat.Builder(this, CHANNEL_SERVICE)
            .setSmallIcon(android.R.drawable.stat_sys_download_done)
            .setContentTitle("FastSend Aktif di Latar Belakang")
            .setContentText("Siap menerima file sebagai ${getAlias(this)}")
            .setOngoing(true)
            .setContentIntent(openIntent)
            .build()
    }

    private fun showIncomingNotification(request: IncomingTransferRequest, fullScreen: Boolean, silent: Boolean = false) {
        val summary = if (request.files.size == 1) request.files.first().fileName else "${request.files.size} file"

        val popupIntent = Intent(this, IncomingTransferActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(EXTRA_REQUEST_ID, request.requestId)
            putExtra("sender_alias", request.sender.alias)
            putExtra("sender_fingerprint", request.sender.fingerprint)
            putExtra("file_summary", summary)
            putExtra("total_bytes", request.totalBytes)
        }
        val fullScreenPending = PendingIntent.getActivity(
            this,
            3,
            popupIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val acceptIntent = PendingIntent.getService(
            this,
            1,
            Intent(this, FastSendService::class.java).apply {
                action = ACTION_ACCEPT
                putExtra(EXTRA_REQUEST_ID, request.requestId)
            },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val declineIntent = PendingIntent.getService(
            this,
            2,
            Intent(this, FastSendService::class.java).apply {
                action = ACTION_DECLINE
                putExtra(EXTRA_REQUEST_ID, request.requestId)
            },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val channelId = if (silent) CHANNEL_TRANSFER_SILENT else CHANNEL_TRANSFER
        val builder = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle("${request.sender.alias} mengirim file")
            .setContentText("$summary (${formatByteSize(request.totalBytes)})")
            .setPriority(if (silent) NotificationCompat.PRIORITY_LOW else NotificationCompat.PRIORITY_MAX)
            .setCategory(if (silent) NotificationCompat.CATEGORY_STATUS else NotificationCompat.CATEGORY_CALL)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(fullScreenPending)
            .addAction(0, "Tolak", declineIntent)
            .addAction(0, "Terima", acceptIntent)
            .setAutoCancel(true)

        if (fullScreen && !silent) {
            builder.setFullScreenIntent(fullScreenPending, true)
        }

        val nm = getSystemService(NotificationManager::class.java)
        nm.notify(NOTIF_INCOMING_ID, builder.build())
    }

    fun cancelIncomingNotification() {
        val nm = getSystemService(NotificationManager::class.java)
        nm.cancel(NOTIF_INCOMING_ID)
    }
}
