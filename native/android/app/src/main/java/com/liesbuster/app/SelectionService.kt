package com.liesbuster.app

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Rect
import android.graphics.Typeface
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
// another app: WhatsApp, Messenger, Instagram, Telegram, the phone's own
// Messages, Gmail, Outlook.
//
// Android gives no app a way to add a row to another app's own long-press menu.
// The one thing that can be drawn on top of another app is an accessibility
// overlay, and the one thing that can read what was selected there is an
// accessibility service. So this is that service, and it does exactly two
// things:
//
//   1. reads the one message the person pressed — never the screen around it,
//      never a conversation, never anything while they are not pressing;
//   2. draws one pill, "Bust this: …", which opens Lies Buster with that text in
//      the message box.
//
// It never analyses, never reaches the network and never writes the clipboard.
// The text lands in the box and the person taps Analyze there, exactly as with a
// share or a copy. That second tap is deliberate: a long press to select a word
// must never spend one of a visitor's two free analyses on its own.
//
// Nothing here runs until the person turns it on themselves, in
// Settings → Accessibility → Lies Buster. Android will not let an app do this
// quietly, and it should not.
//
// The decision this class makes — is this a message worth offering, and which
// one? — is held against the shipped source by tests/selection-chip.test.mjs,
// which parses this file and executes the same rules. Nothing here may drift
// from it.
class SelectionService : AccessibilityService() {

    private val main = Handler(Looper.getMainLooper())

    // One pill, reused. Kept after it is removed from the window so the next
    // selection does not rebuild it.
    private var chip: TextView? = null

    // The words the pill currently carries, and the last words it was shown for,
    // so dragging a selection handle does not re-offer the same range twice.
    private var pending: String? = null
    private var lastOffered: String? = null

    private val hideChipLater = Runnable { hideChip() }

