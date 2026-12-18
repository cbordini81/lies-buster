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
import android.view.HapticFeedbackConstants
import android.view.WindowManager
import android.view.animation.DecelerateInterpolator
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView

// The chip that appears over a message the person has just tapped or pressed
// inside another app: WhatsApp, Messenger, Instagram, Telegram, LinkedIn,
// Snapchat, the phone's own Messages, Gmail, Outlook.
//
// Android gives no app a way to add a row to another app's own long-press menu.
// The one thing that can be drawn on top of another app is an accessibility
// overlay, and the one thing that can read what is under the finger there is an
// accessibility service. So this is that service, and it does exactly two
// things:
//
//   1. reads the WHOLE message under the finger. One tap is enough — nothing has
//      to be selected first — and a selection is widened to the message it sits
//      in, because half a paragraph is not the message. Never the screen around
//      it, never a conversation, never anything while the person is not
//      touching the app;
//   2. draws one pill — the app's own mark beside "Bust it: …" — which opens
//      Lies Buster with that whole message in its box.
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
    private var chip: LinearLayout? = null
    private var chipAction: TextView? = null
    private var chipLabel: TextView? = null

    // The words the pill currently carries, and the last words it was shown for,
    // so dragging a selection handle does not re-offer the same range twice.
    private var pending: String? = null
    private var lastOffered: String? = null

    // How many nodes this one answer has looked at, so a tap in a heavy screen
    // is answered as fast as a tap in a light one.
    private var visited = 0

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
            // Every tap, every long press and every selection change is asked,
            // because which of the three an app sends differs by app — and a tap
            // that selects nothing at all still carries the message under the
            // finger. A tap is the commonest thing a person does in a chat, and
            // it used to raise nothing.
            AccessibilityEvent.TYPE_VIEW_TEXT_SELECTION_CHANGED,
            AccessibilityEvent.TYPE_VIEW_LONG_CLICKED,
            AccessibilityEvent.TYPE_VIEW_CLICKED -> offerSelection(event)
            // The chat moved under the pill: it is no longer beside the message
            // it was drawn for, and a pill left behind by a scroll points at a
            // stranger's words. It goes instead.
            AccessibilityEvent.TYPE_VIEW_SCROLLED -> hideChip()
            // A new screen is a new conversation: the same words in a different
            // chat must be offered again rather than held back as a repeat.
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                lastOffered = null
                hideChip()
            }
            else -> Unit
        }
    }

    private fun offerSelection(event: AccessibilityEvent) {
        // The whole message under the finger is asked FIRST, whatever the event
        // was — a tap, a long press, a selection. That order is the whole point:
        // a long press in WhatsApp and Instagram selects the word under the
        // finger, so asking the selection first offered one word, refused it for
        // being under MIN_CHARS, and never read the bubble. And a plain tap
        // carries no range at all, so it offered nothing whatsoever.
        //
        // The web view's own range is asked second: Gmail and Outlook draw mail
        // in a WebView, which reports the words on the event rather than on a
        // node the service can walk.
        val text = listOfNotNull(messageUnderFinger(event), selectionFrom(event))
            .firstOrNull { it.length >= MIN_CHARS }
            ?: return
        if (text == lastOffered) return
        lastOffered = text
        pending = text
        showChip(text, anchorFor(event), event.packageName?.toString())
    }

    // The WHOLE message under the finger — the bubble, never the fragment of it
    // that happens to be selected.
    //
    // This is the route the app is built on: tap a message in WhatsApp,
    // Messenger, Instagram, Telegram, LinkedIn, Gmail or the phone's own
    // Messages and the entire message is offered, with nothing selected first.
    // A node that is not a message — a button, a time, an icon, a field the
    // person can type in — yields nothing, and the guards in messageIn keep a
    // whole conversation from ever being offered as one message.
    private fun messageUnderFinger(event: AccessibilityEvent): String? {
        val node = event.source ?: return null
        // What the system hands over is an immutable snapshot of a view, and by
        // the time it is read that view may already have been recycled. A single
        // stale read throws, and an exception here costs the pill with nothing
        // said — which is exactly how a feature looks broken in one app and
        // perfect in another. The snapshot is refreshed first, and every read
        // below goes through a guard.
        try {
            node.refresh()
        } catch (e: Throwable) {
            // A snapshot that will not refresh is still worth reading.
        }
        return messageIn(node, 0)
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
        val whole = event.text.firstOrNull()?.toString()?.trim().orEmpty()
        if (whole.isEmpty()) return null
        // The range says WHICH node the finger is on, never which words to keep.
        // A web view hands over the block it holds, and that block is the
        // message: taking only the range is what handed back a fragment of a mail
        // instead of the mail itself. Only a block too big to be one message
        // falls back to the range.
        if (whole.length <= MAX_NODE_CHARS) return whole
        if (to > whole.length) return null
        return whole.substring(from, to).trim().ifEmpty { null }
    }

    // The one message the finger is on — the single answer for a tap, a long
    // press and a selection alike, so the three can never disagree about what
    // the message is.
    //
    // A tap almost never lands on the bubble itself. It lands on a word inside
    // the words, an emoji, a link, or the time beside them — and each of those is
    // its own node holding a few characters, so reading only what was pressed
    // handed over a fragment, or nothing at all. The search therefore starts
    // where the finger landed and then climbs the tree: the first node that holds
    // a block long enough to be a message is the bubble, and the longest block in
    // it is the whole message.
    private fun messageIn(node: AccessibilityNodeInfo, depth: Int): String? {
        bestIn(node, depth)?.let { return it }
        var parent = parentOf(node)
        var climbed = 0
        while (parent != null && climbed < MAX_CLIMB) {
            bestIn(parent, depth)?.let { return it }
            parent = parentOf(parent)
            climbed++
        }
        return null
    }

    // The longest message-sized block inside one node.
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
    private fun bestIn(node: AccessibilityNodeInfo, depth: Int): String? {
        val found = ArrayList<Pair<String, Boolean>>(4)
        visited = 0
        collectMessages(node, depth, found)
        if (found.isEmpty()) return null
        if (isTall(node) && found.size > 1) return null
        if (found.size > MAX_PARTS) return null
        // What the person can actually see wins. Chats routinely keep a second,
        // invisible copy of a message for search and for screen readers, and it
        // is often the longer of the two — offering it would hand over words
        // that are nowhere on the screen. A hidden copy is passed over whenever
        // a visible one exists, and used only when nothing reports itself.
        val visible = found.filter { it.second }.map { it.first }
        val pool = if (visible.isNotEmpty()) visible else found.map { it.first }
        return pool.maxByOrNull { it.length }
    }

    // Every read of a node goes through one of these.
    //
    // The system hands a service immutable snapshots of views, and a view that
    // has been recycled since leaves a snapshot that throws when it is read.
    // Unguarded, one such read ends the whole handler: no pill, no message, no
    // explanation — the app simply appears not to work, in that app only. A
    // guard per read is what keeps one awkward app from silencing the service.
    private fun rawTextOf(node: AccessibilityNodeInfo): String =
        try { node.text?.toString().orEmpty() } catch (e: Throwable) { "" }

    private fun descriptionOf(node: AccessibilityNodeInfo): String =
        try { node.contentDescription?.toString()?.trim().orEmpty() } catch (e: Throwable) { "" }

    private fun childCountOf(node: AccessibilityNodeInfo): Int =
        try { node.childCount } catch (e: Throwable) { 0 }

    private fun childAt(node: AccessibilityNodeInfo, index: Int): AccessibilityNodeInfo? =
        try { node.getChild(index) } catch (e: Throwable) { null }

    private fun parentOf(node: AccessibilityNodeInfo): AccessibilityNodeInfo? =
        try { node.parent } catch (e: Throwable) { null }

    private fun boundsOf(node: AccessibilityNodeInfo): Rect? =
        try { Rect().also { node.getBoundsInScreen(it) } } catch (e: Throwable) { null }

    private fun isPasswordNode(node: AccessibilityNodeInfo): Boolean =
        try { node.isPassword } catch (e: Throwable) { false }

    private fun isEditableNode(node: AccessibilityNodeInfo): Boolean =
        try { node.isEditable } catch (e: Throwable) { false }

    // Never read and never offered: a password, or a field the person can type
    // in — a composer, a search box — holds words that were never sent to anyone.
    private fun isSecret(node: AccessibilityNodeInfo): Boolean =
        isPasswordNode(node) || isEditableNode(node)

    // Whether the block is on the screen. A node that cannot answer is taken as
    // visible: on some versions the answer is wrong in the false direction, and
    // a wrong "false" must never cost the message.
    private fun isVisible(node: AccessibilityNodeInfo): Boolean =
        try { node.isVisibleToUser } catch (e: Throwable) { true }

    private fun selectionStartOf(node: AccessibilityNodeInfo): Int =
        try { node.textSelectionStart } catch (e: Throwable) { -1 }

    private fun selectionEndOf(node: AccessibilityNodeInfo): Int =
        try { node.textSelectionEnd } catch (e: Throwable) { -1 }

    // The words a node carries.
    //
    // Not every app publishes a message as text. Flutter, React Native and
    // Compose hand it over as the node's content description and leave the text
    // empty — so reading only the text found nothing at all in exactly the apps
    // people message in most, and no pill ever appeared there. The description
    // holds the same words in the same place; it is a fallback and never a
    // preference, because a node that has text is describing itself.
    private fun wordsOf(node: AccessibilityNodeInfo): String {
        val text = rawTextOf(node).trim()
        if (text.isNotEmpty()) return text
        return descriptionOf(node)
    }

    private fun collectMessages(node: AccessibilityNodeInfo, depth: Int, out: MutableList<Pair<String, Boolean>>) {
        // The bound is also the early way out: a tree holding more blocks than a
        // bubble can is a list, and there is nothing further down worth the walk.
        if (depth > MAX_DEPTH || out.size > MAX_PARTS || visited++ > MAX_NODES) return
        // A password field is never a message, and neither is a field the person
        // can type in: a composer or a search box holds words that were never
        // sent to anyone. Watching every app makes this the rule that matters
        // most — without it, half-typed drafts would be offered as messages.
        if (isSecret(node)) return
        // A block's own words count whether or not it has children. Some apps
        // wrap the body in spans, and reading only childless nodes threw the
        // whole message away and offered nothing.
        val own = wordsOf(node)
        if (own.length in MIN_CHARS..MAX_NODE_CHARS) out.add(own to isVisible(node))
        val children = childCountOf(node)
        if (children == 0) return
        for (index in 0 until children) {
            val child = childAt(node, index) ?: continue
            collectMessages(child, depth + 1, out)
        }
    }

    // Only the words the person actually selected. A node whose selection range
    // is not exposed answers null and nothing is offered — the pill is never
    // guessed out of the rest of the screen, so a chat list row, a subject line
    // or a whole conversation can never become "the message".
    private fun selectedRange(node: AccessibilityNodeInfo?): String? {
        if (node == null || isSecret(node)) return null
        val whole = rawTextOf(node)
        if (whole.isEmpty()) return null
        val start = selectionStartOf(node)
        val end = selectionEndOf(node)
        if (start < 0 || end <= start || end > whole.length) return null
        return whole.substring(start, end).trim().ifEmpty { null }
    }

    private fun deepestSelection(node: AccessibilityNodeInfo, depth: Int): String? {
        if (depth > MAX_DEPTH) return null
        selectedRange(node)?.let { return it }
        val children = childCountOf(node)
        for (index in 0 until children) {
            val child = childAt(node, index) ?: continue
            deepestSelection(child, depth + 1)?.let { return it }
        }
        return null
    }

    // A node that fills most of the screen is a list of messages, not one bubble.
    private fun isTall(node: AccessibilityNodeInfo): Boolean {
        val bounds = boundsOf(node) ?: return false
        val screen = resources.displayMetrics.heightPixels
        return screen > 0 && bounds.height() > screen * TALL_FRACTION
    }

    // Where the pressed words are on screen, so the pill lands beside them
    // instead of over the message the person is about to have read.
    private fun anchorFor(event: AccessibilityEvent): Rect? {
        val node = event.source ?: return null
        val bounds = boundsOf(node) ?: return null
        return if (bounds.width() > 0 && bounds.height() > 0) bounds else null
    }

    private fun showChip(text: String, anchor: Rect?, pkg: String?) {
        val manager = windowManager ?: return
        val view = chip ?: buildChip().also { chip = it }
        // Two lines, the way a message looks: what the pill will do and the app
        // it came from, then the words themselves in quotation marks. A single
        // flat "Bust it" could be any app's button; this is unmistakably the
        // message that was just tapped, and it says where it came from.
        chipAction?.text = actionLine(pkg)
        chipLabel?.text = "“" + preview(text) + "”"
        val params = buildParams(anchor)
        val fresh = !view.isAttachedToWindow
        // It arrives instead of appearing: a short lift into place, which is what
        // makes it read as part of the message rather than a system box dropped
        // over it.
        if (fresh) {
            view.alpha = 0f
            view.scaleX = 0.88f
            view.scaleY = 0.88f
        }
        try {
            if (fresh) manager.addView(view, params)
            else manager.updateViewLayout(view, params)
        } catch (e: Throwable) {
            // A window the system refuses must cost the pill, never the service.
            Log.e(TAG, "The chip could not be shown", e)
            chip = null
            return
        }
        view.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .setDuration(150)
            .setInterpolator(DecelerateInterpolator())
            .start()
        // A tick under the finger the moment the pill is there, so the person
        // knows the message was taken without having to look.
        view.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
        main.removeCallbacks(hideChipLater)
        main.postDelayed(hideChipLater, VISIBLE_FOR_MS)
    }

    // The pill: the app's own mark, then the words. The mark is what makes it
    // unmistakable in a chat full of other apps' buttons — a gold pill alone
    // could be anything.
    private fun buildChip(): LinearLayout {
        val row = LinearLayout(this)
        row.orientation = LinearLayout.HORIZONTAL
        row.gravity = Gravity.CENTER_VERTICAL
        row.setPadding(dp(13), dp(9), dp(18), dp(9))
        row.elevation = dp(8).toFloat()
        // The gold of the brand mark itself, lit at the top and falling into
        // shadow at the bottom, so the pill reads as the same metal as the mask
        // in a chat full of flat grey system buttons.
        row.background = GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            intArrayOf(
                Color.parseColor("#f9e7ae"),
                Color.parseColor("#dcb264"),
                Color.parseColor("#b8832f")
            )
        ).apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(24).toFloat()
        }
        row.setOnClickListener {
            // Answered before the app opens: a tick, and the words changing, so
            // the tap never feels like it missed.
            row.performHapticFeedback(HapticFeedbackConstants.CONFIRM)
            chipAction?.text = getString(R.string.selection_chip_opening)
            openAnalyser()
        }

        val mark = ImageView(this)
        mark.setImageDrawable(packageManager.getApplicationIcon(packageName))
        mark.layoutParams = LinearLayout.LayoutParams(dp(22), dp(22)).apply {
            marginEnd = dp(9)
        }
        row.addView(mark)

        val column = LinearLayout(this)
        column.orientation = LinearLayout.VERTICAL
        row.addView(column)

        val action = TextView(this)
        action.setTextColor(Color.parseColor("#0a0a0a"))
        action.textSize = 13f
        action.setTypeface(null, Typeface.BOLD)
        action.maxLines = 1
        action.maxWidth = dp(230)
        action.ellipsize = TextUtils.TruncateAt.END
        column.addView(action)
        chipAction = action

        val label = TextView(this)
        label.setTextColor(Color.parseColor("#3d2c10"))
        label.textSize = 12f
        label.maxLines = 1
        label.maxWidth = dp(230)
        label.ellipsize = TextUtils.TruncateAt.END
        column.addView(label)
        chipLabel = label
        return row
    }

    // What the pill offers, and where the message came from: "Bust it ·
    // WhatsApp". The app's own name is read from the system, so the pill can
    // never name the wrong app.
    private fun actionLine(pkg: String?): String {
        val action = getString(R.string.selection_chip_action)
        val name = appLabel(pkg)
        return if (name.isEmpty()) action else "$action · $name"
    }

    private fun appLabel(pkg: String?): String {
        if (pkg.isNullOrEmpty()) return ""
        return try {
            val info = packageManager.getApplicationInfo(pkg, 0)
            packageManager.getApplicationLabel(info).toString()
        } catch (e: Throwable) {
            ""
        }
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
        chipAction = null
        chipLabel = null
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

        // How far UP the tree the search climbs from the node the finger landed
        // on. A word, an emoji, a link and the time beside a message are each
        // their own node; the message is the block they sit in, one or two levels
        // up — and in the toolkits that wrap a bubble three or four frames deep,
        // four was not enough to reach it. Held by the chip suite.
        private const val MAX_CLIMB = 6

        // The longest a single block may be and still be a message. Longer than
        // this is a thread or a document, not one bubble.
        private const val MAX_NODE_CHARS = 2000

        // How many message-sized blocks one bubble can hold: the body, a quoted
        // reply, a sender's name, a subject line. More than this is a list.
        private const val MAX_PARTS = 4

        // How many nodes one answer may look at. A screen can hold thousands,
        // and a walk that follows all of them makes the pill arrive late — or
        // not at all, once the system gives up on the handler. Held by the suite.
        private const val MAX_NODES = 400

        // Above this share of the screen, a pressed node is a conversation.
        private const val TALL_FRACTION = 0.75f

        // Long enough to read, reach and tap. Eight seconds was gone while the
        // person was still deciding whether the message was the one they meant.
        private const val VISIBLE_FOR_MS = 12000L
    }
}