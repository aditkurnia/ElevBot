package com.fastsend.app.overlay

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.DecelerateInterpolator
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import com.fastsend.app.protocol.IncomingTransferRequest
import com.fastsend.app.protocol.SavedFileRecord
import com.fastsend.app.protocol.formatByteSize

/**
 * AirDrop-style floating system overlay that appears on top of ANY open Android app
 * without requiring the user to open FastSend first.
 */
class OverlayManager(private val context: Context) {

    private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val mainHandler = Handler(Looper.getMainLooper())

    private var rootView: View? = null
    private var titleText: TextView? = null
    private var subtitleText: TextView? = null
    private var actionRow: LinearLayout? = null
    private var progressRow: LinearLayout? = null
    private var progressBar: ProgressBar? = null
    private var progressText: TextView? = null
    private var doneRow: LinearLayout? = null
    private var openBtn: Button? = null

    private var autoDismissRunnable: Runnable? = null

    fun canDrawOverlays(): Boolean = Settings.canDrawOverlays(context)

    fun showIncomingRequest(
        request: IncomingTransferRequest,
        onAccept: () -> Unit,
        onDecline: () -> Unit,
        onTrustAndAccept: () -> Unit = onAccept,
        onAttachFailed: () -> Unit = {}
    ) {
        if (!canDrawOverlays()) {
            onAttachFailed()
            return
        }
        mainHandler.post {
            try {
                dismissImmediate()

                val container = buildOverlayCard()
                val fileSummary = if (request.files.size == 1) {
                    request.files.first().fileName
                } else {
                    "${request.files.size} file"
                }

                titleText?.text = "${request.sender.alias} mengirim file"
                subtitleText?.text = "$fileSummary  (${formatByteSize(request.totalBytes)})"

                actionRow?.visibility = View.VISIBLE
                progressRow?.visibility = View.GONE
                doneRow?.visibility = View.GONE

                val declineBtn = actionRow?.findViewWithTag<Button>("btn_decline")
                val trustBtn = actionRow?.findViewWithTag<Button>("btn_trust")
                val acceptBtn = actionRow?.findViewWithTag<Button>("btn_accept")

                declineBtn?.setOnClickListener {
                    onDecline()
                    dismiss()
                }
                trustBtn?.setOnClickListener {
                    actionRow?.visibility = View.GONE
                    progressRow?.visibility = View.VISIBLE
                    progressBar?.progress = 0
                    progressText?.text = "Menyiapkan (Tepercaya)..."
                    onTrustAndAccept()
                }
                acceptBtn?.setOnClickListener {
                    actionRow?.visibility = View.GONE
                    progressRow?.visibility = View.VISIBLE
                    progressBar?.progress = 0
                    progressText?.text = "Menyiapkan..."
                    onAccept()
                }

                attachOverlay(container)
            } catch (_: Exception) {
                onAttachFailed()
            }
        }
    }

    fun updateProgress(senderAlias: String, fileName: String, receivedBytes: Long, totalBytes: Long) {
        if (!canDrawOverlays()) return
        mainHandler.post {
            if (rootView == null) return@post
            val pct = if (totalBytes > 0) ((receivedBytes * 100) / totalBytes).toInt().coerceIn(0, 100) else 100
            titleText?.text = "Menerima dari $senderAlias"
            subtitleText?.text = fileName
            actionRow?.visibility = View.GONE
            progressRow?.visibility = View.VISIBLE
            doneRow?.visibility = View.GONE
            progressBar?.progress = pct
            progressText?.text = "$pct%  (${formatByteSize(receivedBytes)} / ${formatByteSize(totalBytes)})"
        }
    }

