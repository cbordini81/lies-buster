package com.liesbuster.app

import android.accessibilityservice.AccessibilityService
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Rect
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.text.SpannableString
import android.text.Spanned
import android.text.TextUtils
import android.text.style.ForegroundColorSpan
import android.text.style.StyleSpan
import android.util.Log
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.WindowManager
import android.view.animation.DecelerateInterpolator
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.abs
import org.json.JSONArray
import org.json.JSONObject

// The gold pill that appears over a message the person has just touched inside
// another app: WhatsApp, Messenger, Instagram, Telegram, LinkedIn, Snapchat, the
// phone's own Messages, Gmail, Outlook — every app, because no app is named.
//
// Android gives no app a way to add a row to another app's own long-press menu.
// The one thing that can be drawn on top of another app is an accessibility
// overlay, and the one thing that can read what is under the finger there is an
// accessibility service. So this is that service, and it does exactly three
// things:
//
//   1. it hears the touch itself, anywhere on the screen, and reads the WHOLE
//      message under that point — never the screen around it, never a
//      conversation, never anything while the person is not touching the app;
//   2. it lights that message gold for a moment, so the person can see exactly
//      which words were caught before trusting them to anything;
//   3. it draws one pill — the app's own mark beside "Bust it · WhatsApp" and the
//      first words of the message — which opens Lies Buster with those words in
//      its box.
//
// It asks the app's own engine for the reading: one request, carrying only the
// words the person just touched, and the answer is written onto the pill — the
// score, how many markers it took, and the strongest one by name. It never
// writes the clipboard. A message that cannot be read — no connection, a spent
// free allowance, an engine that says no — leaves the pill exactly as it was, so
// the tap still opens the app with the words in the box and nothing is invented.
//
// Nothing here runs until the person turns it on themselves, in
// Settings → Accessibility → Lies Buster chip. Android will not let an app do
// this quietly, and it should not.
//
// ── Why the tap is heard by a window, and not by an event ────────────────────
//
// The service used to wait to be TOLD that something was pressed. On Android that
// call only ever comes for a view that says it can be clicked. A plain line of
// message text in WhatsApp, Instagram, TikTok, LinkedIn, Discord or a dating app
// is not clickable, so a tap on it sends NOTHING — no event, no callback, no
// error — and no amount of care inside a handler can answer a call that was never
// made. That is why the pill appeared in some apps and stayed silent in the rest,
// and why it could not be repaired from inside the handler however it was written.
//
// So the service no longer waits to be told. It keeps one almost invisible window
// the size of a crumb in the corner of the screen, with FLAG_WATCH_OUTSIDE_TOUCH:
// Android then reports every touch that lands anywhere ELSE on the display, with
// its coordinates, and the touch still reaches the app underneath, untouched. One
// tap on a message in any app is therefore heard — with no event from that app, no
// selection, no menu, and nothing taken away from it.
//
// The point is then followed down the screen's own tree of boxes to the word under
// it, and the block that word sits in is the message. Every app on Android is such
// a tree, which is the one thing they all have in common.
//
// The decision this class makes — is this a message worth offering, and which
// one? — is held against the shipped source by tests/selection-chip.test.mjs,
// which parses this file and executes the same rules. Nothing here may drift
// from it.
class SelectionService : AccessibilityService() {

    private val main = Handler(Looper.getMainLooper())

    // What was caught: the words, where they sit on the screen, and the app they
    // came from. The rect is what gets lit gold, so the pill can never be about a
    // message the person did not touch.
    private data class Caught(val text: String, val bounds: Rect?, val pkg: String?)

    // One block of words found inside a bubble, with the box it sits in.
    //
    // The box is kept for two reasons, and both were reported as the coin not
    // selecting properly: a bubble that quotes the message it answers holds two
    // sentences, and only the box says which one the finger is on; and the gold
    // light is drawn over this box, so it can only ever cover the words that were
    // actually offered.
    private data class Block(val text: String, val visible: Boolean, val bounds: Rect?)

    // The message the pill currently carries, and the last words it was shown for,
    // so dragging a selection handle does not re-offer the same range twice.
    private var pending: Caught? = null
    private var lastOffered: String? = null

    // How many nodes this one answer has looked at, so a tap in a heavy screen
    // is answered as fast as a tap in a light one.
    private var visited = 0

    // One pill, reused. Kept after it is removed from the window so the next
    // selection does not rebuild it.
    private var chip: LinearLayout? = null
    private var chipAction: TextView? = null
    private var chipLabel: TextView? = null
    private val hideChipLater = Runnable { hideChip() }

    // The gold light over the caught message itself. It is the proof of what was
    // read: the words on the screen are outlined, in the brand's own gold, for as
    // long as the pill is up.
    private var glow: View? = null
    private val fadeGlow = Runnable { detachGlow() }

    // ── The tap listener ──────────────────────────────────────────────────────
    //
    // A crumb of a window in the corner of the screen. It is never touched itself;
    // its whole job is to make Android say where every other touch landed. See the
    // note above: this is the only way to hear a tap that the app underneath never
    // reports.
    private var listener: View? = null
    private var tapCaught: Caught? = null
    private val settleTap = Runnable { showPendingTap() }

    // The coin that floats over every other app: the visible handle for the whole
    // feature, and the way in for a screen whose touches a ROM refuses to report
    // through the listener. See the coin section below.
    private var coin: View? = null
    private var coinParams: WindowManager.LayoutParams? = null
    private var coinDownX = 0f
    private var coinDownY = 0f
    private var coinStartX = 0
    private var coinStartY = 0
    private var coinMoved = false
    private var lastPreviewAt = 0L
    // A long press on the coin asks for the whole conversation instead of the
    // bubble: held long enough to be deliberate, and never while the coin moves.
    private val threadHold = Runnable { beginThreadRead() }
    private var coinHeld = false
    private var threadNodes = 0
    // How far a finger may travel before the touch is a drag and not a tap.
    private val coinSlop: Float by lazy { ViewConfiguration.get(this).scaledTouchSlop.toFloat() }

    // The app the message under the coin came from, so the pill can name it.
    private var lastPackage: String? = null

    // The message the reading currently in flight belongs to, so an answer that
    // arrives after the person has moved on is dropped instead of landing on a
    // different message's pill.
    private var verdictFor: String? = null

