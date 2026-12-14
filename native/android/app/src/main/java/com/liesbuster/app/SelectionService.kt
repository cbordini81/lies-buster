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
//
// The decision this class makes — is this a message worth offering? — is held
// against the shipped source by tests/selection-chip.test.mjs, which parses this
// file and executes the same rules. Nothing here may drift from it.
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
            // few apps only report the press or the click that set it. All three
            // are asked, because the one that arrives first differs by app.
            AccessibilityEvent.TYPE_VIEW_TEXT_SELECTION_CHANGED,
            AccessibilityEvent.TYPE_VIEW_LONG_CLICKED,
            AccessibilityEvent.TYPE_VIEW_CLICKED -> offerSelection(event)
            else -> Unit
        }
    }

    private fun offerSelection(event: AccessibilityEvent) {
        val text = selectionFrom(event) ?: return
        if (text.length < MIN_CHARS) return
        if (text == lastOffered) return
        lastOffered = text
        pending = text
        showChip(text)
    }

    // The words the person selected. The event's own node is asked first, then
    // the window itself: several apps report the selection on a parent container
    // and keep the range on the child, and reading only the event's source meant
    // the pill never appeared in exactly those apps.
    private fun selectionFrom(event: AccessibilityEvent): String? {
        selectedRange(event.source)?.let { return it }
        val root = rootInActiveWindow ?: return null
        return deepestSelection(root, 0)
    }

    // Only the words the person actually selected. A node whose selection range
    // is not exposed answers null and nothing is offered — the pill is never
    // guessed out of the rest of the screen, so a chat list row, a subject line
    // or a whole conversation can never become "the message".
    private fun selectedRange(node: AccessibilityNodeInfo?): String? {
        val whole = node?.text?.toString().orEmpty()
        if (whole.isEmpty()) return null
        val start = node?.textSelectionStart ?: -1
        val end = node?.textSelectionEnd ?: -1
        if (start < 0 || end <= start || end > whole.length) return null
        return whole.substring(start, end).trim().ifEmpty { null }
    }

    private fun deepestSelection(node: AccessibilityNodeInfo, depth: Int): String? {
        if (depth > MAX_DEPTH) return null
        selectedRange(node)?.let { return it }
        for (index in 0 until node.childCount) {
            val child = node.getChild(index) ?: continue
            deepestSelection(child, depth + 1)?.let { return it }
        }
        return null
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

    // One tap, and the app is in front with the words in its box.
    //
    // CLEAR_TOP with SINGLE_TOP is what makes that the app the person already
    // had: the shell answers onNewIntent, so the WebView keeps the page it was
    // on. Without it every tap pushed another copy of the activity, and the back
    // gesture then walked through stale screens.
    private fun openAnalyser() {
        val text = pending ?: return
        hideChip()
        val launch = Intent(this, MainActivity::class.java).apply {
            action = MainActivity.ACTION_ANALYSE_SELECTION
            putExtra(MainActivity.EXTRA_SELECTION_TEXT, text)
            addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK or
                    Intent.FLAG_ACTIVITY_CLEAR_TOP or
                    Intent.FLAG_ACTIVITY_SINGLE_TOP
            )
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
        return if (oneLine.length <= PREVIEW_CHARS) oneLine else oneLine.take(PREVIEW_CHARS) + "…"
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

        // A word, a code or an address is not a message. Held by the chip suite.
        private const val MIN_CHARS = 20

        // How much of the message the pill shows before it is cut. Held too.
        private const val PREVIEW_CHARS = 60

        // How far into the window the selection is looked for before giving up.
        private const val MAX_DEPTH = 12

        // Long enough to read and tap, short enough not to sit over the app.
        private const val VISIBLE_FOR_MS = 8000L
    }
}