    private val windowManager: WindowManager?
        get() = getSystemService(WINDOW_SERVICE) as? WindowManager

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        // The service is offered in every app now, so the one place a selection
        // is never a message is excluded here: Lies Buster itself, where
        // selecting words is how a message is written, edited and corrected.
        if (event.packageName?.toString() == packageName) return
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
        // Both routes are asked, and the first answer long enough to be a message
        // wins. This order matters more than it looks: a long press in WhatsApp
        // and Instagram also selects the word under the finger, so asking the
        // selection first returned that one word, it was refused for being under
        // MIN_CHARS, and the bubble itself was never read — the pill never
        // appeared for a long press in the two apps it was built for. The bubble
        // is now asked when the selection is too short to be a message.
        val text = listOfNotNull(selectionFrom(event), longPressedMessage(event))
            .firstOrNull { it.length >= MIN_CHARS }
            ?: return
        if (text == lastOffered) return
        lastOffered = text
        pending = text
        showChip(text, anchorFor(event))
    }

    // The words the person selected, asked in three places because the three
    // kinds of app report them in different ones:
    //
    //   the event itself — every mail app and every web view. Gmail, Outlook and
    //   Chrome draw mail in a WebView, which puts the range on the event's own
    //   fromIndex/toIndex and the words in the event's text. Reading only the
    //   node is what left email with no pill at all.
    //
    //   the event's node — the native messaging apps (WhatsApp, Messenger,
    //   Messages, Telegram), which keep the range on the node.
    //
    //   the window — several apps report the selection on a parent container and
    //   keep the range on a child, so the tree is walked as a last resort.
    private fun selectionFrom(event: AccessibilityEvent): String? {
        selectedFromEvent(event)?.let { return it }
        selectedRange(event.source)?.let { return it }
        // The walk is the expensive part, and a plain click is by far the most
        // frequent event any app sends: every tap in a chat would have walked the
        // whole tree. A click is answered from the event and the node alone; only
        // a selection change or a long press is worth the walk.
        if (event.eventType == AccessibilityEvent.TYPE_VIEW_CLICKED) return null
        val root = rootInActiveWindow ?: return null
        return deepestSelection(root, 0)
    }

    // The range the event carries. A WebView reports the selected words as the
    // event's own text with the indices into it; when the indices run past the
    // words it carries, the words are the selection itself.
    private fun selectedFromEvent(event: AccessibilityEvent): String? {
        val from = event.fromIndex
        val to = event.toIndex
        if (from < 0 || to <= from) return null
        val whole = event.text.firstOrNull()?.toString().orEmpty()
        if (whole.isEmpty()) return null
        if (to > whole.length) return whole.trim().ifEmpty { null }
        return whole.substring(from, to).trim().ifEmpty { null }
    }

    // The message the person long-pressed, in an app that reports no range — or
    // reports one too short to be the message they meant.
    private fun longPressedMessage(event: AccessibilityEvent): String? {
        if (event.eventType != AccessibilityEvent.TYPE_VIEW_LONG_CLICKED) return null
        val node = event.source ?: return null
        return messageIn(node, 0)
    }

    // The one message inside the pressed node.
    //
    // A bubble is a frame holding a text view, and often the time, the sender's
    // name, and — when it is a reply — the message being quoted. Every block in
    // it long enough to be a message is collected and the longest is taken: the
    // body is longer than the quote, the name and the time. Requiring them all to
    // agree is what left a quoted reply with no pill at all.
    //
    // What is never taken is a conversation. Some apps report the press on the
    // list rather than the row, and the longest message in a whole chat is not
    // the one the finger was on — so a press on a screen-tall node is answered
    // only when it holds a single message, and a press holding more blocks than a
    // bubble can is refused outright.
    private fun messageIn(node: AccessibilityNodeInfo, depth: Int): String? {
        val found = ArrayList<String>(4)
        collectMessages(node, depth, found)
        if (found.isEmpty()) return null
        if (isTall(node) && found.size > 1) return null
        if (found.size > MAX_PARTS) return null
        return found.maxByOrNull { it.length }
    }

    private fun collectMessages(node: AccessibilityNodeInfo, depth: Int, out: MutableList<String>) {
        if (depth > MAX_DEPTH) return
        // A password field is never a message, and neither is a field the person
        // can type in: a composer or a search box holds words that were never
        // sent to anyone. Watching every app makes this the rule that matters
        // most — without it, half-typed drafts would be offered as messages.
        if (node.isPassword || node.isEditable) return
        if (node.childCount == 0) {
            val text = node.text?.toString()?.trim().orEmpty()
            if (text.length in MIN_CHARS..MAX_NODE_CHARS) out.add(text)
            return
        }
        for (index in 0 until node.childCount) {
            val child = node.getChild(index) ?: continue
            collectMessages(child, depth + 1, out)
        }
    }

    // Only the words the person actually selected. A node whose selection range
    // is not exposed answers null and nothing is offered — the pill is never
    // guessed out of the rest of the screen, so a chat list row, a subject line
    // or a whole conversation can never become "the message".
    private fun selectedRange(node: AccessibilityNodeInfo?): String? {
        if (node == null || node.isPassword || node.isEditable) return null
        val whole = node.text?.toString().orEmpty()
        if (whole.isEmpty()) return null
        val start = node.textSelectionStart
        val end = node.textSelectionEnd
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

    // A node that fills most of the screen is a list of messages, not one bubble.
    private fun isTall(node: AccessibilityNodeInfo): Boolean {
        val bounds = Rect()
        node.getBoundsInScreen(bounds)
        val screen = resources.displayMetrics.heightPixels
        return screen > 0 && bounds.height() > screen * TALL_FRACTION
    }

    // Where the pressed words are on screen, so the pill lands beside them
    // instead of over the message the person is about to have read.
    private fun anchorFor(event: AccessibilityEvent): Rect? {
        val node = event.source ?: return null
        val bounds = Rect()
        node.getBoundsInScreen(bounds)
        return if (bounds.width() > 0 && bounds.height() > 0) bounds else null
    }

    private fun showChip(text: String, anchor: Rect?) {
        val manager = windowManager ?: return
        val view = chip ?: buildChip().also { chip = it }
        view.text = getString(R.string.selection_chip, preview(text))
        val params = buildParams(anchor)
        try {
            if (view.isAttachedToWindow) manager.updateViewLayout(view, params)
            else manager.addView(view, params)
        } catch (e: Throwable) {
            // A window the system refuses must cost the pill, never the service.
            Log.e(TAG, "The chip could not be shown", e)
            chip = null
            return
        }
        main.removeCallbacks(hideChipLater)
        main.postDelayed(hideChipLater, VISIBLE_FOR_MS)
    }

    private fun buildChip(): TextView {
        val view = TextView(this)
        view.setTextColor(Color.parseColor("#0a0a0a"))
        view.textSize = 14f
        view.setTypeface(null, Typeface.BOLD)
        view.setPadding(dp(18), dp(11), dp(18), dp(11))
        view.maxLines = 2
        view.ellipsize = TextUtils.TruncateAt.END
        view.elevation = dp(8).toFloat()
        view.background = GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(24).toFloat()
            setColor(Color.parseColor("#f5d78e"))
        }
        view.setOnClickListener { openAnalyser() }
        return view
    }

    private fun buildParams(anchor: Rect?): WindowManager.LayoutParams {
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
            PixelFormat.TRANSLUCENT
        )
        val screen = resources.displayMetrics.heightPixels
        if (anchor != null) {
            // Just under the message, and above it when the message sits low
            // enough that the pill would otherwise fall off the screen.
            params.gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            params.y = if (anchor.bottom + dp(56) < screen) {
                anchor.bottom + dp(8)
            } else {
                maxOf(dp(8), anchor.top - dp(56))
            }
        } else {
            // No words to sit beside: clear of the gesture bar, in reach.
            params.gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            params.y = dp(120)
        }
        return params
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
        // A pill that has gone is not an answer. Holding the text against it meant
        // the second long press on the same message offered nothing at all — the
        // person pressed again, and the app looked broken.
        lastOffered = null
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
        super.onDestroy()
    }

    companion object {
        private const val TAG = "LiesBuster"

        // A word, a code or an address is not a message, but "Ok see you at 8"
        // is one. Twelve characters refuses a code and keeps a short message.
        // Held by the chip suite.
        private const val MIN_CHARS = 12

        // How much of the message the pill shows before it is cut. Held too.
        private const val PREVIEW_CHARS = 60

        // How far into the tree the words are looked for before giving up.
        private const val MAX_DEPTH = 12

        // The longest a single block may be and still be a message. Longer than
        // this is a thread or a document, not one bubble.
        private const val MAX_NODE_CHARS = 2000

        // How many message-sized blocks one bubble can hold: the body, a quoted
        // reply, a sender's name, a subject line. More than this is a list.
        private const val MAX_PARTS = 4

        // Above this share of the screen, a pressed node is a conversation.
        private const val TALL_FRACTION = 0.75f

        // Long enough to read and tap, short enough not to sit over the app.
        private const val VISIBLE_FOR_MS = 8000L
    }
}