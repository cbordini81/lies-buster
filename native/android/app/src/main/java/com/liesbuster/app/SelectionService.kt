package com.liesbuster.app

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.text.TextUtils
import android.util.Log
import android.view.Gravity
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.TextView

// The chip that appears over a message the person has just selected inside
// another app: WhatsApp, Messenger, Messages, Gmail, Telegram, Instagram.
//
// Android gives no app a way to add a row to another app's own long-press menu.
// The one thing that can be drawn on top of another app is an accessibility
// overlay, and the one thing that can read what was selected there is an
// accessibility service. So this is that service, and it does exactly two
// things:
//
//   1. reads the range the person selected — never the screen around it, never
//      anything while they are not selecting;
//   2. draws one pill, "Bust this: …", which opens Lies Buster with that text in
//      the message box.
//
// It never analyses, never reaches the network and never writes the clipboard.
// The text lands in the box and the person taps Analyze there, exactly as with a
// share or a copy.
//
// Nothing here runs until the person turns it on themselves, in
// Settings → Accessibility → Lies Buster. Android will not let an app do this
// quietly, and it should not.
class SelectionService : AccessibilityService() {

    private val main = Handler(Looper.getMainLooper())

    // One pill, reused. Kept after it is removed from the window so the next
    // selection does not rebuild it.
    private var chip: TextView? = null
    private var chipParams: WindowManager.LayoutParams? = null

    // The words the pill currently carries, and the last words it was shown for,
    // so dragging a selection handle does not re-offer the same range twice.
    private var pending: String? = null
    private var lastOffered: String? = null

    private val hideChipLater = Runnable { hideChip() }

    private val windowManager: WindowManager?
        get() = getSystemService(WINDOW_SERVICE) as? WindowManager

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        when (event.eventType) {
            // A long press that selects words reports the range as it grows; a
            // few apps only report the click that set it.
            AccessibilityEvent.TYPE_VIEW_TEXT_SELECTION_CHANGED,
            AccessibilityEvent.TYPE_VIEW_CLICKED -> offerSelection(event)
            else -> Unit
        }
    }

    private fun offerSelection(event: AccessibilityEvent) {
        val node = event.source ?: return
        val text = selectedRange(node) ?: return
        // A word, a code or an address is not a message: the pill is for something
        // worth reading.
        if (text.length < 20) return
        if (text == lastOffered) return
        lastOffered = text
        pending = text
        showChip(text)
    }

    // Only the words the person actually selected. A node whose selection range
    // is not exposed answers null and nothing is offered — the pill is never
    // guessed out of the rest of the screen.
    private fun selectedRange(node: AccessibilityNodeInfo): String? {
        val whole = node.text?.toString().orEmpty()
        if (whole.isEmpty()) return null
        val start = node.textSelectionStart
        val end = node.textSelectionEnd
        if (start < 0 || end <= start || end > whole.length) return null
        return whole.substring(start, end).trim().ifEmpty { null }
    }

    private fun showChip(text: String) {
        val manager = windowManager ?: return
        val view = chip ?: buildChip().also { chip = it }
        view.text = getString(R.string.selection_chip, preview(text))
        val params = chipParams ?: buildParams().also { chipParams = it }
        try {
            if (view.isAttachedToWindow) manager.updateViewLayout(view, params)
            else manager.addView(view, params)
        } catch (e: Throwable) {
            // A window the system refuses must cost the pill, never the service.
            Log.e(TAG, "The chip could not be shown", e)
            chip = null
            chipParams = null
            return
        }
        main.removeCallbacks(hideChipLater)
        main.postDelayed(hideChipLater, VISIBLE_FOR_MS)
    }

    private fun buildChip(): TextView {
        val view = TextView(this)
        view.setTextColor(Color.parseColor("#0a0a0a"))
        view.textSize = 14f
        view.setPadding(dp(18), dp(11), dp(18), dp(11))
        view.maxLines = 2
        view.ellipsize = TextUtils.TruncateAt.END
        view.background = GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(24).toFloat()
            setColor(Color.parseColor("#f5d78e"))
        }
        view.setOnClickListener { openAnalyser() }
        return view
    }

    private fun buildParams() = WindowManager.LayoutParams(
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
        PixelFormat.TRANSLUCENT
    ).apply {
        gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
        // Clear of the gesture bar, so the pill is not under the home handle.
        y = dp(120)
    }

    private fun openAnalyser() {
        val text = pending ?: return
        hideChip()
        val launch = Intent(this, MainActivity::class.java).apply {
            action = MainActivity.ACTION_ANALYSE_SELECTION
            putExtra(MainActivity.EXTRA_SELECTION_TEXT, text)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
        try {
            startActivity(launch)
        } catch (e: Throwable) {
            Log.e(TAG, "The app could not be opened from the chip", e)
        }
    }

    private fun hideChip() {
        main.removeCallbacks(hideChipLater)
        val manager = windowManager ?: return
        val view = chip ?: return
        try {
            if (view.isAttachedToWindow) manager.removeView(view)
        } catch (e: Throwable) {
            Log.e(TAG, "The chip could not be removed", e)
        }
    }

    // The message, on one line, short enough for a pill.
    private fun preview(text: String): String {
        val oneLine = text.replace(Regex("\\s+"), " ").trim()
        return if (oneLine.length <= 60) oneLine else oneLine.take(60) + "…"
    }

    private fun dp(value: Int): Int =
        (value * resources.displayMetrics.density).toInt()

    // Another service or the system took the screen: the pill goes with it.
    override fun onInterrupt() {
        hideChip()
    }

    override fun onDestroy() {
        hideChip()
        chip = null
        chipParams = null
        super.onDestroy()
    }

    companion object {
        private const val TAG = "LiesBuster"
        private const val VISIBLE_FOR_MS = 8000L
    }
}