    fun showComplete(senderAlias: String, savedFiles: List<SavedFileRecord>) {
        if (!canDrawOverlays()) return
        mainHandler.post {
            try {
                if (rootView == null) {
                    attachOverlay(buildOverlayCard())
                }
                titleText?.text = "File diterima dari $senderAlias"
                subtitleText?.text = if (savedFiles.size == 1) {
                    "${savedFiles.first().fileName} tersimpan di Downloads/FastSend"
                } else {
                    "${savedFiles.size} file tersimpan di Downloads/FastSend"
                }

                actionRow?.visibility = View.GONE
                progressRow?.visibility = View.GONE
                doneRow?.visibility = View.VISIBLE

                val firstFile = savedFiles.firstOrNull()
                val firstUri: Uri? = firstFile?.uri
                openBtn?.visibility = if (firstUri != null) View.VISIBLE else View.GONE
                openBtn?.text = if (firstFile?.fileName?.endsWith(".apk", ignoreCase = true) == true) "Install" else "Buka"
                openBtn?.setOnClickListener {
                    if (firstUri != null && firstFile != null) {
                        try {
                            val ext = firstFile.fileName.substringAfterLast('.', "").lowercase()
                            val mime = if (ext == "apk") {
                                "application/vnd.android.package-archive"
                            } else {
                                context.contentResolver.getType(firstUri)
                                    ?: android.webkit.MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext)
                                    ?: "*/*"
                            }
                            val intent = Intent(Intent.ACTION_VIEW).apply {
                                setDataAndType(firstUri, mime)
                                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                            }
                            context.startActivity(intent)
                        } catch (_: Exception) {
                        }
                    }
                    dismiss()
                }

                scheduleAutoDismiss(5500L)
            } catch (_: Exception) {
            }
        }
    }

    fun dismiss() {
        mainHandler.post {
            cancelAutoDismiss()
            val view = rootView ?: return@post
            view.animate()
                .translationY(-dp(90).toFloat())
                .alpha(0f)
                .setDuration(180)
                .withEndAction { dismissImmediate() }
                .start()
        }
    }

    private fun dismissImmediate() {
        cancelAutoDismiss()
        val view = rootView ?: return
        rootView = null
        try {
            windowManager.removeView(view)
        } catch (_: Exception) {
        }
    }

    private fun scheduleAutoDismiss(delayMs: Long) {
        cancelAutoDismiss()
        val r = Runnable { dismiss() }
        autoDismissRunnable = r
        mainHandler.postDelayed(r, delayMs)
    }

    private fun cancelAutoDismiss() {
        autoDismissRunnable?.let { mainHandler.removeCallbacks(it) }
        autoDismissRunnable = null
    }

    private fun attachOverlay(view: View) {
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            y = dp(24)
        }

        rootView = view
        view.translationY = -dp(90).toFloat()
        view.alpha = 0f
        windowManager.addView(view, params)
        view.animate()
            .translationY(0f)
            .alpha(1f)
            .setDuration(280)
            .setInterpolator(DecelerateInterpolator(2.2f))
            .start()
    }

    private fun buildOverlayCard(): View {
        val outer = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(8), dp(14), dp(8))
        }

        val card = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(16), dp(18), dp(16))
            elevation = dp(12).toFloat()
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#0D0E12"))
                cornerRadius = dp(24).toFloat()
                setStroke(dp(1), Color.parseColor("#2A2E39"))
            }
        }

        val kicker = TextView(context).apply {
            text = "FASTSEND"
            setTextColor(Color.parseColor("#10B981"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            letterSpacing = 0.08f
        }

        val title = TextView(context).apply {
            setTextColor(Color.parseColor("#F5F6F8"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15.5f)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            maxLines = 1
            ellipsize = TextUtils.TruncateAt.END
            setPadding(0, dp(3), 0, 0)
        }
        titleText = title

        val subtitle = TextView(context).apply {
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            maxLines = 2
            ellipsize = TextUtils.TruncateAt.END
            setPadding(0, dp(2), 0, dp(12))
        }
        subtitleText = subtitle

        val actions = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.END
        }

        val decline = makeActionButton("Tolak", Color.parseColor("#26EF4444"), Color.parseColor("#FCA5A5"), "btn_decline")
        val trust = makeActionButton("Percayai", Color.parseColor("#1E212C"), Color.parseColor("#F5F6F8"), "btn_trust")
        val accept = makeActionButton("Terima", Color.parseColor("#10B981"), Color.parseColor("#041D15"), "btn_accept")
        val spacer1 = View(context).apply {
            layoutParams = LinearLayout.LayoutParams(dp(8), 1)
        }
        val spacer2 = View(context).apply {
            layoutParams = LinearLayout.LayoutParams(dp(8), 1)
        }
        actions.addView(decline)
        actions.addView(spacer1)
        actions.addView(trust)
        actions.addView(spacer2)
        actions.addView(accept)
        actionRow = actions

        val progBox = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
        }
        val bar = ProgressBar(context, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            progress = 0
            progressTintList = android.content.res.ColorStateList.valueOf(Color.parseColor("#10B981"))
            progressBackgroundTintList = android.content.res.ColorStateList.valueOf(Color.parseColor("#222632"))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(8)
            )
        }
        progressBar = bar

        val progLabel = TextView(context).apply {
            setTextColor(Color.parseColor("#9AA1AE"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setPadding(0, dp(6), 0, 0)
        }
        progressText = progLabel
        progBox.addView(bar)
        progBox.addView(progLabel)
        progressRow = progBox

        val doneBox = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.END
            visibility = View.GONE
        }
        val closeDone = makeActionButton("Tutup", Color.parseColor("#1E212C"), Color.parseColor("#F5F6F8"), "btn_close")
        closeDone.setOnClickListener { dismiss() }
        val openFile = makeActionButton("Buka", Color.parseColor("#10B981"), Color.parseColor("#041D15"), "btn_open")
        openBtn = openFile
        val doneSpacer = View(context).apply {
            layoutParams = LinearLayout.LayoutParams(dp(10), 1)
        }
        doneBox.addView(closeDone)
        doneBox.addView(doneSpacer)
        doneBox.addView(openFile)
        doneRow = doneBox

        card.addView(kicker)
        card.addView(title)
        card.addView(subtitle)
        card.addView(actions)
        card.addView(progBox)
        card.addView(doneBox)
        outer.addView(card)
        return outer
    }

    private fun makeActionButton(label: String, bgColor: Int, textColor: Int, tagValue: String): Button {
        return Button(context).apply {
            text = label
            tag = tagValue
            isAllCaps = false
            setTextColor(textColor)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            minHeight = dp(44)
            minimumHeight = dp(44)
            setPadding(dp(18), dp(8), dp(18), dp(8))
            background = GradientDrawable().apply {
                setColor(bgColor)
                cornerRadius = dp(12).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(0, dp(44), 1f)
        }
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), context.resources.displayMetrics).toInt()
}
