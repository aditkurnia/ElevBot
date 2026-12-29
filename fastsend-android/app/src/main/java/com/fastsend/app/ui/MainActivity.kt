package com.fastsend.app.ui

import android.Manifest
import android.app.AlertDialog
import android.app.NotificationManager
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.webkit.MimeTypeMap
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import com.fastsend.app.protocol.FastSendEngine
import com.fastsend.app.protocol.PeerDevice
import com.fastsend.app.protocol.SavedFileRecord
import com.fastsend.app.protocol.formatByteSize
import com.fastsend.app.service.FastSendService
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity(), FastSendEngine.Listener {

    private lateinit var tabSendView: ScrollView
    private lateinit var tabFilesView: ScrollView
    private lateinit var tabSettingsView: ScrollView

    private lateinit var navSendBtn: Button
    private lateinit var navFilesBtn: Button
    private lateinit var navSettingsBtn: Button

    private lateinit var statusLabel: TextView
    private lateinit var serviceBtn: Button
    private lateinit var overlayPermBtn: Button
    private lateinit var notifPermBtn: Button
    private lateinit var batteryPermBtn: Button
    private lateinit var fullScreenPermBtn: Button
    private lateinit var installApkPermBtn: Button
    private lateinit var aliasInput: EditText
    private lateinit var peersContainer: LinearLayout
    private lateinit var recentContainer: LinearLayout
    private lateinit var sendStatusBanner: TextView

    private var activeTab = 0 // 0=Send, 1=Files, 2=Settings
    private var selectedPeerForSend: PeerDevice? = null
    private val sendExecutor = Executors.newSingleThreadExecutor()
    private val timeFmt = SimpleDateFormat("dd MMM, HH:mm", Locale.getDefault())

    private val pickFilesLauncher = registerForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        if (uris.isNullOrEmpty()) {
            selectedPeerForSend = null
            return@registerForActivityResult
        }
        val explicitPeer = selectedPeerForSend
        selectedPeerForSend = null
        if (explicitPeer != null) {
            sendFilesToPeer(explicitPeer, uris)
            return@registerForActivityResult
        }

        val peers = FastSendService.engine?.getPeers().orEmpty()
        when {
            peers.isEmpty() -> {
                Toast.makeText(this, "Belum ada PC/perangkat FastSend di Wi-Fi yang sama", Toast.LENGTH_LONG).show()
            }
            peers.size == 1 -> {
                sendFilesToPeer(peers.first(), uris)
            }
            else -> {
                val names = peers.map { "${it.info.alias} (${it.ip})" }.toTypedArray()
                AlertDialog.Builder(this)
                    .setTitle("Pilih Perangkat Tujuan")
                    .setItems(names) { _, which ->
                        sendFilesToPeer(peers[which], uris)
                    }
                    .setNegativeButton("Batal", null)
                    .show()
            }
        }
    }

    private val notifPermLauncher = registerForActivityResult(ActivityResultContracts.RequestPermission()) {
        refreshPermissionUi()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(buildRootShell())
        switchTab(0)

        if (!FastSendService.isRunning) {
            FastSendService.start(this)
        }
    }

    override fun onResume() {
        super.onResume()
        FastSendService.engine?.addListener(this)
        FastSendService.engine?.announce()
        refreshPermissionUi()
        refreshServiceUi()
        renderPeers(FastSendService.engine?.getPeers().orEmpty())
        refreshSavedDownloads()
    }

    override fun onPause() {
        FastSendService.engine?.removeListener(this)
        super.onPause()
    }

    override fun onPeersUpdated(peers: List<PeerDevice>) {
        runOnUiThread { renderPeers(peers) }
    }

    override fun onReceiveComplete(sessionId: String, senderAlias: String, savedFiles: List<SavedFileRecord>) {
        runOnUiThread { refreshSavedDownloads() }
    }

    private fun refreshSavedDownloads() {
        sendExecutor.execute {
            val files = FastSendService.engine?.loadSavedDownloads().orEmpty()
            runOnUiThread { renderRecentFiles(files) }
        }
    }

    private fun buildRootShell(): View {
        val outer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#0D0E12"))
        }

        val contentFrame = FrameLayout(this).apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f)
        }

        tabSendView = buildSendTab()
        tabFilesView = buildFilesTab()
        tabSettingsView = buildSettingsTab()

        contentFrame.addView(tabSendView)
        contentFrame.addView(tabFilesView)
        contentFrame.addView(tabSettingsView)

        // Bottom Navigation Bar
        val divider = View(this).apply {
            setBackgroundColor(Color.parseColor("#242834"))
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1))
        }

        val navBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setBackgroundColor(Color.parseColor("#111319"))
            setPadding(dp(12), dp(8), dp(12), dp(12))
        }

        navSendBtn = makeNavButton("Kirim") { switchTab(0) }
        navFilesBtn = makeNavButton("Diterima") {
            switchTab(1)
            refreshSavedDownloads()
        }
        navSettingsBtn = makeNavButton("Pengaturan") {
            switchTab(2)
            refreshPermissionUi()
            refreshServiceUi()
        }

        navBar.addView(navSendBtn)
        navBar.addView(navFilesBtn)
        navBar.addView(navSettingsBtn)

        outer.addView(contentFrame)
        outer.addView(divider)
        outer.addView(navBar)
        return outer
    }

    private fun switchTab(index: Int) {
        activeTab = index
        tabSendView.visibility = if (index == 0) View.VISIBLE else View.GONE
        tabFilesView.visibility = if (index == 1) View.VISIBLE else View.GONE
        tabSettingsView.visibility = if (index == 2) View.VISIBLE else View.GONE

        styleNavButton(navSendBtn, index == 0)
        styleNavButton(navFilesBtn, index == 1)
        styleNavButton(navSettingsBtn, index == 2)
    }

    private fun buildSendTab(): ScrollView {
        val scroll = ScrollView(this).apply { isFillViewport = true }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(24), dp(20), dp(24))
        }

        root.addView(makePageHeader("FastSend", "Kirim file cepat ke PC Windows atau perangkat Android di Wi-Fi."))

        val sendPrimaryBtn = makeButton("Kirim File ke PC / Perangkat Lain", "#10B981", "#041D15").apply {
            setOnClickListener {
                selectedPeerForSend = null
                pickFilesLauncher.launch(arrayOf("*/*"))
            }
        }
        root.addView(sendPrimaryBtn, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(52)))

        val sendClipBtn = makeButton("Kirim Teks Clipboard ke PC (ElevBot)", "#1E212C", "#F5F6F8").apply {
            setOnClickListener { sendCurrentClipboardToPc() }
        }
        root.addView(sendClipBtn, marginTop(dp(10)))

        sendStatusBanner = TextView(this).apply {
            visibility = View.GONE
            setTextColor(Color.parseColor("#F5F6F8"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setPadding(dp(14), dp(12), dp(14), dp(12))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#14352A"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#10B981"))
            }
        }
        root.addView(sendStatusBanner, marginTop(dp(12)))

        val peersCard = makeSectionCard()
        val peersHeader = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val peersTitle = makeSectionTitle("Perangkat Aktif di Wi-Fi").apply {
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val refreshBtn = makeButton("Cari Ulang", "#1E212C", "#F5F6F8").apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(36))
            setPadding(dp(12), 0, dp(12), 0)
            setOnClickListener {
                FastSendService.engine?.announce()
                renderPeers(FastSendService.engine?.getPeers().orEmpty())
            }
        }
        peersHeader.addView(peersTitle)
        peersHeader.addView(refreshBtn)
        peersCard.addView(peersHeader)

        peersContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        peersCard.addView(peersContainer, marginTop(dp(12)))
        root.addView(peersCard, marginTop(dp(16)))

        scroll.addView(root)
        return scroll
    }

    private fun buildFilesTab(): ScrollView {
        val scroll = ScrollView(this).apply { isFillViewport = true }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(24), dp(20), dp(24))
        }

        val headerRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val headerCopy = makePageHeader("File Diterima", "Ketuk file untuk membuka foto, video, dokumen, atau install APK.").apply {
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val reloadBtn = makeButton("Muat Ulang", "#1E212C", "#F5F6F8").apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(38))
            setPadding(dp(12), 0, dp(12), 0)
            setOnClickListener { refreshSavedDownloads() }
        }
        headerRow.addView(headerCopy)
        headerRow.addView(reloadBtn)
        root.addView(headerRow)

        recentContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(recentContainer, marginTop(dp(8)))

        scroll.addView(root)
        return scroll
    }

    private fun buildSettingsTab(): ScrollView {
        val scroll = ScrollView(this).apply { isFillViewport = true }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(24), dp(20), dp(24))
        }

        root.addView(makePageHeader("Pengaturan", "Atur layanan latar belakang, izin overlay, dan nama perangkat."))

        // Service Status Card
        val serviceCard = makeSectionCard()
        statusLabel = TextView(this).apply {
            setTextColor(Color.parseColor("#F5F6F8"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            typeface = Typeface.DEFAULT_BOLD
        }
        val serviceHint = TextView(this).apply {
            text = "Aktif di latar belakang agar overlay langsung muncul tanpa membuka aplikasi."
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            setPadding(0, dp(4), 0, dp(12))
        }
        serviceBtn = makeButton("Aktifkan Layanan", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                if (FastSendService.isRunning) {
                    FastSendService.stop(this@MainActivity)
                } else {
                    FastSendService.start(this@MainActivity)
                }
                window.decorView.postDelayed({
                    FastSendService.engine?.addListener(this@MainActivity)
                    refreshServiceUi()
                    renderPeers(FastSendService.engine?.getPeers().orEmpty())
                }, 300)
            }
        }
        serviceCard.addView(statusLabel)
        serviceCard.addView(serviceHint)
        serviceCard.addView(serviceBtn)
        root.addView(serviceCard)

        // Permissions Card
        val permCard = makeSectionCard()
        permCard.addView(makeSectionTitle("Izin Wajib"))

        overlayPermBtn = makeButton("Izinkan Tampil di Atas Aplikasi Lain", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")))
            }
        }
        notifPermBtn = makeButton("Izinkan Notifikasi", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    notifPermLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                }
            }
        }
        batteryPermBtn = makeButton("Abaikan Optimasi Baterai", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                try {
                    startActivity(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName")))
                } catch (_: Exception) {
                    startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
                }
            }
        }
        fullScreenPermBtn = makeButton("Izinkan Popup Saat Layar Terkunci", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                    try {
                        startActivity(Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:$packageName")))
                    } catch (_: Exception) {
                    }
                }
            }
        }
        installApkPermBtn = makeButton("Izinkan Install File APK", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
                }
            }
        }
        val autostartBtn = makeButton("Buka Izin Autostart / Latar Belakang HP", "#1E212C", "#F5F6F8").apply {
            setOnClickListener { openOemAutostartSettings() }
        }
        val appInfoBtn = makeButton("Buka Info Aplikasi (Konsumsi Daya Tinggi)", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
            }
        }

        permCard.addView(overlayPermBtn, marginTop(dp(10)))
        permCard.addView(notifPermBtn, marginTop(dp(8)))
        permCard.addView(batteryPermBtn, marginTop(dp(8)))
        permCard.addView(fullScreenPermBtn, marginTop(dp(8)))
        permCard.addView(installApkPermBtn, marginTop(dp(8)))
        permCard.addView(autostartBtn, marginTop(dp(8)))
        permCard.addView(appInfoBtn, marginTop(dp(8)))
        root.addView(permCard, marginTop(dp(14)))

        // Device Alias Card
        val aliasCard = makeSectionCard()
        aliasCard.addView(makeSectionTitle("Nama Perangkat di Jaringan"))
        val aliasRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        aliasInput = EditText(this).apply {
            setText(FastSendService.getAlias(this@MainActivity))
            setTextColor(Color.parseColor("#F5F6F8"))
            setHintTextColor(Color.parseColor("#6B7280"))
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#0D0E12"))
                cornerRadius = dp(10).toFloat()
                setStroke(dp(1), Color.parseColor("#2A2E39"))
            }
            layoutParams = LinearLayout.LayoutParams(0, dp(44), 1f)
        }
        val saveAliasBtn = makeButton("Simpan", "#10B981", "#041D15").apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(44)).apply {
                marginStart = dp(8)
            }
            setPadding(dp(16), 0, dp(16), 0)
            setOnClickListener {
                FastSendService.setAlias(this@MainActivity, aliasInput.text.toString())
                Toast.makeText(this@MainActivity, "Nama perangkat diperbarui", Toast.LENGTH_SHORT).show()
            }
        }
        aliasRow.addView(aliasInput)
        aliasRow.addView(saveAliasBtn)
        aliasCard.addView(aliasRow, marginTop(dp(10)))
        root.addView(aliasCard, marginTop(dp(14)))

        // Trusted Devices Card
        val trustedCard = makeSectionCard()
        trustedCard.addView(makeSectionTitle("Perangkat Tepercaya"))
        val trustedContainer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, dp(6), 0, 0)
        }
        fun renderTrustedList() {
            trustedContainer.removeAllViews()
            val list = FastSendService.getTrustedPeers(this@MainActivity)
            if (list.isEmpty()) {
                trustedContainer.addView(TextView(this@MainActivity).apply {
                    text = "Belum ada perangkat tepercaya. Ketuk \"Percayai\" saat ada file masuk."
                    setTextColor(Color.parseColor("#9AA1AE"))
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                })
                return
            }
            for ((fp, alias) in list) {
                val row = LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    setPadding(0, dp(4), 0, dp(4))
                }
                val label = TextView(this@MainActivity).apply {
                    text = alias
                    setTextColor(Color.parseColor("#F5F6F8"))
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                }
                val removeBtn = makeButton("Hapus", "#1E212C", "#F5F6F8").apply {
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                    minHeight = dp(34)
                    setPadding(dp(12), dp(6), dp(12), dp(6))
                    setOnClickListener {
                        FastSendService.untrustPeer(this@MainActivity, fp)
                        renderTrustedList()
                    }
                }
                row.addView(label)
                row.addView(removeBtn)
                trustedContainer.addView(row)
            }
        }
        renderTrustedList()
        trustedCard.addView(trustedContainer)
        root.addView(trustedCard, marginTop(dp(14)))

        // About & Credit Card
        val creditCard = makeSectionCard()
        creditCard.addView(makeSectionTitle("Tentang Aplikasi"))
        val versionName = try {
            packageManager.getPackageInfo(packageName, 0).versionName ?: "1.1.0"
        } catch (_: Exception) {
            "1.1.0"
        }
        val creditBody = TextView(this).apply {
            text = "FastSend Android v$versionName\nDibuat oleh Semesta Project\nKompatibel dengan ElevBot (Windows) & LocalSend v2"
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            setPadding(0, dp(6), 0, 0)
        }
        creditCard.addView(creditBody)
        root.addView(creditCard, marginTop(dp(14)))

        scroll.addView(root)
        return scroll
    }

    private fun openReceivedFile(item: SavedFileRecord) {
        val uri = item.uri ?: return
        val ext = item.fileName.substringAfterLast('.', "").lowercase(Locale.ROOT)
        val mime = when {
            ext == "apk" -> "application/vnd.android.package-archive"
            else -> contentResolver.getType(uri)
                ?: MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext)
                ?: "*/*"
        }

        if (ext == "apk" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !packageManager.canRequestPackageInstalls()) {
            Toast.makeText(this, "Aktifkan dulu izin install aplikasi untuk FastSend", Toast.LENGTH_LONG).show()
            startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
            return
        }

        try {
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, mime)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(intent)
        } catch (_: Exception) {
            Toast.makeText(this, "Tidak ada aplikasi untuk membuka ${item.fileName}", Toast.LENGTH_SHORT).show()
        }
    }

    private fun refreshServiceUi() {
        val active = FastSendService.isRunning
        statusLabel.text = if (active) "Status: Aktif Siap Menerima" else "Status: Tidak Aktif"
        statusLabel.setTextColor(Color.parseColor(if (active) "#10B981" else "#FCA5A5"))
        serviceBtn.text = if (active) "Hentikan Layanan" else "Aktifkan Layanan"
        serviceBtn.background = GradientDrawable().apply {
            setColor(Color.parseColor(if (active) "#26EF4444" else "#10B981"))
            cornerRadius = dp(12).toFloat()
        }
        serviceBtn.setTextColor(Color.parseColor(if (active) "#FCA5A5" else "#041D15"))
    }

    private fun refreshPermissionUi() {
        val overlayGranted = Settings.canDrawOverlays(this)
        overlayPermBtn.text = if (overlayGranted) "Izin Overlay: Aktif" else "Izinkan Tampil di Atas Aplikasi Lain"
        overlayPermBtn.isEnabled = !overlayGranted

        val notifGranted = Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        notifPermBtn.text = if (notifGranted) "Izin Notifikasi: Aktif" else "Izinkan Notifikasi"
        notifPermBtn.isEnabled = !notifGranted

        val pm = getSystemService(POWER_SERVICE) as PowerManager
        val batteryIgnored = pm.isIgnoringBatteryOptimizations(packageName)
        batteryPermBtn.text = if (batteryIgnored) "Optimasi Baterai: Diabaikan" else "Abaikan Optimasi Baterai"
        batteryPermBtn.isEnabled = !batteryIgnored

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val nm = getSystemService(NotificationManager::class.java)
            val fsiGranted = nm.canUseFullScreenIntent()
            fullScreenPermBtn.visibility = View.VISIBLE
            fullScreenPermBtn.text = if (fsiGranted) "Popup Layar Terkunci: Aktif" else "Izinkan Popup Saat Layar Terkunci"
            fullScreenPermBtn.isEnabled = !fsiGranted
        } else {
            fullScreenPermBtn.visibility = View.GONE
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val canInstall = packageManager.canRequestPackageInstalls()
            installApkPermBtn.text = if (canInstall) "Izin Install APK: Aktif" else "Izinkan Install File APK"
            installApkPermBtn.isEnabled = !canInstall
        } else {
            installApkPermBtn.visibility = View.GONE
        }
    }

    private fun renderPeers(peers: List<PeerDevice>) {
        peersContainer.removeAllViews()
        if (peers.isEmpty()) {
            val empty = TextView(this).apply {
                text = "Belum ada perangkat FastSend terdeteksi. Pastikan PC Windows dan Android di Wi-Fi yang sama."
                setTextColor(Color.parseColor("#9AA1AE"))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            }
            peersContainer.addView(empty)
            return
        }

        for (peer in peers) {
            val row = Button(this).apply {
                text = "${peer.info.alias}  (${peer.ip})"
                isAllCaps = false
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setTextColor(Color.parseColor("#F5F6F8"))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                setPadding(dp(14), dp(10), dp(14), dp(10))
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#0D0E12"))
                    cornerRadius = dp(12).toFloat()
                    setStroke(dp(1), Color.parseColor("#2A2E39"))
                }
                setOnClickListener {
                    selectedPeerForSend = peer
                    pickFilesLauncher.launch(arrayOf("*/*"))
                }
            }
            peersContainer.addView(row, LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(48)
            ).apply { bottomMargin = dp(8) })
        }
    }

    private fun renderRecentFiles(files: List<SavedFileRecord>) {
        recentContainer.removeAllViews()
        if (files.isEmpty()) {
            val empty = TextView(this).apply {
                text = "Belum ada file di folder Downloads/FastSend."
                setTextColor(Color.parseColor("#9AA1AE"))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                setPadding(dp(4), dp(12), dp(4), dp(12))
            }
            recentContainer.addView(empty)
            return
        }

        for (item in files.take(40)) {
            val ext = item.fileName.substringAfterLast('.', "").uppercase(Locale.ROOT).take(4).ifEmpty { "FILE" }
            val actionHint = if (ext == "APK") "Install APK" else "Buka"
            val dateStr = timeFmt.format(Date(item.timestampMs))

            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(14), dp(12), dp(14), dp(12))
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#161820"))
                    cornerRadius = dp(14).toFloat()
                    setStroke(dp(1), Color.parseColor("#242834"))
                }
                setOnClickListener { openReceivedFile(item) }
            }

            val badge = TextView(this).apply {
                text = ext
                gravity = Gravity.CENTER
                setTextColor(Color.parseColor("#10B981"))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                typeface = Typeface.DEFAULT_BOLD
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#14352A"))
                    cornerRadius = dp(10).toFloat()
                }
                layoutParams = LinearLayout.LayoutParams(dp(42), dp(42)).apply { marginEnd = dp(12) }
            }

            val infoCol = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            }
            val nameTv = TextView(this).apply {
                text = item.fileName
                setTextColor(Color.parseColor("#F5F6F8"))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                typeface = Typeface.DEFAULT_BOLD
                maxLines = 1
            }
            val metaTv = TextView(this).apply {
                text = "${formatByteSize(item.size)}  •  $dateStr"
                setTextColor(Color.parseColor("#9AA1AE"))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                setPadding(0, dp(2), 0, 0)
            }
            infoCol.addView(nameTv)
            infoCol.addView(metaTv)

            val actionTv = TextView(this).apply {
                text = actionHint
                setTextColor(Color.parseColor("#10B981"))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                typeface = Typeface.DEFAULT_BOLD
                setPadding(dp(10), 0, 0, 0)
            }

            row.addView(badge)
            row.addView(infoCol)
            row.addView(actionTv)

            recentContainer.addView(row, LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = dp(8) })
        }
    }

    private fun sendCurrentClipboardToPc() {
        val cm = getSystemService(CLIPBOARD_SERVICE) as ClipboardManager
        val text = cm.primaryClip?.getItemAt(0)?.coerceToText(this)?.toString().orEmpty().trim()
        if (text.isEmpty()) {
            Toast.makeText(this, "Clipboard HP kosong", Toast.LENGTH_SHORT).show()
            return
        }
        val peers = FastSendService.engine?.getPeers().orEmpty()
        if (peers.isEmpty()) {
            Toast.makeText(this, "Belum ada PC ElevBot terdeteksi di Wi-Fi", Toast.LENGTH_SHORT).show()
            return
        }
        val target = peers.first()
        sendStatusBanner.visibility = View.VISIBLE
        sendStatusBanner.text = "Mengirim clipboard ke ${target.info.alias}..."
        sendExecutor.execute {
            val res = FastSendService.engine?.sendClipboardToPeer(target, text)
            runOnUiThread {
                if (res?.isSuccess == true) {
                    sendStatusBanner.text = "Clipboard tersalin otomatis di ${target.info.alias}"
                } else {
                    sendStatusBanner.text = "Gagal kirim clipboard: ${res?.exceptionOrNull()?.message}"
                }
            }
        }
    }

    private fun sendFilesToPeer(peer: PeerDevice, uris: List<Uri>) {
        val eng = FastSendService.engine ?: return
        sendStatusBanner.visibility = View.VISIBLE
        sendStatusBanner.text = "Menghubungkan ke ${peer.info.alias}..."
        sendExecutor.execute {
            val result = eng.sendUrisToPeer(peer, uris) { status, pct ->
                runOnUiThread {
                    sendStatusBanner.text = if (pct > 0) "$status ($pct%)" else status
                }
            }
            runOnUiThread {
                result.onSuccess { count ->
                    sendStatusBanner.text = "$count file berhasil dikirim ke ${peer.info.alias}"
                }.onFailure { err ->
                    sendStatusBanner.text = "Gagal mengirim: ${err.message}"
                }
            }
        }
    }

    private fun makePageHeader(titleStr: String, subStr: String): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(0, 0, 0, dp(16))
        addView(TextView(this@MainActivity).apply {
            text = titleStr
            setTextColor(Color.parseColor("#F5F6F8"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 24f)
            typeface = Typeface.DEFAULT_BOLD
        })
        addView(TextView(this@MainActivity).apply {
            text = subStr
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setPadding(0, dp(4), 0, 0)
        })
    }

    private fun makeNavButton(label: String, onClick: () -> Unit): Button = Button(this).apply {
        text = label
        isAllCaps = false
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
        typeface = Typeface.DEFAULT_BOLD
        layoutParams = LinearLayout.LayoutParams(0, dp(44), 1f).apply {
            marginStart = dp(4)
            marginEnd = dp(4)
        }
        setOnClickListener { onClick() }
    }

    private fun styleNavButton(btn: Button, selected: Boolean) {
        btn.setTextColor(Color.parseColor(if (selected) "#041D15" else "#9AA1AE"))
        btn.background = GradientDrawable().apply {
            setColor(Color.parseColor(if (selected) "#10B981" else "#161820"))
            cornerRadius = dp(12).toFloat()
        }
    }

    private fun makeSectionCard(): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(dp(16), dp(16), dp(16), dp(16))
        background = GradientDrawable().apply {
            setColor(Color.parseColor("#161820"))
            cornerRadius = dp(18).toFloat()
            setStroke(dp(1), Color.parseColor("#242834"))
        }
    }

    private fun makeSectionTitle(textValue: String): TextView = TextView(this).apply {
        text = textValue
        setTextColor(Color.parseColor("#F5F6F8"))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
        typeface = Typeface.DEFAULT_BOLD
    }

    private fun makeButton(label: String, bgHex: String, textHex: String): Button = Button(this).apply {
        text = label
        isAllCaps = false
        setTextColor(Color.parseColor(textHex))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
        typeface = Typeface.DEFAULT_BOLD
        minHeight = dp(44)
        background = GradientDrawable().apply {
            setColor(Color.parseColor(bgHex))
            cornerRadius = dp(12).toFloat()
        }
    }

    private fun marginTop(px: Int) = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT
    ).apply { topMargin = px }

    private fun openOemAutostartSettings() {
        val candidates = listOf(
            Intent().setClassName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"),
            Intent().setClassName("com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"),
            Intent().setClassName("com.oplus.battery", "com.oplus.powermanager.fuelgaue.PowerUsageModelActivity"),
            Intent().setClassName("com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"),
            Intent().setClassName("com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"),
            Intent().setClassName("com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"),
            Intent().setClassName("com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity")
        )
        for (intent in candidates) {
            try {
                if (packageManager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY) != null) {
                    startActivity(intent)
                    return
                }
            } catch (_: Exception) {
            }
        }
        startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()
}