    private val windowManager: WindowManager?
        get() = getSystemService(WINDOW_SERVICE) as? WindowManager

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        val from = event.packageName?.toString()
        // The coin belongs to every app but this one. It is what reads a message
        // in WhatsApp, Instagram or a dating app; inside Lies Buster it would sit
        // on top of the message box the person is typing in, so it steps aside
        // and comes back the moment another app is in front. This is asked
        // before the own-app return below, because that return is exactly the
        // case the coin has to be taken down for.
        if (event.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            if (from == packageName) {
                // Nothing of another app stays over this one: the coin steps
                // aside and the seals go with it.
                clearSeals()
                if (isOurScreen(event)) hideCoin()
            } else {
                showCoin()
            }
        }
        // The service is offered in every app now, so the one place a selection
        // is never a message is excluded here: Lies Buster itself, where
        // selecting words is how a message is written, edited and corrected.
        if (from == packageName) return
        when (event.eventType) {
            // Every tap, every long press and every selection change is asked,
            // because which of the three an app sends differs by app — and a tap
            // that selects nothing at all still carries the message under the
            // finger. This is the second way in: the listener below hears the
            // touches that raise none of these.
            AccessibilityEvent.TYPE_VIEW_TEXT_SELECTION_CHANGED,
            AccessibilityEvent.TYPE_VIEW_LONG_CLICKED,
            AccessibilityEvent.TYPE_VIEW_CLICKED -> offerSelection(event)
            // The chat moved under the pill: it is no longer beside the message
            // it was drawn for, and a pill left behind by a scroll points at a
            // stranger's words. It goes instead — and a touch that turns out to
            // be a swipe is never offered at all.
            AccessibilityEvent.TYPE_VIEW_SCROLLED -> {
                cancelPendingTap()
                hideChip()
                // The chat has come to rest somewhere else: what is under the
                // finger now may be a message already read, and each of those
                // keeps its number. Asked a moment later, so a scroll still in
                // flight is answered once instead of a dozen times.
                scheduleSeals()
            }
            // A new screen is a new conversation: the same words in a different
            // chat must be offered again rather than held back as a repeat.
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                cancelPendingTap()
                lastOffered = null
                hideChip()
                // Seals belong to the screen they were drawn on.
                clearSeals()
                scheduleSeals()
            }
            else -> Unit
        }
    }

    // Whether the window in front is Lies Buster's own screen, as opposed to one
    // of this service's own overlays reporting a change. Answered generously: an
    // event that cannot say is taken as ours, so the coin is never left floating
    // over the app's own message box.
    private fun isOurScreen(event: AccessibilityEvent): Boolean =
        try {
            event.className?.toString()?.contains("MainActivity") == true
        } catch (e: Throwable) {
            true
        }

    // ── One tap, anywhere ─────────────────────────────────────────────────────

    override fun onServiceConnected() {
        super.onServiceConnected()
        // The app can ask this service for a read while it is running, so the test
        // it offers is the real read and not a description of one.
        live = this
        // Both ways in are ready the instant the service is switched on. No second
        // permission, no second switch, nothing to find.
        showListener()
        showCoin()
    }

    private fun showListener() {
        if (listener?.isAttachedToWindow == true) return
        val manager = windowManager ?: return
        val view = listener ?: View(this).also {
            // A crumb, not a cover: it must never sit over anything the person
            // wants to touch, and it must be visible enough for the system to
            // report the touches that fall outside it.
            it.setBackgroundColor(Color.argb(1, 0, 0, 0))
            it.setOnTouchListener(listenTouch)
            listener = it
        }
        val params = WindowManager.LayoutParams(
            dp(LISTENER_SIZE),
            dp(LISTENER_SIZE),
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        )
        params.gravity = Gravity.TOP or Gravity.START
        params.x = 0
        params.y = 0
        try {
            if (!view.isAttachedToWindow) manager.addView(view, params)
        } catch (e: Throwable) {
            // A window the system refuses must cost the listener, never the
            // service: the coin is still there.
            fault("The tap listener could not be shown", e)
            listener = null
        }
    }

    // Every touch that lands anywhere but on the crumb. Android reports only where
    // the finger went down, which is exactly what is needed: the app underneath
    // still receives the whole gesture, untouched, so nothing about the chat
    // changes because Lies Buster is watching.
    private val listenTouch = View.OnTouchListener { view, event ->
        if (event.actionMasked != MotionEvent.ACTION_OUTSIDE) return@OnTouchListener false
        val loc = IntArray(2)
        try {
            view.getLocationOnScreen(loc)
        } catch (e: Throwable) {
            // A window that cannot say where it is: the raw point still stands.
        }
        // The point in the screen's own coordinates — the same space the
        // accessibility tree reports its boxes in. No window maths, so no status
        // bar and no inset can ever shift it onto the wrong message.
        val x = if (event.rawX != 0f || event.rawY != 0f) event.rawX else event.x + loc[0]
        val y = if (event.rawX != 0f || event.rawY != 0f) event.rawY else event.y + loc[1]
        onTapAt(x.toInt(), y.toInt())
        true
    }

    // A finger went down somewhere. The message is read NOW, while the screen is
    // exactly as the person saw it — before the app underneath reacts to the tap
    // and redraws. It is then offered a moment later, so a touch that turns into a
    // swipe is dropped instead of flashing a pill mid-scroll.
    private fun onTapAt(x: Int, y: Int) {
        // A tap on a seal belongs to the seal: it opens that message, and must not
        // also be read as a tap on the chat beside it.
        if (sealWindows.values.any { it.contains(x, y) }) return
        // So does a tap on the pill. Without this, tapping it to open a reading
        // also read whatever message happened to lie under the pill, and that
        // stranger's message flashed gold as the app came forward.
        if (chipBounds()?.contains(x, y) == true) return
        // And so does a touch on the coin. The coin has its own gesture, and it
        // reads on release, at the place the coin was actually let go. Letting the
        // listener answer that same touch as well meant a coin dragged across a
        // chat still offered the message it had started on — a pill for the wrong
        // message, a third of a second after the right one.
        if (coinBounds()?.contains(x, y) == true) return
        count(KEY_TAPS)
        val caught = caughtAt(x, y)
        if (caught == null) {
            cancelPendingTap()
            return
        }
        tapCaught = caught
        main.removeCallbacks(settleTap)
        main.postDelayed(settleTap, TAP_SETTLE_MS)
    }

    // Where the pill is on the screen right now, measured from the live view
    // rather than from the position it was given, so a pill that grew when its
    // answer arrived is measured at the size it actually is.
    private fun chipBounds(): Rect? {
        val view = chip ?: return null
        if (!view.isAttachedToWindow) return null
        val loc = IntArray(2)
        return try {
            view.getLocationOnScreen(loc)
            Rect(loc[0], loc[1], loc[0] + view.width, loc[1] + view.height)
        } catch (e: Throwable) {
            null
        }
    }

    private fun cancelPendingTap() {
        main.removeCallbacks(settleTap)
        tapCaught = null
    }

    // The touch was a tap, not a swipe: the message it landed on is offered.
    private fun showPendingTap() {
        val caught = tapCaught ?: return
        tapCaught = null
        if (caught.text == lastOffered) return
        lastOffered = caught.text
        pending = caught
        lastPackage = caught.pkg
        flash(caught.bounds)
        showChip(caught.text, caught.bounds, caught.pkg)
    }

    // The one message under a point on the screen.
    //
    // This is the whole point of hearing the touch: no event, no selection, no
    // range. The screen is a tree of boxes; the deepest box holding the point is
    // the word the finger landed on, and the message is the block that word sits
    // in.
    private fun caughtAt(x: Int, y: Int): Caught? {
        val root = rootAt(x, y) ?: return null
        val pkg = try {
            root.packageName?.toString()
        } catch (e: Throwable) {
            null
        }
        if (pkg == packageName) return null
        val node = nodeAt(root, x, y, 0) ?: return null
        val hit = caughtIn(node, 0, x, y) ?: return null
        return Caught(hit.first, hit.second ?: boundsOf(node), pkg)
    }

    // Kept as the coin's own way of asking, so the coin and the tap can never
    // disagree about what is under them.
    private fun messageAt(x: Int, y: Int): String? = caughtAt(x, y)?.text

    // The window the point falls in.
    //
    // The service can see its own overlays, and asking for the active window can
    // answer with one of them — which holds no message and would make every read
    // come back empty. So the windows are asked in turn, and the one whose own
    // box contains the point, and which belongs to another app, is the screen the
    // person is actually looking at. The largest such box wins, so a keyboard or a
    // system bar laid over the chat never answers instead of it.
    private fun rootAt(x: Int, y: Int): AccessibilityNodeInfo? {
        var best: AccessibilityNodeInfo? = null
        var bestArea = 0L
        try {
            val all = windows
            if (all != null) {
                for (window in all) {
                    val candidate = try {
                        window.root
                    } catch (e: Throwable) {
                        null
                    } ?: continue
                    val pkg = try {
                        candidate.packageName?.toString()
                    } catch (e: Throwable) {
                        null
                    }
                    if (pkg == null || pkg == packageName) continue
                    val box = try {
                        Rect().also { window.getBoundsInScreen(it) }
                    } catch (e: Throwable) {
                        null
                    }
                    val area = if (box != null && box.contains(x, y)) {
                        box.width().toLong() * box.height().toLong()
                    } else {
                        0L
                    }
                    if (area > bestArea) {
                        bestArea = area
                        best = candidate
                    }
                }
            }
        } catch (e: Throwable) {
            // Fall through to the active window.
        }
        if (best != null) return best
        val active = rootInActiveWindow ?: return null
        return try {
            if (active.packageName?.toString() == packageName) null else active
        } catch (e: Throwable) {
            active
        }
    }

    // The deepest box holding the point — the word, the emoji, the time, or the
    // bubble itself when the whole message is a single view.
    private fun nodeAt(node: AccessibilityNodeInfo, x: Int, y: Int, depth: Int): AccessibilityNodeInfo? {
        if (depth > MAX_HIT_DEPTH) return null
        val children = childCountOf(node)
        for (index in 0 until children) {
            val child = childAt(node, index) ?: continue
            if (!holds(child, x, y)) continue
            if (!isVisible(child)) continue
            return nodeAt(child, x, y, depth + 1) ?: child
        }
        return null
    }

    private fun holds(node: AccessibilityNodeInfo, x: Int, y: Int): Boolean {
        val bounds = boundsOf(node) ?: return false
        if (bounds.width() <= 0 || bounds.height() <= 0) return false
        return bounds.contains(x, y)
    }

    // ── The gold light over the message itself ────────────────────────────────
    //
    // The pill says what was caught; this shows WHERE. The block the words were
    // read from is outlined in the brand's gold and left glowing while the pill is
    // up, so the person can check the app read the message they meant — not the
    // one above it, not the whole conversation — before trusting it with a tap.
    private fun flash(rect: Rect?) {
        val manager = windowManager ?: return
        if (rect == null || rect.width() <= 0 || rect.height() <= 0) return
        val view = glow ?: View(this).also { glow = it }
        view.background = GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(16).toFloat()
            setColor(Color.parseColor("#2Ef0c96a"))
            setStroke(dp(2), Color.parseColor("#E6f9e7ae"))
        }
        val shift = overlayTop()
        val params = WindowManager.LayoutParams(
            rect.width() + dp(10),
            rect.height() + dp(10),
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        )
        params.gravity = Gravity.TOP or Gravity.START
        params.x = rect.left - dp(5)
        params.y = rect.top - dp(5) - shift
        main.removeCallbacks(fadeGlow)
        try {
            if (!view.isAttachedToWindow) manager.addView(view, params) else manager.updateViewLayout(view, params)
        } catch (e: Throwable) {
            Log.e(TAG, "The caught message could not be lit", e)
            glow = null
            return
        }
        view.alpha = 0f
        view.scaleX = 0.97f
        view.scaleY = 0.97f
        view.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(140)
            .setInterpolator(DecelerateInterpolator()).start()
        main.postDelayed(fadeGlow, GLOW_FOR_MS)
    }

    private fun detachGlow() {
        val manager = windowManager ?: return
        val view = glow ?: return
        view.animate().alpha(0f).setDuration(220).withEndAction {
            try {
                if (view.isAttachedToWindow) manager.removeView(view)
            } catch (e: Throwable) {
                // A window that has already gone needs nothing.
            }
        }.start()
    }

    // Where this service's own overlay windows begin on the display, measured from
    // a window that sits at its own origin. Everything drawn from a box the
    // accessibility tree reports is shifted by it, so a pill and a glow land on the
    // message on every phone and every ROM — including the ones that place an
    // overlay below the status bar and the ones that place it over it.
    private fun overlayTop(): Int {
        val view = listener ?: return 0
        val loc = IntArray(2)
        return try {
            view.getLocationOnScreen(loc)
            loc[1]
        } catch (e: Throwable) {
            0
        }
    }

    // ── The seals ─────────────────────────────────────────────────────────────
    //
    // A message that has been read keeps its number. When the screen comes to
    // rest — a scroll stopping, a chat opening — the boxes the app is already
    // showing are read again, and every block whose fingerprint is already in
    // the store gets its seal back: the score, struck small in the brand's gold,
    // pinned beside the message it belongs to. Scroll away and return, and the
    // chats you have read stay annotated with what you already learned.
    //
    // A seal is drawn only for words that have already been read, and only where
    // the words match exactly — the fingerprint of the text on screen is compared
    // with the store, so a message nobody touched can never be marked, and a
    // bubble that redraws into a different row cannot carry a score that belongs
    // to another. Nothing is offered and nothing is asked for: no pill, no
    // request, no allowance.
    //
    // This is the one place the screen is read with no finger on it, which is why
    // the permission's own description says so. What is kept is a fingerprint and
    // a number — never the words.
    private val seals = HashMap<String, View>()
    // Where each seal sits, and the message it is stamped on. Held in memory only,
    // and only so a tap on a seal can find those words again on the screen —
    // nothing of the message is ever stored.
    private val sealAnchors = HashMap<String, Rect>()
    private val sealWindows = HashMap<String, Rect>()
    private val sealPass = Runnable { drawSeals() }
    private var sealNodes = 0

    private fun scheduleSeals(delay: Long = SEAL_SETTLE_MS) {
        main.removeCallbacks(sealPass)
        main.postDelayed(sealPass, delay)
    }

    private fun clearSeals() {
        main.removeCallbacks(sealPass)
        sealAnchors.clear()
        sealWindows.clear()
        val manager = windowManager
        if (manager == null) {
            seals.clear()
            return
        }
        for (view in seals.values) {
            try {
                if (view.isAttachedToWindow) manager.removeView(view)
            } catch (e: Throwable) {
                // A window that has already gone needs nothing.
            }
        }
        seals.clear()
    }

    // The screen in front, asked as a window rather than as a point: the largest
    // window belonging to another app is the one the person is looking at.
    private fun frontRoot(): AccessibilityNodeInfo? {
        var best: AccessibilityNodeInfo? = null
        var bestArea = 0L
        try {
            val all = windows
            if (all != null) {
                for (window in all) {
                    val candidate = try {
                        window.root
                    } catch (e: Throwable) {
                        null
                    } ?: continue
                    val pkg = try {
                        candidate.packageName?.toString()
                    } catch (e: Throwable) {
                        null
                    }
                    if (pkg == null || pkg == packageName) continue
                    val box = try {
                        Rect().also { window.getBoundsInScreen(it) }
                    } catch (e: Throwable) {
                        null
                    } ?: continue
                    val area = box.width().toLong() * box.height().toLong()
                    if (area > bestArea) {
                        bestArea = area
                        best = candidate
                    }
                }
            }
        } catch (e: Throwable) {
            // Fall through to the active window.
        }
        if (best != null) return best
        val active = rootInActiveWindow ?: return null
        return try {
            if (active.packageName?.toString() == packageName) null else active
        } catch (e: Throwable) {
            active
        }
    }

    private fun drawSeals() {
        clearSeals()
        val root = frontRoot() ?: return
        sealNodes = 0
        try {
            collectSeals(root, 0)
        } catch (e: Throwable) {
            fault("The seals could not be read", e)
        }
    }

    private fun collectSeals(node: AccessibilityNodeInfo, depth: Int) {
        if (depth > MAX_DEPTH || sealNodes++ > SEAL_MAX_NODES || seals.size >= SEAL_MAX_SHOWN) return
        // A field the person can type in is never a message and never sealed.
        if (isSecret(node)) return
        val words = wordsOf(node)
        if (words.length in MIN_CHARS..MAX_NODE_CHARS) {
            val score = SealStore.scoreOf(this, words)
            if (score >= 0) pinSeal(SealStore.hash(words), score, boundsOf(node))
        }
        val children = childCountOf(node)
        for (index in 0 until children) {
            val child = childAt(node, index) ?: continue
            collectSeals(child, depth + 1)
        }
    }

    // One seal, pinned beside the message it belongs to — outside its right edge,
    // or outside its left when that edge is off the screen. It is a stamp and a
    // door at once: a tap on the seal opens that message in the app with its words
    // already in the box, while a tap anywhere else beside it still reaches the
    // chat underneath and the coin still reads it.
    private fun pinSeal(key: String, score: Int, bounds: Rect?) {
        if (bounds == null || bounds.width() <= 0 || bounds.height() <= 0) return
        if (seals.containsKey(key) || seals.size >= SEAL_MAX_SHOWN) return
        val manager = windowManager ?: return
        val disc = dp(SEAL_SIZE)
        val touch = dp(SEAL_TOUCH)
        val inset = (touch - disc) / 2
        val screen = resources.displayMetrics
        // Where the stamp sits: beside the message, right edge first.
        var discX = bounds.right + dp(3)
        if (discX + disc > screen.widthPixels) discX = bounds.left - disc - dp(3)
        if (discX < 0 || discX + disc > screen.widthPixels) return
        val discY = (bounds.top + (bounds.height() - disc) / 2)
            .coerceIn(0, maxOf(0, screen.heightPixels - disc))
        // The window is what the finger has to find; the stamp is what it sees.
        // They are not the same size, because a 22dp disc beside a bubble cannot
        // be hit with a thumb — and a seal nobody can hit is a seal that does
        // nothing at all.
        val x = discX - inset
        val y = discY - inset
        val view = buildSeal(score)
        val params = WindowManager.LayoutParams(
            touch,
            touch,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        )
        params.gravity = Gravity.TOP or Gravity.START
        params.x = x
        params.y = y - overlayTop()
        // The one overlay here that takes a touch: a seal opens the message it is
        // stamped on. Everything else beside it still belongs to the chat.
        view.setOnClickListener { openSeal(key) }
        try {
            manager.addView(view, params)
            seals[key] = view
            sealAnchors[key] = Rect(bounds)
            sealWindows[key] = Rect(x, y, x + touch, y + touch)
        } catch (e: Throwable) {
            fault("A seal could not be shown", e)
        }
    }

    // Tapping a seal opens what it is stamped on. The words are read again from
    // the screen, at the point the seal was drawn beside — never from anything
    // kept — so a chat that has moved on opens nothing rather than the wrong
    // message.
    private fun openSeal(key: String) {
        val anchor = sealAnchors[key] ?: return
        val caught = caughtAt(anchor.centerX(), anchor.centerY()) ?: return
        // The seal must open the message it is stamped on. A chat that scrolled
        // under the stamp since it was drawn leaves somebody else's words at that
        // point, and opening them would put a stranger's message in the box under
        // a number that is not theirs. The fingerprint decides, not the position.
        if (SealStore.hash(caught.text) != key) return
        openAnalyser(caught.text)
    }

    // The number, struck in the brand's own metal: the same gold as the coin and
    // the pill, small enough to sit beside a bubble without covering a word.
    private fun buildSeal(score: Int): View {
        val disc = TextView(this)
        disc.text = score.toString()
        disc.setTextColor(Color.parseColor("#0a0a0a"))
        disc.textSize = 10f
        disc.setTypeface(null, Typeface.BOLD)
        disc.gravity = Gravity.CENTER
        disc.background = GradientDrawable(
            GradientDrawable.Orientation.TL_BR,
            intArrayOf(
                Color.parseColor("#f9e7ae"),
                Color.parseColor("#dcb264"),
                Color.parseColor("#b8832f")
            )
        ).apply {
            shape = GradientDrawable.OVAL
            setStroke(dp(1), Color.parseColor("#0a0a0a"))
        }
        // The stamp is small; the thing the finger must find is not. The disc sits
        // centred inside a window the size of a thumb, so tapping the number is as
        // easy as tapping a button while the chat keeps its quiet annotation.
        val holder = FrameLayout(this)
        holder.addView(
            disc,
            FrameLayout.LayoutParams(dp(SEAL_SIZE), dp(SEAL_SIZE), Gravity.CENTER)
        )
        holder.contentDescription = getString(R.string.selection_seal_tap_label, score)
        holder.isClickable = true
        return holder
    }

    // ── The coin ──────────────────────────────────────────────────────────────
    //
    // The tap listener hears the touches every app reports; the coin is the handle
    // the person can see, the thing that tells them the feature is on, and the way
    // in on a screen whose touches a ROM refuses to report. It floats over the
    // screen, and the message UNDER IT is read the moment the finger is lifted: no
    // event, no selection, no menu. Slide the coin onto the words, lift, and the
    // words are read. The gesture everyone already knows from a magnifying glass:
    // you move the glass over the page, not the page under the glass.
    private fun prefs() = getSharedPreferences(PREF_COIN, Context.MODE_PRIVATE)

    private fun showCoin() {
        if (coin?.isAttachedToWindow == true) return
        val manager = windowManager ?: return
        val view = coin ?: buildCoin().also { coin = it }
        val params = coinParams ?: buildCoinParams().also { coinParams = it }
        try {
            if (!view.isAttachedToWindow) manager.addView(view, params)
        } catch (e: Throwable) {
            // A window the system refuses must cost the coin, never the service.
            fault("The coin could not be shown", e)
            coin = null
        }
    }

    private fun hideCoin() {
        val manager = windowManager ?: return
        val view = coin ?: return
        try {
            if (view.isAttachedToWindow) manager.removeView(view)
        } catch (e: Throwable) {
            Log.e(TAG, "The coin could not be removed", e)
        }
    }

    // Where the coin was left last time, so it is always where the person put it
    // and never somewhere new on every launch.
    private fun buildCoinParams(): WindowManager.LayoutParams {
        val params = WindowManager.LayoutParams(
            dp(COIN_SIZE),
            dp(COIN_SIZE),
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
            PixelFormat.TRANSLUCENT
        )
        params.gravity = Gravity.TOP or Gravity.START
        val screen = resources.displayMetrics
        val maxX = maxOf(0, screen.widthPixels - dp(COIN_SIZE))
        val maxY = maxOf(0, screen.heightPixels - dp(COIN_SIZE))
        val savedX = prefs().getInt(KEY_COIN_X, -1)
        val savedY = prefs().getInt(KEY_COIN_Y, -1)
        params.x = if (savedX >= 0) savedX.coerceIn(0, maxX) else maxOf(0, maxX - dp(8))
        params.y = if (savedY >= 0) savedY.coerceIn(0, maxY) else screen.heightPixels / 3
        return params
    }

    // The coin itself: the app's own mark, struck in the gold of the mask, with a
    // dark rim so it reads as an object laid on the screen rather than a smudge.
    private fun buildCoin(): View {
        val disc = ImageView(this)
        disc.setImageDrawable(packageManager.getApplicationIcon(packageName))
        disc.setPadding(dp(10), dp(10), dp(10), dp(10))
        disc.background = GradientDrawable(
            GradientDrawable.Orientation.TL_BR,
            intArrayOf(
                Color.parseColor("#f9e7ae"),
                Color.parseColor("#dcb264"),
                Color.parseColor("#b8832f")
            )
        ).apply {
            shape = GradientDrawable.OVAL
            setStroke(dp(2), Color.parseColor("#0a0a0a"))
        }
        disc.elevation = dp(10).toFloat()
        disc.alpha = COIN_RESTING_ALPHA
        disc.contentDescription = getString(R.string.selection_coin_label)
        disc.setOnTouchListener(coinTouch)
        return disc
    }

    // One finger, two jobs: moving the coin, and letting go to read. A movement
    // under the system's own touch slop is a tap, so a coin already resting on
    // the message the person wants is read with a single tap.
    private val coinTouch = View.OnTouchListener { view, event ->
        val manager = windowManager
        val params = coinParams
        if (manager == null || params == null) return@OnTouchListener false
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                coinDownX = event.rawX
                coinDownY = event.rawY
                coinStartX = params.x
                coinStartY = params.y
                coinMoved = false
                coinHeld = false
                main.removeCallbacks(threadHold)
                main.postDelayed(threadHold, HOLD_MS)
                view.animate().scaleX(1.1f).scaleY(1.1f).alpha(1f).setDuration(90).start()
                true
            }
            MotionEvent.ACTION_MOVE -> {
                val dx = event.rawX - coinDownX
                val dy = event.rawY - coinDownY
                if (!coinMoved && (abs(dx) > coinSlop || abs(dy) > coinSlop)) {
                    coinMoved = true
                    // A slide is a read of the message under it, never of the
                    // thread: the hold is cancelled the moment the coin moves.
                    main.removeCallbacks(threadHold)
                }
                params.x = coinStartX + dx.toInt()
                params.y = coinStartY + dy.toInt()
                try {
                    manager.updateViewLayout(view, params)
                } catch (e: Throwable) {
                    // A window that has gone cannot be moved.
                }
                // While the glass moves, the message under it is shown, so the
                // person sees what they have caught before they let go.
                if (coinMoved) previewUnderCoin()
                true
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                main.removeCallbacks(threadHold)
                view.animate().scaleX(1f).scaleY(1f).alpha(COIN_RESTING_ALPHA).setDuration(90).start()
                settleCoin()
                if (coinHeld) {
                    // The hold already asked for the whole thread: letting go must
                    // not also read the one bubble under the coin.
                    coinHeld = false
                    true
                } else {
                    captureUnderCoin()
                    true
                }
            }
            else -> false
        }
    }

    // The coin stays where it is put: reading the next message in the same place
    // is then one tap, and a coin that jumped back to an edge would have to be
    // dragged over the words again on every single message.
    private fun settleCoin() {
        val params = coinParams ?: return
        val manager = windowManager ?: return
        val view = coin ?: return
        val screen = resources.displayMetrics
        params.x = params.x.coerceIn(0, maxOf(0, screen.widthPixels - dp(COIN_SIZE)))
        params.y = params.y.coerceIn(0, maxOf(0, screen.heightPixels - dp(COIN_SIZE)))
        try {
            manager.updateViewLayout(view, params)
        } catch (e: Throwable) {
            // The window has gone; the position is still remembered.
        }
        prefs().edit().putInt(KEY_COIN_X, params.x).putInt(KEY_COIN_Y, params.y).apply()
    }

    // The centre of the coin, in the screen's own coordinates — asked of the view
    // rather than worked out from the window's position, so no status bar, inset
    // or ROM can ever shift the read onto a different message.
    // Where the coin is on the screen right now, so the listener can leave a
    // touch that belongs to the coin alone.
    private fun coinBounds(): Rect? {
        val view = coin ?: return null
        if (!view.isAttachedToWindow) return null
        val loc = IntArray(2)
        return try {
            view.getLocationOnScreen(loc)
            Rect(loc[0], loc[1], loc[0] + view.width, loc[1] + view.height)
        } catch (e: Throwable) {
            null
        }
    }

    private fun coinCentre(): Pair<Int, Int>? {
        val view = coin ?: return null
        val loc = IntArray(2)
        return try {
            view.getLocationOnScreen(loc)
            val size = maxOf(view.width, dp(COIN_SIZE))
            (loc[0] + size / 2) to (loc[1] + size / 2)
        } catch (e: Throwable) {
            null
        }
    }

    private fun coinRect(): Rect? {
        val view = coin ?: return null
        val loc = IntArray(2)
        return try {
            view.getLocationOnScreen(loc)
            val size = maxOf(view.width, dp(COIN_SIZE))
            Rect(loc[0], loc[1], loc[0] + size, loc[1] + size)
        } catch (e: Throwable) {
            null
        }
    }

    // The glass moving over the page: what is under it, shown before it is taken.
    private fun previewUnderCoin() {
        // A hold that is already reading the thread must not be turned back into a
        // one-message offer by a finger that drifts across the coin.
        if (coinHeld) return
        val now = System.currentTimeMillis()
        if (now - lastPreviewAt < PREVIEW_EVERY_MS) return
        lastPreviewAt = now
        val centre = coinCentre() ?: return
        val text = messageAt(centre.first, centre.second) ?: return
        if (text == lastOffered) return
        lastOffered = text
        pending = Caught(text, coinRect(), lastPackage)
        // Nothing is asked while the glass is moving. A long slide crosses dozens
        // of messages, and a request per message was what reached the engine's own
        // ceiling and left the pill silent for the rest of the hour. The one
        // request is spent when the finger lets go — and a message read before
        // shows the number it already has, from this phone, with nothing asked.
        showChip(text, coinRect(), lastPackage, ask = false)
        val known = SealStore.scoreOf(this, text)
        if (known >= 0) {
            chipRing?.visibility = View.VISIBLE
            chipRing?.settleNow(known)
        }
    }

    // Let go, and the words under the coin are read.
    private fun captureUnderCoin() {
        val centre = coinCentre() ?: return
        val caught = caughtAt(centre.first, centre.second)
        if (caught == null) {
            // Nothing under it: said plainly, because a silent coin looks broken.
            showHint(coinRect())
            return
        }
        pending = caught
        lastOffered = caught.text
        lastPackage = caught.pkg
        count(KEY_READS)
        note(caught.text)
        flash(caught.bounds)
        showChip(caught.text, caught.bounds ?: coinRect(), caught.pkg)
    }

    // ── The whole conversation ────────────────────────────────────────────────
    //
    // Held, not tapped: the coin reads the chat instead of the bubble. A long
    // press is the one gesture a message bubble does not use, so it can mean the
    // thread without taking anything from the chat — and a pattern is only ever
    // visible across messages, never inside one.
    private fun beginThreadRead() {
        if (coinHeld) return
        coinHeld = true
        coin?.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS)
        readWholeThread()
    }

    private fun readWholeThread() {
        val messages = threadMessages()
        if (messages.size < THREAD_MIN_MESSAGES) {
            showHint(coinRect(), getString(R.string.selection_thread_short))
            return
        }
        val joined = messages.joinToString("\n")
        val pkg = try {
            frontRoot()?.packageName?.toString()
        } catch (e: Throwable) {
            null
        } ?: lastPackage
        pending = Caught(joined, coinRect(), pkg)
        lastPackage = pkg
        count(KEY_THREADS)
        // The plate is up before the answer is, saying what it is doing: a long
        // press that shows nothing for a second looks like a gesture that missed.
        showChip(joined, coinRect(), pkg, ask = false)
        chipAction?.text = getString(R.string.selection_thread_reading)
        chipRing?.visibility = View.GONE
        VerdictClient.readThread(messages) { read ->
            if (pending?.text != joined) return@readThread
            if (read == null) {
                // Nothing came back — a connection that failed, a spent ceiling.
                // That is not a thread too short to read, and saying so would be a
                // lie about the person's own chat.
                chipAction?.text = getString(R.string.selection_thread_failed)
                return@readThread
            }
            chipRing?.visibility = View.VISIBLE
            chipRing?.alarm(read.scams > 0)
            chipRing?.settle(read.deceit)
            chipAction?.text =
                line(getString(R.string.selection_thread_action, read.messages), appLabel(pkg))
            val checks = read.checks.joinToString(" · ")
            chipChecks?.text = checks
            chipChecks?.visibility = if (checks.isBlank()) View.GONE else View.VISIBLE
            chipSummary?.text = read.summary
            chipSummary?.visibility = if (read.summary.isBlank()) View.GONE else View.VISIBLE
        }
    }

    // The message blocks of the screen in front, in the order they are shown. The
    // same guards as a single read apply — a password field, a box the person can
    // type in, an oversized list are never messages — and a block that appears
    // twice on screen (a quoted reply repeating its parent) is taken once.
    private fun threadMessages(): List<String> {
        val root = frontRoot() ?: return emptyList()
        val found = ArrayList<Pair<Int, String>>()
        threadNodes = 0
        try {
            collectThread(root, 0, found)
        } catch (e: Throwable) {
            fault("The thread could not be read", e)
        }
        val seen = HashSet<String>()
        val kept = ArrayList<String>()
        var chars = 0
        for (entry in found.sortedBy { it.first }) {
            val text = entry.second
            if (!seen.add(text)) continue
            if (kept.size >= THREAD_MAX_MESSAGES || chars + text.length > THREAD_MAX_CHARS) break
            kept.add(text)
            chars += text.length + 1
        }
        return kept
    }

    private fun collectThread(
        node: AccessibilityNodeInfo,
        depth: Int,
        out: MutableList<Pair<Int, String>>
    ) {
        if (depth > MAX_DEPTH || threadNodes++ > THREAD_MAX_NODES) return
        if (out.size >= THREAD_MAX_MESSAGES * 4) return
        if (isSecret(node)) return
        val words = wordsOf(node)
        if (words.length in MIN_CHARS..MAX_NODE_CHARS) {
            out.add((boundsOf(node)?.top ?: 0) to words)
        }
        val children = childCountOf(node)
        for (index in 0 until children) {
            val child = childAt(node, index) ?: continue
            collectThread(child, depth + 1, out)
        }
    }

    // Nothing under the coin. Said in the pill, once, in the app's own words.
    private fun showHint(anchor: Rect?, message: String? = null) {
        val manager = windowManager ?: return
        val view = chip ?: buildChip().also { chip = it }
        chipAction?.text = message ?: getString(R.string.selection_coin_hint)
        chipLabel?.text = ""
        chipRing?.visibility = View.GONE
        chipChecks?.visibility = View.GONE
        chipSummary?.visibility = View.GONE
        val params = buildParams(anchor)
        val fresh = !view.isAttachedToWindow
        if (fresh) {
            view.alpha = 0f
            view.scaleX = 0.88f
            view.scaleY = 0.88f
        }
        try {
            if (fresh) manager.addView(view, params) else manager.updateViewLayout(view, params)
        } catch (e: Throwable) {
            Log.e(TAG, "The hint could not be shown", e)
            chip = null
            return
        }
        view.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(150)
            .setInterpolator(DecelerateInterpolator()).start()
        view.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
        main.removeCallbacks(hideChipLater)
        main.postDelayed(hideChipLater, VISIBLE_FOR_MS)
    }

    // ── The pill ──────────────────────────────────────────────────────────────

    // Set when a press was refused for being a whole conversation rather than
    // one message, so the refusal can be explained instead of silent.
    private var refusedAsChat = false

    private fun offerSelection(event: AccessibilityEvent) {
        refusedAsChat = false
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
        val found = listOfNotNull(messageUnderFinger(event), selectionFrom(event))
            .firstOrNull { it.length >= MIN_CHARS }
        if (found == null) {
            // The press landed on a whole conversation rather than on one
            // message. Saying so teaches the gesture in a second; staying silent
            // made the coin look broken in exactly the apps people care about.
            // Any other empty press is left to the touch listener, which answers
            // it with the message under the point.
            if (refusedAsChat) showHint(anchorFor(event), getString(R.string.selection_press_one_hint))
            return
        }
        val text = found
        cancelPendingTap()
        if (text == lastOffered) return
        lastOffered = text
        val anchor = messageBoundsUnderFinger(event) ?: anchorFor(event)
        val pkg = event.packageName?.toString()
        pending = Caught(text, anchor, pkg)
        lastPackage = pkg
        flash(anchor)
        showChip(text, anchor, pkg)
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

    // Where the words that were just offered actually sit, so the gold light can
    // be drawn over the message itself rather than over the word that was pressed.
    private fun messageBoundsUnderFinger(event: AccessibilityEvent): Rect? {
        val node = event.source ?: return null
        try {
            node.refresh()
        } catch (e: Throwable) {
            // A snapshot that will not refresh is still worth reading.
        }
        return caughtIn(node, 0)?.second ?: boundsOf(node)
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
    private fun messageIn(node: AccessibilityNodeInfo, depth: Int, x: Int = -1, y: Int = -1): String? =
        caughtIn(node, depth, x, y)?.first

    // The message, and the box the words were actually read from, in one walk.
    //
    // The box is the block's own, not the container's: the light then sits exactly
    // on the words offered. A block that reports no usable box falls back to the
    // node it was found in, so the light is never drawn on nothing.
    private fun caughtIn(node: AccessibilityNodeInfo, depth: Int, x: Int = -1, y: Int = -1): Pair<String, Rect?>? {
        // The fragment under the finger, and the node it was found in.
        var seed: Block? = null
        var seedNode: AccessibilityNodeInfo? = null
        var pool: List<Block>? = null
        var at: AccessibilityNodeInfo? = node
        var climbed = 0
        while (at != null && climbed <= MAX_CLIMB) {
            val found = bubbleIn(at, depth)
            if (found != null) {
                pool = found
                seed = pickFrom(found, x, y)
                seedNode = at
                break
            }
            at = parentOf(at)
            climbed++
        }
        val anchorSeed = seed ?: return null
        val scopeNode = seedNode ?: node
        // A message is very often several blocks, and the first node that yields
        // anything is usually only ONE of them: the word run before a link, the
        // emoji, the run after it. Taking that node's single block as the whole
        // pool made the join below dead code on the tap path — which is exactly
        // why a message with a link in it still came back as half a sentence.
        // So the pool is widened to the bubble the fragment sits in.
        val wide = widen(anchorSeed, pool ?: return null, scopeNode, depth, x, y)
        val block = pickFrom(wide, x, y)
        return block.text to (usable(block.bounds) ?: boundsOf(scopeNode))
    }

    // The bubble the fragment belongs to: the widest ancestor that still holds
    // one bubble's worth of blocks. It stops the moment an ancestor stops being a
    // bubble — the conversation list is screen-tall and answers null — so the
    // pool can never grow into a chat.
    //
    // Adopting a wider set is safe because the anchor is chosen from it by the
    // finger, never by length alone: whatever the pool holds, the block the
    // person touched is the one read. The one case a finger cannot settle is a
    // pool of stacked messages with no point known at all, so a wider set is
    // taken without a point only when every block in it shares the seed's own
    // line — fragments of one line, never a message and the one above it.
    private fun widen(
        seed: Block,
        pool: List<Block>,
        node: AccessibilityNodeInfo,
        depth: Int,
        x: Int,
        y: Int
    ): List<Block> {
        var best = pool
        val seedBox = usable(seed.bounds) ?: return best
        val gap = (JOIN_GAP_DP * resources.displayMetrics.density).toInt()
        val pointed = x >= 0 && y >= 0
        var up = parentOf(node)
        var steps = 0
        while (up != null && steps < MAX_SCOPE) {
            val wider = bubbleIn(up, depth) ?: break
            if (wider.size < best.size) break
            // On the seed's own line means inside the seed's own band, not merely
            // touching it: a message above that happens to overlap by a pixel is
            // still the message above, and adopting it would hand over somebody
            // else's words.
            val sameLine = wider.all { block ->
                val box = usable(block.bounds) ?: return@all false
                box.top >= seedBox.top - gap && box.bottom <= seedBox.bottom + gap
            }
            if (!sameLine && !pointed) break
            best = wider
            up = parentOf(up)
            steps++
        }
        return best
    }

    private fun usable(box: Rect?): Rect? =
        if (box != null && box.width() > 0 && box.height() > 0) box else null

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
    // The blocks of one bubble, or null when the node is not a bubble.
    private fun bubbleIn(node: AccessibilityNodeInfo, depth: Int): List<Block>? {
        val found = ArrayList<Block>(4)
        visited = 0
        collectMessages(node, depth, found)
        if (found.isEmpty()) return null
        if (isTall(node) && found.size > 1) {
            refusedAsChat = true
            return null
        }
        if (found.size > MAX_PARTS) {
            refusedAsChat = true
            return null
        }
        // What the person can actually see wins. Chats routinely keep a second,
        // invisible copy of a message for search and for screen readers, and it
        // is often the longer of the two — offering it would hand over words
        // that are nowhere on the screen. A hidden copy is passed over whenever
        // a visible one exists, and used only when nothing reports itself.
        val visible = found.filter { it.visible }
        // The bubble's own furniture — the time, "Edited" — is not a message. It
        // is never offered as one, and it is never joined onto the message beside
        // it: a press that lands on it climbs to the bubble instead.
        val pool = (if (visible.isNotEmpty()) visible else found).filter { !isMeta(it.text) }
        return pool.ifEmpty { null }
    }

    // The one message out of a bubble's blocks: the block the finger is on, then
    // the message assembled around it.
    private fun pickFrom(pool: List<Block>, x: Int, y: Int): Block {
        // The block the finger is actually on wins, even when a longer one sits
        // in the same bubble. A reply quotes the message it answers, a group chat
        // carries the sender's name, and a long message carries its own time —
        // taking the longest block in the bubble handed over the quote instead of
        // the sentence under the finger, which is what "it doesn't select the text
        // properly" was. Only when nothing under the finger is long enough does
        // the longest block in the bubble answer, exactly as before.
        val pressed = if (x >= 0 && y >= 0) {
            pool.filter { block ->
                val box = block.bounds
                box != null && box.width() > 0 && box.height() > 0 && box.contains(x, y)
            }.maxByOrNull { it.text.length }
        } else null
        val anchor = pressed ?: pool.maxByOrNull { it.text.length } ?: pool.first()
        // What the finger found is only where the message starts. The message
        // itself is assembled from it, because it is very often not one block.
        return assemble(anchor, pool)
    }

    // The whole message, from the block the finger found.
    //
    // A message is routinely not a single block. WhatsApp splits one at a link,
    // at a mention and at a run of emoji, and each fragment is its own node
    // sitting on the same line; a long message is sometimes cut into stacked
    // nodes as well. Taking the one block under the finger handed over "I'll
    // meet you at" and left the rest of the sentence behind — which is the
    // complaint the pill kept coming back with.
    //
    // So the block under the finger is the anchor, and the message is every
    // block that belongs with it:
    //
    //   - on its own line, left or right of it: a link, an emoji, a name run;
    //   - directly below it, while each begins where the last one ended — but
    //     only while the block so far does not finish a sentence. A quoted
    //     message above a reply ends with a full stop, so the reply under it is
    //     never joined onto it: those are two messages and the person pressed
    //     one.
    //
    // Nothing above the anchor is ever taken. That is where the quoted message
    // and the sender's name sit, and neither was what the finger chose. The
    // joined blocks also give the glow its shape: it covers the message that was
    // read, not the fragment that was touched.
    private fun assemble(anchor: Block, pool: List<Block>): Block {
        val box = usable(anchor.bounds) ?: return anchor
        val gap = (JOIN_GAP_DP * resources.displayMetrics.density).toInt()
        // Everything in the bubble that shares the anchor's column, with the box
        // it sits in, in the order it is read. A fragment beside the anchor does
        // not overlap it — it begins exactly where the anchor ends — so the
        // column is the anchor's own width plus the same hair of slack.
        val boxes = pool.mapNotNull { block -> usable(block.bounds)?.let { block to it } }
        // The anchor's own line, taken with no column filter at all. The column
        // has to be the bubble's text column, and the anchor may be the RIGHT-hand
        // fragment of it: a message cut at a link, pressed on the link, put the
        // column at the link's left edge — and the words of the next line, which
        // begin left of it, were then filtered out as a different message. The
        // line the finger is on is what the whole message is written in.
        val line = boxes.filter { (_, o) -> o.top < box.bottom && o.bottom > box.top }
        if (line.isEmpty()) return anchor
        val column = Rect(line.first().second)
        line.forEach { column.union(it.second) }
        val all = boxes
            .filter { (_, o) -> o.left < column.right + gap && o.right > column.left - gap }
            .sortedWith(compareBy<Pair<Block, Rect>>({ it.second.top }, { it.second.left }))
        val kept = ArrayList<Pair<Block, Rect>>(4)
        // Its own line first: the fragments beside it are the same sentence.
        all.filter { (_, o) -> o.top < box.bottom && o.bottom > box.top }.forEach { kept.add(it) }
        // Then upwards. The finger lands wherever the person put it, and a
        // message cut into fragments by a link or a bold word has words above
        // that press as well as below it — taking only what is under the finger
        // and below it handed over the tail of the message and dropped its
        // beginning. The walk stops at a block that finishes a sentence, which
        // is the message before this one, and at a short one, which is the
        // sender's name on its own line rather than the message's own text.
        var head = kept.minOf { it.second.top }
        while (kept.size < MAX_PARTS) {
            val above = all.firstOrNull { (block, o) ->
                kept.none { k -> k.first === block } &&
                    o.bottom >= head - gap && o.bottom <= head + gap &&
                    !endsSentence(block.text) && block.text.trim().length >= MIN_CHARS &&
                    // A block indented past the anchor is not the message
                    // carrying on: it is the quote a reply is answering, and
                    // reading it would put the other person's words into this
                    // message.
                    o.left <= column.left + gap
            } ?: break
            kept.add(above)
            head = above.second.top
        }
        // Then downwards, while the message carries on.
        var edge = kept.maxOf { it.second.bottom }
        while (kept.size < MAX_PARTS) {
            val tail = kept.maxByOrNull { it.second.top }?.first
            if (tail != null && endsSentence(tail.text)) break
            val next = all.firstOrNull { (block, o) ->
                kept.none { k -> k.first === block } && o.top >= edge - gap && o.top <= edge + gap
            } ?: break
            kept.add(next)
            edge = next.second.bottom
        }
        if (kept.size < 2) return anchor
        val ordered = kept.sortedWith(compareBy<Pair<Block, Rect>>({ it.second.top }, { it.second.left }))
        val words = StringBuilder()
        var prev: Block? = null
        for ((block, o) in ordered) {
            if (words.isNotEmpty()) {
                // A sentence that is still running carries on with a space,
                // whichever line the app put its next fragment on: a link that
                // wrapped was being handed over as a line of its own, so the
                // message read as a list instead of as a sentence. A block that
                // finished its sentence keeps its break.
                words.append(if (prev != null && endsSentence(prev.text)) "\n" else " ")
            }
            words.append(block.text)
            prev = block
        }
        val union = Rect(ordered.first().second)
        ordered.forEach { union.union(it.second) }
        return Block(words.toString(), anchor.visible, union)
    }

    // Whether a block finishes what it was saying. A fragment that ends a
    // sentence ends the message; one that stops mid-sentence is carried on by
    // the block under it.
    private fun endsSentence(text: String): Boolean {
        val last = text.trimEnd().lastOrNull() ?: return false
        return last in ".!?…\"'’”»"
    }

    // The bubble's own furniture: the time, the tick marks, "Edited". A message
    // that does not end in a full stop — "ok see you at 8" — used to have the
    // time under it joined onto it, and the person was handed their own message
    // with a clock stuck to the end of it.
    private val META_TIME = Regex(
        "^\\d{1,2}[:.]\\d{2}(\\s*[ap]\\.?m\\.?)?(\\s*[·•]\\s*(edited|read|delivered|sent|sending))?$",
        RegexOption.IGNORE_CASE
    )
    private val META_STATUS = Regex("^(edited|read|delivered|sent|sending)$", RegexOption.IGNORE_CASE)
    private val META_SEP = Regex("^[·•]+$")

    private fun isMeta(text: String): Boolean {
        val t = text.trim()
        if (t.isEmpty()) return true
        return META_TIME.matches(t) || META_STATUS.matches(t) || META_SEP.matches(t)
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

    private fun collectMessages(node: AccessibilityNodeInfo, depth: Int, out: MutableList<Block>) {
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
        if (own.length in MIN_CHARS..MAX_NODE_CHARS) out.add(Block(own, isVisible(node), boundsOf(node)))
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

    private fun showChip(text: String, anchor: Rect?, pkg: String?, ask: Boolean = true) {
        val manager = windowManager ?: return
        count(KEY_PILLS)
        val view = chip ?: buildChip().also { chip = it }
        // A pill that is offering a message carries no plate: the ring, the checks
        // and the summary belong to an answer, and an answer that has not arrived
        // yet must never be implied.
        chipRing?.visibility = View.GONE
        chipRing?.alarm(false)
        chipChecks?.visibility = View.GONE
        chipSummary?.visibility = View.GONE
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
            fault("The chip could not be shown", e)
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
        // A tick under the finger the moment the pill arrives, so the person
        // knows the message was taken without having to look. Only on arrival:
        // the pill's words change on every step of a slide, and a tick per step
        // would turn the gesture into a rattle.
        if (fresh) view.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
        main.removeCallbacks(hideChipLater)
        main.postDelayed(hideChipLater, VISIBLE_FOR_MS)
        // The reading starts with the pill, not after it: the answer is usually
        // back before the person has finished reading the quotation. A pill shown
        // mid-drag asks nothing — the one request is spent when the finger lets
        // go, not one for every message the coin crosses.
        if (ask) askVerdict(text)
    }

    // The reading itself, asked the moment the message is caught.
    //
    // One request, carrying only the words the person just touched, and the
    // answer written straight onto the pill: the score, how many checks it took,
    // and the first of them by name. Only the message's hash and its score are
    // kept, so a seal can be redrawn later without the words ever being stored.
    //
    // Nothing is spent here. The pill asks the teaser, which writes no record and
    // draws nothing from the three free readings — so a visitor can look at a
    // message in a chat as often as they like, and a member's chip can never run
    // out. The full reading, with the expert opinion, is what the three are for,
    // and it happens in the app when the pill is tapped.
    private fun askVerdict(text: String) {
        verdictFor = text
        VerdictClient.read(text) { v ->
            if (verdictFor != text) return@read
            if (v == null || v.limited) return@read
            val shown = pending?.text
            if (shown != text) return@read
            SealStore.remember(this, text, v.deceit)
            // The seal is pinned the moment the score is known, so the message
            // just read carries its number from now on — including after the
            // pill has gone.
            scheduleSeals(SEAL_AFTER_READ_MS)
            count(KEY_VERDICTS)
            // The plate, filled from the answer already in hand: the ring fills to
            // the score and counts up with it, the band names it, the message keeps
            // its own words with the flagged phrases struck in gold, and the checks
            // and summary sit under them. Every field here came back on the same
            // request that produced the number — nothing extra is asked for.
            chipRing?.visibility = View.VISIBLE
            // A fraud message is not weighed, it is named: the ring runs red and
            // the line says the only thing that matters — don't pay.
            chipRing?.alarm(v.scamBand != "none")
            chipRing?.settle(v.deceit)
            val app = appLabel(pending?.pkg)
            chipAction?.text = when (v.scamBand) {
                "high" -> line(getString(R.string.selection_scam_high), app)
                "moderate" -> line(getString(R.string.selection_scam_moderate), app)
                else -> bandLine(v.band, v.triggered, v.total, app)
            }
            chipLabel?.text = marked(preview(text), v.marks)
            val checks = v.checks.joinToString(" · ")
            chipChecks?.text = checks
            chipChecks?.visibility = if (checks.isBlank()) View.GONE else View.VISIBLE
            chipSummary?.text = v.summary
            chipSummary?.visibility = if (v.summary.isBlank()) View.GONE else View.VISIBLE
        }
    }

    // The band in the person's own words, then how many checks the message
    // carried, then the app it came from.
    private fun bandLine(band: String, triggered: Int, total: Int, app: String): String {
        val name = when (band) {
            "high" -> getString(R.string.selection_band_high)
            "moderate" -> getString(R.string.selection_band_moderate)
            else -> getString(R.string.selection_band_low)
        }
        val base = "$name · $triggered/$total"
        return if (app.isEmpty()) base else "$base · $app"
    }

    // A line, and where it came from.
    private fun line(text: String, app: String): String =
        if (app.isEmpty()) text else "$text · $app"

    // The message as it was written, with the phrases the engine flagged struck in
    // a deeper gold. Nothing is rewritten, reordered or corrected: the words stay
    // exactly as the person's app shows them, so the highlight points at the line
    // it belongs to and can be checked against it at a glance.
    private fun marked(text: String, marks: List<String>): CharSequence {
        if (marks.isEmpty()) return text
        val span = SpannableString(text)
        for (mark in marks) {
            if (mark.isBlank()) continue
            var from = text.indexOf(mark, ignoreCase = true)
            var guard = 0
            while (from >= 0 && guard++ < 8) {
                span.setSpan(
                    ForegroundColorSpan(Color.parseColor("#5a3200")),
                    from, from + mark.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
                )
                span.setSpan(
                    StyleSpan(Typeface.BOLD),
                    from, from + mark.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
                )
                from = text.indexOf(mark, from + mark.length, ignoreCase = true)
            }
        }
        return span
    }

    // The plate, drawn inside the pill: the ring that fills to the score, the band
    // beside it, the checks the message carried, the summary, and the message
    // itself with its flagged phrases struck in gold. Nil until the pill is built.
    private var chipRing: ScoreRing? = null
    private var chipChecks: TextView? = null
    private var chipSummary: TextView? = null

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
            val text = pending?.text ?: return@setOnClickListener
            // Answered before the app opens: a tick, and the words changing, so
            // the tap never feels like it missed.
            row.performHapticFeedback(HapticFeedbackConstants.CONFIRM)
            chipAction?.text = getString(R.string.selection_chip_opening)
            openAnalyser(text)
        }

        val mark = ImageView(this)
        mark.setImageDrawable(packageManager.getApplicationIcon(packageName))
        mark.layoutParams = LinearLayout.LayoutParams(dp(22), dp(22)).apply {
            marginEnd = dp(9)
        }
        row.addView(mark)

        // The ring sits where a score would be stamped: left of the words, the
        // first thing the eye finds. Hidden until there is a number to show.
        val ring = ScoreRing(this)
        ring.layoutParams = LinearLayout.LayoutParams(dp(42), dp(42)).apply {
            marginEnd = dp(10)
        }
        ring.visibility = View.GONE
        row.addView(ring)
        chipRing = ring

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
        label.maxLines = 2
        label.maxWidth = dp(230)
        label.ellipsize = TextUtils.TruncateAt.END
        column.addView(label)
        chipLabel = label

        // The checks the message carried, and the engine's one-line summary.
        // Both appear only with an answer: an offer carries no verdict.
        val checks = TextView(this)
        checks.setTextColor(Color.parseColor("#4a3413"))
        checks.textSize = 11f
        checks.maxLines = 2
        checks.maxWidth = dp(230)
        checks.ellipsize = TextUtils.TruncateAt.END
        checks.visibility = View.GONE
        column.addView(checks)
        chipChecks = checks

        val summary = TextView(this)
        summary.setTextColor(Color.parseColor("#5a3f14"))
        summary.textSize = 11f
        summary.maxLines = 2
        summary.maxWidth = dp(230)
        summary.ellipsize = TextUtils.TruncateAt.END
        summary.visibility = View.GONE
        column.addView(summary)
        chipSummary = summary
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
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        )
        val screen = resources.displayMetrics.heightPixels
        if (anchor != null) {
            // Just under the message, and above it when the message sits low
            // enough that the pill would otherwise fall off the screen. The box
            // comes from the accessibility tree and the window from the display,
            // so it is shifted by the one offset measured above.
            val shift = overlayTop()
            val top = anchor.top - shift
            val bottom = anchor.bottom - shift
            params.gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            params.y = if (bottom + dp(56) < screen) {
                bottom + dp(8)
            } else {
                maxOf(dp(8), top - dp(56))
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
    private fun openAnalyser(text: String) {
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
        // The light over the message belongs to the pill: both go, together.
        main.removeCallbacks(fadeGlow)
        detachGlow()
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

    // ── The journal ───────────────────────────────────────────────────────────
    //
    // Every claim made about this feature until now was made from reading the
    // code, because nothing on the phone ever said what it had actually done —
    // and that is exactly how a handler that was never called looked identical to
    // one that worked. These counters are the phone answering for itself: how
    // many taps were heard, how many messages were read, how many pills were
    // drawn, the last words read, and the last fault if there was one. The app's
    // own card shows them, and the test below runs the read again on demand.
    private fun journal() = getSharedPreferences(PREF_CHIP, Context.MODE_PRIVATE)

    private fun count(key: String) {
        try {
            val prefs = journal()
            prefs.edit()
                .putInt(key, prefs.getInt(key, 0) + 1)
                .putLong(KEY_LAST_AT, System.currentTimeMillis())
                .apply()
        } catch (e: Throwable) {
            // A journal that cannot be written must never cost the feature.
        }
    }

    // What was read, kept as its fingerprint and its length — never the words. The
    // card used to show the last 160 characters, which quietly broke the one
    // promise the feature makes: nothing of the message stays on the phone. A hash
    // says which message it was and the length says how much of it there was;
    // neither can be read back as a sentence.
    private fun note(text: String) {
        try {
            journal().edit()
                .putString(KEY_LAST_TEXT, SealStore.hash(text).take(8) + " · " + text.length + " chars")
                .putLong(KEY_LAST_AT, System.currentTimeMillis())
                .apply()
        } catch (e: Throwable) {
            // As above.
        }
    }

    private fun fault(where: String, e: Throwable) {
        Log.e(TAG, where, e)
        try {
            journal().edit()
                .putString(KEY_LAST_ERROR, where + " — " + (e.message ?: e.javaClass.simpleName))
                .putLong(KEY_LAST_ERROR_AT, System.currentTimeMillis())
                .apply()
        } catch (t: Throwable) {
            // The log line above still stands.
        }
    }

    // A read, run now, on the screen in front — the proof the app shows.
    //
    // It answers the three things nothing else on the phone answers: can the
    // service see other apps' windows at all, what is under the coin at this
    // moment, and what came back when it was read. When it finds nothing it says
    // which of the two it was — no window visible, or a window with no message
    // under the coin — instead of leaving the person to guess.
    fun selfTest(): String {
        val out = JSONObject()
        out.put("service", true)
        out.put("listener", listener?.isAttachedToWindow == true)
        out.put("coin", coin?.isAttachedToWindow == true)
        val seen = JSONArray()
        var seenCount = 0
        try {
            val all = windows
            if (all != null) {
                for (window in all) {
                    val name = try {
                        window.root?.packageName?.toString()
                    } catch (e: Throwable) {
                        null
                    }
                    seen.put(name ?: "?")
                    seenCount++
                }
            }
        } catch (e: Throwable) {
            fault("The window list could not be read", e)
        }
        out.put("windows", seenCount)
        out.put("packages", seen)
        val centre = coinCentre()
        if (centre != null) {
            out.put("point", centre.first.toString() + "," + centre.second)
            val caught = try {
                caughtAt(centre.first, centre.second)
            } catch (e: Throwable) {
                fault("The test read failed", e)
                null
            }
            if (caught != null) {
                out.put("read", caught.text.take(160))
                out.put("readApp", caught.pkg ?: "")
                out.put("readLength", caught.text.length)
            }
        }
        return out.toString()
    }

    // Another service or the system took the screen: the pill goes with it.
    override fun onInterrupt() {
        cancelPendingTap()
        hideChip()
        clearSeals()
    }

    override fun onDestroy() {
        live = null
        val manager = windowManager
        val watch = listener
        if (manager != null && watch != null) {
            try {
                if (watch.isAttachedToWindow) manager.removeView(watch)
            } catch (e: Throwable) {
                // A window that has already gone needs nothing.
            }
        }
        listener = null
        hideCoin()
        hideChip()
        clearSeals()
        chip = null
        chipAction = null
        chipLabel = null
        glow = null
        super.onDestroy()
    }

    companion object {
        private const val TAG = "LiesBuster"

        // The running service, so the app can ask it for a real read instead of
        // describing what a read would do.
        @Volatile
        var live: SelectionService? = null

        // Whether the person has switched the chip on, read from the phone's own
        // list of enabled services — the same list Android's Settings writes.
        fun enabled(context: Context): Boolean {
            val expected = ComponentName(context, SelectionService::class.java)
            return try {
                val list = Settings.Secure.getString(
                    context.contentResolver,
                    Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
                ).orEmpty()
                list.split(':').any {
                    it.equals(expected.flattenToString(), true) ||
                        it.equals(expected.flattenToShortString(), true)
                }
            } catch (e: Throwable) {
                false
            }
        }

        // What this phone says the chip has actually done, as JSON the app shows.
        fun report(context: Context): String {
            val out = JSONObject()
            out.put("installed", true)
            // Which build this phone is actually running. Without it a report
            // from an old copy and one from the newest build read identically —
            // and every fix then looks like "still broken" when it was never
            // installed at all.
            out.put(
                "build",
                try {
                    val info = context.packageManager.getPackageInfo(context.packageName, 0)
                    val at = info?.lastUpdateTime ?: 0L
                    val when_ = java.text.SimpleDateFormat("d MMM HH:mm", java.util.Locale.getDefault())
                        .format(java.util.Date(at))
                    (info?.versionName ?: "") + " · " + when_
                } catch (e: Throwable) {
                    ""
                }
            )
            out.put("enabled", enabled(context))
            out.put("running", live != null)
            val prefs = try {
                context.getSharedPreferences(PREF_CHIP, Context.MODE_PRIVATE)
            } catch (e: Throwable) {
                null
            }
            out.put("taps", prefs?.getInt(KEY_TAPS, 0) ?: 0)
            out.put("reads", prefs?.getInt(KEY_READS, 0) ?: 0)
            out.put("pills", prefs?.getInt(KEY_PILLS, 0) ?: 0)
            out.put("verdicts", prefs?.getInt(KEY_VERDICTS, 0) ?: 0)
            out.put("threads", prefs?.getInt(KEY_THREADS, 0) ?: 0)
            out.put("lastText", prefs?.getString(KEY_LAST_TEXT, "") ?: "")
            out.put("lastAt", prefs?.getLong(KEY_LAST_AT, 0L) ?: 0L)
            out.put("lastError", prefs?.getString(KEY_LAST_ERROR, "") ?: "")
            out.put("lastErrorAt", prefs?.getLong(KEY_LAST_ERROR_AT, 0L) ?: 0L)
            return out.toString()
        }

        // The seals: how long the screen is left to come to rest before it is
        // read again, how soon a seal follows a score, how big it is drawn, and
        // how much of the screen one pass may look at.
        private const val SEAL_SETTLE_MS = 400L
        private const val SEAL_AFTER_READ_MS = 160L
        // What the stamp looks like, and what the finger has to hit. A thumb is
        // not a pointer: 44dp is the smallest thing a person can reliably tap.
        private const val SEAL_SIZE = 22
        private const val SEAL_TOUCH = 44
        private const val SEAL_MAX_NODES = 900
        private const val SEAL_MAX_SHOWN = 24

        // The coin: how big it is drawn, where it was left, and the file that
        // remembers it.
        //
        // It is deliberately small and faint at rest. A disc big enough to be
        // comfortable in the hand is a disc that covers a line of someone's chat
        // while it sits there, and the complaint was exactly that: messy, sitting
        // on the words. At rest it is a quiet mark; the moment a finger is on it
        // it comes up to full weight, so the thing being aimed is never the thing
        // that is dim.
        private const val COIN_SIZE = 46
        private const val COIN_RESTING_ALPHA = 0.72f
        private const val PREF_COIN = "liesbuster_coin"
        private const val KEY_COIN_X = "coin_x"
        private const val KEY_COIN_Y = "coin_y"

        // The journal the app reads: one file, five numbers and the last fault.
        private const val PREF_CHIP = "liesbuster_chip"
        private const val KEY_TAPS = "taps"
        private const val KEY_READS = "reads"
        private const val KEY_PILLS = "pills"
        private const val KEY_VERDICTS = "verdicts"
        private const val KEY_THREADS = "threads"
        private const val KEY_LAST_TEXT = "last_text"
        private const val KEY_LAST_AT = "last_at"
        private const val KEY_LAST_ERROR = "last_error"
        private const val KEY_LAST_ERROR_AT = "last_error_at"

        // The crumb of a window that hears every touch. Small enough never to be
        // in the way, present enough for the system to report the touches that
        // fall outside it.
        private const val LISTENER_SIZE = 4

        // How long a touch is left to prove it was a tap and not a swipe before
        // the message under it is offered. A drag reports a scroll inside this
        // window, and a scroll cancels the offer — so a thumb flicking through a
        // chat never raises a pill.
        private const val TAP_SETTLE_MS = 220L

        // How long the caught message is left glowing after the pill arrives.
        private const val GLOW_FOR_MS = 2400L

        // How far into the tree a point on the screen is followed to find the
        // word under it. A message bubble is shallow; a deep list of frames is
        // not worth following past this.
        private const val MAX_HIT_DEPTH = 24

        // While the coin is being moved, the message under it is refreshed at
        // most this often, so a slide never queues work faster than the screen
        // can answer. Held by the chip suite.
        private const val PREVIEW_EVERY_MS = 160L

        // A word, a code or an address is not a message, but "Ok see you at 8"
        // is one. Twelve characters refuses a code and keeps a short message.
        // Held by the chip suite.
        private const val MIN_CHARS = 12

        // How close the next block down has to begin to be the same message
        // carried on, in dp. Lines of one message touch; the quoted message and
        // the answer under it are separated by the bubble's own padding.
        // Held by the chip suite.
        private const val JOIN_GAP_DP = 2f

        // How much of the message the plate shows before it is cut. Long enough
        // that the flagged phrases are actually on the pill when they are struck.
        private const val PREVIEW_CHARS = 120

        // How far into the tree the words are looked for before giving up.
        private const val MAX_DEPTH = 12

        // How far UP the tree the search climbs from the node the finger landed
        // on. A word, an emoji, a link and the time beside a message are each
        // their own node; the message is the block they sit in, one or two levels
        // up — and in the toolkits that wrap a bubble three or four frames deep,
        // four was not enough to reach it. Held by the chip suite.
        private const val MAX_CLIMB = 6

        // How far past the fragment the pool may widen to reach the bubble it
        // sits in. One or two frames in every toolkit; the list above it stops
        // the walk by answering null. Held by the chip suite.
        private const val MAX_SCOPE = 4

        // The longest a single block may be and still be a message — the same
        // 20,000 the analyser on the website accepts, so a long email reads on
        // the phone exactly as it does on the site. The old 2,000 refused a
        // three-page mail that the website would have read without complaint.
        private const val MAX_NODE_CHARS = 20000

        // How many message-sized blocks one bubble can hold: the body, a quoted
        // reply, a sender's name, a subject line. More than this is a list.
        private const val MAX_PARTS = 4

        // How many nodes one answer may look at. A screen can hold thousands,
        // and a walk that follows all of them makes the pill arrive late — or
        // not at all, once the system gives up on the handler. Held by the suite.
        private const val MAX_NODES = 400

        // Above this share of the screen, a pressed node is a conversation.
        private const val TALL_FRACTION = 0.75f

        // How long the coin is held before it reads the whole conversation, and
        // how much of that conversation is gathered: long enough to be a pattern,
        // short enough to answer on a phone.
        private const val HOLD_MS = 550L
        private const val THREAD_MIN_MESSAGES = 2
        private const val THREAD_MAX_MESSAGES = 40
        private const val THREAD_MAX_CHARS = 8000
        private const val THREAD_MAX_NODES = 900

        // Long enough to read, reach and tap. Eight seconds was gone while the
        // person was still deciding whether the message was the one they meant.
        private const val VISIBLE_FOR_MS = 12000L
    }
}