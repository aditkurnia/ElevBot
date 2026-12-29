package com.fastsend.app.ui

import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.fastsend.app.protocol.FastSendEngine
import com.fastsend.app.protocol.SavedFileRecord
import com.fastsend.app.protocol.formatByteSize
import com.fastsend.app.service.FastSendService

/**
 * Floating confirmation popup that can wake a locked/sleeping Android screen
 * via Full-Screen Intent and accept/receive files without opening MainActivity.
 */
class IncomingTransferActivity : AppCompatActivity(), FastSendEngine.Listener {

    private var requestId: String = ""
    private var senderAlias: String = "Perangkat"
    private var senderFingerprint: String = ""
    private lateinit var titleView: TextView
    private lateinit var subtitleView: TextView
    private lateinit var actionRow: LinearLayout
    private lateinit var progressRow: LinearLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var progressLabel: TextView
    private lateinit var doneRow: LinearLayout
    private lateinit var openBtn: Button

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        window.setGravity(Gravity.TOP or Gravity.CENTER_HORIZONTAL)

        setContentView(buildCardUi())
        bindFromIntent(intent)
        FastSendService.engine?.addListener(this)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        bindFromIntent(intent)
    }

    override fun onDestroy() {
        FastSendService.engine?.removeListener(this)
        super.onDestroy()
    }

    private fun bindFromIntent(intent: Intent?) {
        val reqId = intent?.getStringExtra(FastSendService.EXTRA_REQUEST_ID).orEmpty()
        val sender = intent?.getStringExtra("sender_alias") ?: "Perangkat"
        val senderFp = intent?.getStringExtra("sender_fingerprint").orEmpty()
        val summary = intent?.getStringExtra("file_summary") ?: "File masuk"
        val totalBytes = intent?.getLongExtra("total_bytes", 0L) ?: 0L

        if (reqId.isBlank()) {
            finish()
            return
        }
        requestId = reqId
        senderAlias = sender
        senderFingerprint = senderFp
        titleView.text = "$sender mengirim file"
        subtitleView.text = "$summary  (${formatByteSize(totalBytes)})"
        actionRow.visibility = View.VISIBLE
        progressRow.visibility = View.GONE
        doneRow.visibility = View.GONE
    }

    override fun onIncomingCancelled(requestIdOrSession: String) {
        runOnUiThread { finish() }
    }

    override fun onReceiveProgress(
        sessionId: String,
        senderAlias: String,
        fileName: String,
        receivedBytes: Long,
        totalBytes: Long
    ) {
        runOnUiThread {
            val pct = if (totalBytes > 0) ((receivedBytes * 100) / totalBytes).toInt().coerceIn(0, 100) else 100
            titleView.text = "Menerima dari $senderAlias"
            subtitleView.text = fileName
            actionRow.visibility = View.GONE
            progressRow.visibility = View.VISIBLE
            doneRow.visibility = View.GONE
            progressBar.progress = pct
            progressLabel.text = "$pct%  (${formatByteSize(receivedBytes)} / ${formatByteSize(totalBytes)})"
        }
    }

    override fun onReceiveComplete(sessionId: String, senderAlias: String, savedFiles: List<SavedFileRecord>) {
        runOnUiThread {
            titleView.text = "File diterima dari $senderAlias"
            subtitleView.text = if (savedFiles.size == 1) {
                "${savedFiles.first().fileName} tersimpan di Downloads/FastSend"
            } else {
                "${savedFiles.size} file tersimpan di Downloads/FastSend"
            }
            actionRow.visibility = View.GONE
            progressRow.visibility = View.GONE
            doneRow.visibility = View.VISIBLE

            val firstUri: Uri? = savedFiles.firstOrNull()?.uri
            openBtn.visibility = if (firstUri != null) View.VISIBLE else View.GONE
            openBtn.setOnClickListener {
                if (firstUri != null) {
                    try {
                        val openIntent = Intent(Intent.ACTION_VIEW).apply {
                            setDataAndType(firstUri, contentResolver.getType(firstUri) ?: "*/*")
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        startActivity(openIntent)
                    } catch (_: Exception) {
                    }
                }
                finish()
            }
            window.decorView.postDelayed({ if (!isFinishing) finish() }, 6000L)
        }
    }

    private fun buildCardUi(): View {
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(18), dp(20), dp(18))
            minimumWidth = dp(320)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#0D0E12"))
                cornerRadius = dp(24).toFloat()
                setStroke(dp(1), Color.parseColor("#2A2E39"))
            }
        }

        val kicker = TextView(this).apply {
            text = "FASTSEND"
            setTextColor(Color.parseColor("#10B981"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
            typeface = Typeface.DEFAULT_BOLD
            letterSpacing = 0.08f
        }

        titleView = TextView(this).apply {
            setTextColor(Color.parseColor("#F5F6F8"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            typeface = Typeface.DEFAULT_BOLD
            maxLines = 1
            ellipsize = TextUtils.TruncateAt.END
            setPadding(0, dp(4), 0, 0)
        }

        subtitleView = TextView(this).apply {
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            maxLines = 2
            ellipsize = TextUtils.TruncateAt.END
            setPadding(0, dp(2), 0, dp(14))
        }

        actionRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.END
        }

        val declineBtn = makeButton("Tolak", "#26EF4444", "#FCA5A5").apply {
            setOnClickListener {
                FastSendService.respondFromUi(this@IncomingTransferActivity, requestId, false)
                finish()
            }
        }
        val trustBtn = makeButton("Percayai", "#1E212C", "#F5F6F8").apply {
            setOnClickListener {
                if (senderFingerprint.isNotBlank()) {
                    FastSendService.trustPeer(this@IncomingTransferActivity, senderFingerprint, senderAlias)
                }
                actionRow.visibility = View.GONE
                progressRow.visibility = View.VISIBLE
                progressBar.progress = 0
                progressLabel.text = "Menyiapkan (Tepercaya)..."
                FastSendService.respondFromUi(this@IncomingTransferActivity, requestId, true)
            }
        }
        val acceptBtn = makeButton("Terima", "#10B981", "#041D15").apply {
            setOnClickListener {
                actionRow.visibility = View.GONE
                progressRow.visibility = View.VISIBLE
                progressBar.progress = 0
                progressLabel.text = "Menyiapkan..."
                FastSendService.respondFromUi(this@IncomingTransferActivity, requestId, true)
            }
        }
        actionRow.addView(declineBtn)
        actionRow.addView(View(this).apply { layoutParams = LinearLayout.LayoutParams(dp(8), 1) })
        actionRow.addView(trustBtn)
        actionRow.addView(View(this).apply { layoutParams = LinearLayout.LayoutParams(dp(8), 1) })
        actionRow.addView(acceptBtn)

        progressRow = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
        }
        progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            progress = 0
            progressTintList = android.content.res.ColorStateList.valueOf(Color.parseColor("#10B981"))
            progressBackgroundTintList = android.content.res.ColorStateList.valueOf(Color.parseColor("#222632"))
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(8))
        }
        progressLabel = TextView(this).apply {
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setPadding(0, dp(6), 0, 0)
        }
        progressRow.addView(progressBar)
        progressRow.addView(progressLabel)

        doneRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.END
            visibility = View.GONE
        }
        val closeBtn = makeButton("Tutup", "#1E212C", "#F5F6F8").apply {
            setOnClickListener { finish() }
        }
        openBtn = makeButton("Buka", "#10B981", "#041D15")
        doneRow.addView(closeBtn)
        doneRow.addView(View(this).apply { layoutParams = LinearLayout.LayoutParams(dp(10), 1) })
        doneRow.addView(openBtn)

        card.addView(kicker)
        card.addView(titleView)
        card.addView(subtitleView)
        card.addView(actionRow)
        card.addView(progressRow)
        card.addView(doneRow)
        return card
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
        layoutParams = LinearLayout.LayoutParams(0, dp(44), 1f)
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()
}
