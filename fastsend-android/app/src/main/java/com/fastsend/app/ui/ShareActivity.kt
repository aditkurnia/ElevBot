package com.fastsend.app.ui

import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.fastsend.app.protocol.FastSendEngine
import com.fastsend.app.protocol.PeerDevice
import com.fastsend.app.service.FastSendService
import java.util.concurrent.Executors

/**
 * Handles Android system Share Sheet (ACTION_SEND / ACTION_SEND_MULTIPLE)
 * so users can send files directly from Gallery, Files, or any app to Windows FastSend.
 */
class ShareActivity : AppCompatActivity(), FastSendEngine.Listener {

    private lateinit var statusText: TextView
    private lateinit var listBox: LinearLayout
    private val sharedUris = ArrayList<Uri>()
    private val sendPool = Executors.newSingleThreadExecutor()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (!FastSendService.isRunning) {
            FastSendService.start(this)
        }

        extractSharedUris(intent)
        setContentView(buildDialogUi())

        if (sharedUris.isEmpty()) {
            Toast.makeText(this, "Tidak ada file untuk dikirim", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        window.decorView.postDelayed({
            FastSendService.engine?.addListener(this)
            FastSendService.engine?.announce()
            renderPeers(FastSendService.engine?.getPeers().orEmpty())
        }, 250)
    }

    override fun onDestroy() {
        FastSendService.engine?.removeListener(this)
        super.onDestroy()
    }

    override fun onPeersUpdated(peers: List<PeerDevice>) {
        runOnUiThread { renderPeers(peers) }
    }

    private fun extractSharedUris(intent: Intent?) {
        if (intent == null) return
        when (intent.action) {
            Intent.ACTION_SEND -> {
                val uri = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    intent.getParcelableExtra(Intent.EXTRA_STREAM)
                }
                if (uri != null) sharedUris.add(uri)
            }
            Intent.ACTION_SEND_MULTIPLE -> {
                val uris = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM, Uri::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM)
                }
                if (uris != null) sharedUris.addAll(uris)
            }
        }
    }

    private fun buildDialogUi(): LinearLayout {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(20), dp(20), dp(20))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#0D0E12"))
                cornerRadius = dp(22).toFloat()
                setStroke(dp(1), Color.parseColor("#2A2E39"))
            }
        }

        val title = TextView(this).apply {
            text = "Kirim ${sharedUris.size} file via FastSend"
            setTextColor(Color.parseColor("#F5F6F8"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            typeface = Typeface.DEFAULT_BOLD
        }
        statusText = TextView(this).apply {
            text = "Mencari perangkat di Wi-Fi..."
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            setPadding(0, dp(4), 0, dp(14))
        }
        listBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }
        val cancelBtn = Button(this).apply {
            text = "Tutup"
            isAllCaps = false
            setTextColor(Color.parseColor("#9AA1AE"))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#161820"))
                cornerRadius = dp(12).toFloat()
            }
            setOnClickListener { finish() }
        }

        root.addView(title)
        root.addView(statusText)
        root.addView(listBox)
        root.addView(cancelBtn, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            dp(44)
        ).apply { topMargin = dp(12) })

        return root
    }

    private fun renderPeers(peers: List<PeerDevice>) {
        listBox.removeAllViews()
        if (peers.isEmpty()) {
            statusText.text = "Belum ada perangkat FastSend terdeteksi di Wi-Fi."
            return
        }
        statusText.text = "Pilih perangkat tujuan:"
        for (peer in peers) {
            val btn = Button(this).apply {
                text = "${peer.info.alias}  (${peer.ip})"
                isAllCaps = false
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setTextColor(Color.parseColor("#F5F6F8"))
                setPadding(dp(14), dp(10), dp(14), dp(10))
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#161820"))
                    cornerRadius = dp(12).toFloat()
                    setStroke(dp(1), Color.parseColor("#10B981"))
                }
                setOnClickListener { startSending(peer) }
            }
            listBox.addView(btn, LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(48)
            ).apply { bottomMargin = dp(8) })
        }
    }

    private fun startSending(peer: PeerDevice) {
        val eng = FastSendService.engine ?: return
        listBox.removeAllViews()
        statusText.text = "Menunggu konfirmasi ${peer.info.alias}..."
        sendPool.execute {
            val res = eng.sendUrisToPeer(peer, sharedUris) { msg, pct ->
                runOnUiThread {
                    statusText.text = if (pct > 0) "$msg ($pct%)" else msg
                }
            }
            runOnUiThread {
                res.onSuccess {
                    Toast.makeText(this, "File terkirim ke ${peer.info.alias}", Toast.LENGTH_SHORT).show()
                    finish()
                }.onFailure { err ->
                    statusText.text = "Gagal: ${err.message}"
                }
            }
        }
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()
}
