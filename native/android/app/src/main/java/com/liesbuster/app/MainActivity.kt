package com.liesbuster.app

import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Bundle
import android.print.PrintManager
import android.provider.Settings
import android.util.Log
import android.view.Gravity
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat
import org.json.JSONObject

// The Android shell: a full-screen WebView showing the live app, with the
// bridge script injected before the page's own scripts run.
//
// The address carries ?native=1 on purpose: that is the app telling itself, for
// certain and before any user-agent guessing, that this is the store build, so
// no web checkout can ever be reached from inside the app.
//
// This file must stay inside app/src/main/java: Gradle only compiles sources
// from the module's source set, and an activity the build never compiled makes
// the app crash the moment it is launched.
class MainActivity : AppCompatActivity() {

    // Null until the page view exists, and null again once the app is closing.
    // A phone whose Android System WebView is missing, disabled or mid-update
    // throws when one is built, and that throw used to leave this lateinit empty
    // while the rest of the app went on using it.
    private var webView: WebView? = null
    // Null when the store could not be prepared at all. The app still opens and
    // the plans screen says the store is unavailable, instead of the app dying.
    private var store: StoreBridge? = null
    private val bridgeScript: String by lazy {
        // A bundle built without the asset still has to open: the site runs and
        // the store buttons report the store as unavailable, instead of the app
        // dying on its first page load.
        try {
            assets.open("bridge.js").bufferedReader().use { it.readText() }
        } catch (e: Exception) {
            Log.e(TAG, "bridge.js is missing from the build", e)
            ""
        }
    }

    // Text handed over by the phone's share sheet, waiting to be placed in the
    // page's message box. Held in memory only: it is never written to disk.
    private var pendingShare: String? = null
    private var shareAttempts = 0

    // What the clipboard held when the app last came to the front, waiting to be
    // offered in the page. Offered, never filled in: the analyser shows it as a
    // button and the person chooses.
    private var pendingClipboard: String? = null
    private var clipboardAttempts = 0
    private var lastClipboardOffered: String? = null
    // When the board last changed, as the system stamps it. Compared before the
    // clip itself is read, so a message already offered is never read again.
    private var lastClipboardTimestamp = 0L

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Preparing the store touches Play Billing, which is missing or broken
        // on some devices and on Play's own review machines. That must never be
        // the reason the app cannot open, so it is built behind a guard.
        store = try {
            StoreBridge(this, this)
        } catch (e: Throwable) {
            Log.e(TAG, "The store could not be prepared", e)
            null
        }

        // Building the view can fail on its own: a phone whose Android System
        // WebView is missing, disabled or half-updated throws right here. Every
        // other fault in this shell answers instead of dying; this one did not,
        // and an unguarded throw in onCreate is the app closing the instant the
        // icon is tapped — the report a store tester files as "crashes on launch".
        val view = try {
            WebView(this)
        } catch (e: Throwable) {
            Log.e(TAG, "The web view could not be built", e)
            showShellUnavailable()
            return
        }
        webView = view
        view.settings.javaScriptEnabled = true
        view.settings.domStorageEnabled = true
        view.settings.databaseEnabled = true
        view.addJavascriptInterface(Bridge(), "LiesBusterNative")
        view.webViewClient = object : WebViewClient() {
            // Injected as the page starts, before its scripts run.
            override fun onPageStarted(view: WebView, url: String?, favicon: Bitmap?) {
                if (bridgeScript.isNotEmpty()) view.evaluateJavascript(bridgeScript, null)
            }

            // The page has run its scripts: a share that arrived with the launch
            // is handed over now.
            override fun onPageFinished(view: WebView, url: String?) {
                if (pendingShare != null) {
                    shareAttempts = 0
                    deliverShare()
                }
                if (pendingClipboard != null) {
                    clipboardAttempts = 0
                    deliverClipboard()
                }
            }
        }
        // Android 16 draws the app edge to edge, so the page would run under the
        // clock and the home bar. Letting the view honour those insets keeps the
        // header and the tab bar inside the visible screen.
        view.fitsSystemWindows = true

        setContentView(view)

        view.loadUrl(LIVE_URL)

        // Back walks the page's own history instead of closing the app.
        // Android 16 hands the gesture to the system for an app that targets 36,
        // and the old onBackPressed override is then never called at all — the
        // back gesture closed the app from every screen.
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val page = webView
                if (page != null && page.canGoBack()) {
                    page.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        // Opened straight from the share sheet.
        handleShareIntent(intent)

        // Puts the app in the top row of the phone's share sheet, beside the
        // people the person shares with most — so a shared message is one tap
        // away instead of a scroll through every app on the phone.
        publishShareShortcut()
    }

    // The share sheet's top row (Android calls it Direct Share) is filled from
    // the shortcuts an app publishes, not from anything in the manifest. Without
    // this the app was only ever in the long alphabetical list underneath it.
    //
    // The intent is a plain launch: when the person taps the shortcut from the
    // share sheet, Android attaches the shared message to it and it arrives as
    // ACTION_SEND, which is read by handleShareIntent above. Tapping the same
    // shortcut from the launcher's long-press menu simply opens the app.
    //
    // Nothing here may take the app down: a launcher that refuses shortcuts must
    // cost the top row, not the launch.
    private fun publishShareShortcut() {
        try {
            val launch = Intent(this, MainActivity::class.java)
            val shortcut = ShortcutInfoCompat.Builder(this, SHARE_SHORTCUT_ID)
                .setShortLabel(getString(R.string.app_name))
                .setIcon(IconCompat.createWithResource(this, R.drawable.ic_launcher))
                .setIntent(launch)
                // Long-lived is what makes the system keep offering it; the
                // conversation category is what puts it in the Direct Share row.
                .setLongLived(true)
                .setCategories(setOf("android.shortcut.conversation"))
                .build()
            ShortcutManagerCompat.pushDynamicShortcut(this, shortcut)
        } catch (e: Throwable) {
            Log.e(TAG, "The share shortcut could not be published", e)
        }
    }

    // Shared into while the app was already open: the same page is kept, so the
    // message goes into the box that is already on screen.
    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleShareIntent(intent)
    }

    // Every time the app comes to the front, look at what was copied while it was
    // away. This is the way round the one thing Android will not allow: no app
    // can put itself inside WhatsApp's or Instagram's own long-press menu. "Copy"
    // is already in that menu, so a message can leave those apps with it and the
    // analyser offers it as one tap.
    override fun onResume() {
        super.onResume()
        offerClipboard()
    }

    // Reads the clipboard and stages it for the page. Reading is allowed here
    // because the app is in front and focused — Android 10 and later refuse it to
    // an app in the background, which is why nothing is watched while away.
    //
    // A copied word, a code or an address is not a message, so short clips are
    // left alone, and the same clip is never offered twice in one run.
    private fun offerClipboard() {
        try {
            val manager = getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager ?: return
            // Asked without reading. hasPrimaryClip and the description cost
            // nothing, while reading the clip itself makes Android 12 and later
            // raise "Lies Buster pasted from WhatsApp" — on every single return
            // to the app, for a copy the person had already used. The stamp says
            // whether anything has been copied since the last look, so coming
            // back with the same message on the board says nothing at all.
            if (!manager.hasPrimaryClip()) return
            val stamp = manager.primaryClipDescription?.timestamp ?: 0L
            if (stamp != 0L && stamp == lastClipboardTimestamp) return
            val clip = manager.primaryClip ?: return
            if (clip.itemCount == 0) return
            lastClipboardTimestamp = stamp
            val text = clip.getItemAt(0).coerceToText(this)?.toString()?.trim().orEmpty()
            if (text.length < 20 || text == lastClipboardOffered) return
            lastClipboardOffered = text
            pendingClipboard = text
            clipboardAttempts = 0
            deliverClipboard()
        } catch (e: Throwable) {
            Log.e(TAG, "The clipboard could not be read", e)
        }
    }

    // Hands the copied message to the page as an offer. The page answers true
    // once it has taken it; until then this asks again, so a slow first paint
    // cannot swallow it. It never fills the box: that is the person's tap.
    private fun deliverClipboard() {
        val text = pendingClipboard ?: return
        val page = webView ?: return
        if (clipboardAttempts++ > 60) {
            pendingClipboard = null
            return
        }
        val clipScript = """
            (function(){
              try { if (window.__lbClipboard) { return !!window.__lbClipboard(${JSONObject.quote(text)}); } } catch(e) {}
              return false;
            })()
        """.trimIndent()
        try {
            page.evaluateJavascript(clipScript) { result ->
                if (result == "true") {
                    pendingClipboard = null
                } else {
                    page.postDelayed({ deliverClipboard() }, 500)
                }
            }
        } catch (e: Throwable) {
            // The page went away mid-offer: the offer is dropped, never raised.
            Log.e(TAG, "The copied message could not be offered", e)
            pendingClipboard = null
        }
    }

    // Whether the one-tap chip is switched on. Reading the system's own list is
    // the only honest answer: it names every accessibility service the person has
    // enabled, this app's included, and nothing else can know it.
    private fun chipEnabled(): Boolean {
        return try {
            val list = Settings.Secure.getString(
                contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ).orEmpty()
            val wanted = "$packageName/${SelectionService::class.java.name}"
            list.split(':').any { it.equals(wanted, ignoreCase = true) }
        } catch (e: Throwable) {
            Log.e(TAG, "The accessibility list could not be read", e)
            false
        }
    }

    // The phone's own accessibility switch, opened where it lives, so turning the
    // chip on is one tap instead of a hunt through the settings app.
    //
    // The Settings app's own key for "this one service, please". Carried on every
    // intent below: on a phone that honours it, Accessibility opens already
    // scrolled to Lies Buster and lit up, instead of a page of other services
    // with nothing saying which one to tap — which is exactly what the person
    // was left looking at.
    private fun highlighted(intent: Intent, name: String): Intent {
        if (name.isEmpty()) return intent
        intent.putExtra(":settings:fragment_args_key", name)
        intent.putExtra(":settings:show_fragment_args", Bundle().apply {
            putString(":settings:fragment_args_key", name)
        })
        return intent
    }

    private fun openChipSettings() {
        // Straight to the switch itself, not to a list of every service on the
        // phone: one tap, and "Lies Buster chip" is in front of the person with
        // its own toggle. A list is where a feature goes to be abandoned. Older
        // Android has no such page, and falls back to the list.
        val name = try {
            android.content.ComponentName(this, SelectionService::class.java).flattenToString()
        } catch (e: Throwable) {
            ""
        }
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            try {
                // The page's own action, spelled out: it is the value the
                // platform constant carries, and naming it here keeps the shell
                // building against every SDK level the app supports.
                // Both spellings of the extra travel together: the platform
                // reads android.intent.extra.COMPONENT_NAME, and a few vendor
                // settings apps read the provider's own key instead. Carrying
                // both costs nothing and reaches either.
                startActivity(
                    highlighted(
                        Intent("android.settings.ACCESSIBILITY_DETAILS_SETTINGS")
                            .putExtra(Intent.EXTRA_COMPONENT_NAME, name)
                            .putExtra("android.provider.extra.COMPONENT_NAME", name),
                        name
                    )
                )
                return
            } catch (e: Throwable) {
                Log.e(TAG, "The chip's own settings page could not be opened", e)
            }
        }
        try {
            // The list, with Lies Buster jumped to and highlighted, so the one
            // row that matters is the one the eye lands on.
            startActivity(highlighted(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS), name))
        } catch (e: Throwable) {
            Log.e(TAG, "The accessibility settings could not be opened", e)
            try {
                startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            } catch (inner: Throwable) {
                Log.e(TAG, "The accessibility settings could not be opened at all", inner)
            }
        }
    }

    // Reads the text the phone handed over. Four doors lead here:
    //   ACTION_SEND          — "Share" in any app's menu.
    //   ACTION_SEND_MULTIPLE — a post with several pictures; the caption is in
    //                          the same extra, so it is read the same way.
    //   PROCESS_TEXT         — the text-selection menu: select a message anywhere
    //                          and Lies Buster is one of the options. Android
    //                          only offers it to apps that declare the intent
    //                          filter in the manifest.
    //   ACTION_ANALYSE_SELECTION — the chip the accessibility service draws over
    //                          a selection inside WhatsApp, Messenger, Messages,
    //                          Gmail or the other apps its config names.
    // A photo or video share is accepted by the manifest because that is the
    // only way Instagram, WhatsApp and Telegram send a captioned post: the
    // picture is the item and the words are in EXTRA_TEXT. The words are what
    // is read; the picture is ignored.
    private fun handleShareIntent(intent: Intent?) {
        if (intent == null) return
        val text = when (intent.action) {
            Intent.ACTION_SEND, Intent.ACTION_SEND_MULTIPLE ->
                // Asked as text, not as a String. A browser, Mail and any app
                // that shares styled words hand them over as Spanned text, and
                // getStringExtra answers null for those — the share then opened
                // on an empty box with nothing said about it.
                intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString()
                    // A few apps put the words in the clip instead of the extra.
                    ?: intent.clipData?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.text?.toString()
            Intent.ACTION_PROCESS_TEXT -> intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
            // ACTION_ANALYSE_SELECTION — the chip the accessibility service draws
            // over a selection inside WhatsApp, Messenger, Messages or Gmail.
            ACTION_ANALYSE_SELECTION -> intent.getStringExtra(EXTRA_SELECTION_TEXT)
            else -> null
        }
        if (text.isNullOrBlank()) {
            // A picture or a file with no words beside it. The entry is offered
            // for those because a captioned photo post arrives that way, so say
            // why nothing happened rather than opening on an empty box.
            if (intent.hasExtra(Intent.EXTRA_STREAM)) {
                Toast.makeText(this, R.string.no_text_to_read, Toast.LENGTH_SHORT).show()
            }
            return
        }
        pendingShare = text
        shareAttempts = 0
        deliverShare()
    }

    // Hands the text to the page, which puts it in the message box and stops
    // there — nothing is analysed until the person taps Analyze. The page says
    // true once it has taken it; until then this asks again, so a share is never
    // lost to a slow first paint.
    private fun deliverShare() {
        val text = pendingShare ?: return
        val page = webView ?: return
        // The same budget as the iOS shell: 100 tries, 400 ms apart, about 40
        // seconds. It used to be 25 tries — ten seconds — which was the iOS
        // budget before a cold start on mobile data proved too slow for it. The
        // page is fetched from the live site on launch, so ten seconds is easily
        // outrun by a phone on a weak connection, and the share was then dropped
        // in silence with the message box empty and nothing said. Both shells
        // now give a share the same generous window.
        if (shareAttempts++ > 100) {
            pendingShare = null
            // Forty seconds of asking and the page never took it. Saying so is
            // the difference between a share that failed and a share that
            // vanished: until this line the message was dropped in silence and
            // the box simply stayed empty, which reads as the app losing it.
            Toast.makeText(this, R.string.share_not_delivered, Toast.LENGTH_LONG).show()
            return
        }
        val quoted = JSONObject.quote(text)
        // Two ways in, tried in order.
        //
        // 1. The page's own handoff (window.__lbSharedText). It exists in a build
        //    that carries the share code, and it also moves the screen to the
        //    analyser.
        // 2. Filling the message box directly. The published site does not carry
        //    the handoff yet, so relying on it alone dropped every share: the
        //    page never answered true and the text was thrown away after ten
        //    seconds. A React textarea ignores a plain value assignment, so the
        //    native setter is used and an input event dispatched — that is what
        //    makes React take the text as if it had been typed.
        val script = """
            (function(){
              try { if (window.__lbSharedText) { return !!window.__lbSharedText($quoted); } } catch(e) {}
              try {
                var el = document.getElementById('message-text') || document.querySelector('textarea');
                if (!el) {
                  if (location.pathname.indexOf('/analyze') === -1 && !window.__lbShareNav) {
                    window.__lbShareNav = true;
                    // The query string comes along: it carries ?native=1, which is
                    // how the shell declares itself before any user-agent guessing.
                    // A bare '/analyze' reloaded the page without it.
                    location.assign('/analyze' + location.search);
                  }
                  return false;
                }
                var proto = (window.HTMLTextAreaElement && el instanceof window.HTMLTextAreaElement)
                  ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
                var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                setter.call(el, $quoted);
                el.dispatchEvent(new Event('input', { bubbles: true }));
                return true;
              } catch(e) { return false; }
            })()
        """.trimIndent()
        try {
            page.evaluateJavascript(script) { result ->
                if (result == "true") {
                    pendingShare = null
                } else {
                    page.postDelayed({ deliverShare() }, 400)
                }
            }
        } catch (e: Throwable) {
            // The page went away mid-handover: the share is dropped, never raised.
            Log.e(TAG, "The shared message could not be handed over", e)
            pendingShare = null
        }
    }

    // One call from the page: answer it with the store, in place.
    //
    // Anything thrown out of a JavascriptInterface method is thrown on the
    // bridge thread with nobody to catch it, which takes the whole app down —
    // so every call the page can make is answered, never raised.
    inner class Bridge {
        // Whether the one-tap chip is switched on. A service can be installed and
        // still switched off, and until it is on nothing appears over a selection
        // in WhatsApp, Messenger, Instagram, Telegram, Facebook, Messages or
        // Gmail — so the app asks the phone instead of guessing.
        @JavascriptInterface
        fun chip(): Boolean = chipEnabled()

        // The phone's own switch, opened where it lives.
        @JavascriptInterface
        fun chipSettings() = runOnUiThread { openChipSettings() }

        // What the chip has actually done on this phone: whether the switch is on,
        // whether the service is running, how many taps it has heard, how many
        // messages it has read, the last words it read, and the last fault. Read
        // from the phone itself, never assumed.
        @JavascriptInterface
        fun chipReport(): String = SelectionService.report(this@MainActivity)

        // A read, run now, on the screen in front of the person: the windows the
        // service can see, and the message under the coin at this moment. This is
        // the test the app offers, and the proof it shows.
        @JavascriptInterface
        fun chipTest(): String =
            SelectionService.live?.selfTest() ?: SelectionService.report(this@MainActivity)

        // 17-1: the handset's own name, so the free analyses follow the phone
        // rather than the install. Android keeps this value for the app's
        // signing key across uninstall and reinstall, which is the nearest thing
        // it has to the iOS Keychain. Without it the three free analyses were
        // earned again on every reinstall.
        @JavascriptInterface
        fun deviceId(): String {
            return try {
                Settings.Secure.getString(contentResolver, Settings.Secure.ANDROID_ID).orEmpty()
            } catch (e: Throwable) {
                Log.e(TAG, "The device name could not be read", e)
                ""
            }
        }

        // Printing from inside the app. The page's four print modules hand their
        // finished document here, because a web view refuses window.open — which
        // is what made them tell the person to allow popups in an app that has
        // no such setting.
        @JavascriptInterface
        fun printHtml(html: String) {
            if (html.isBlank()) return
            runOnUiThread { printPage(html) }
        }

        @JavascriptInterface
        fun post(message: String) {
            var id = 0
            try {
                val request = JSONObject(message)
                id = request.optInt("id")
                val method = request.optString("method")
                val argsArray = request.optJSONArray("args")
                val args = mutableListOf<String>()
                if (argsArray != null) {
                    for (index in 0 until argsArray.length()) args.add(argsArray.optString(index))
                }

                val active = store
                if (active == null) {
                    reply(id, false, "{\"message\":\"The store is not available on this device\"}")
                    return
                }
                active.handle(method, args) { ok, payload -> reply(id, ok, payload) }
            } catch (e: Throwable) {
                Log.e(TAG, "A page call could not be read", e)
                reply(id, false, "{\"message\":\"The store could not read that request\"}")
            }
        }
    }

    // Held while the phone's print job runs: the adapter prints a live web view,
    // so the view has to outlive the call that started the job.
    private var printView: WebView? = null

    // The phone's own print service: a printer on the network, or Save as PDF.
    // The document is laid out in a web view of its own first, because the print
    // adapter prints a loaded page, not a string of HTML.
    private fun printPage(html: String) {
        try {
            val page = WebView(this)
            page.settings.javaScriptEnabled = false
            page.webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    if (view == null) return
                    val manager = getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return
                    try {
                        manager.print("Lies Buster", view.createPrintDocumentAdapter("Lies Buster"), null)
                    } catch (e: Throwable) {
                        Log.e(TAG, "The reading could not be printed", e)
                    }
                }
            }
            printView = page
            page.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null)
        } catch (e: Throwable) {
            Log.e(TAG, "The print view could not be built", e)
        }
    }

    // Answers the page on the thread that owns the WebView. A reply is dropped
    // rather than raised if the view is already gone.
    private fun reply(id: Int, ok: Boolean, payload: String) {
        runOnUiThread {
            try {
                val page = webView ?: return@runOnUiThread
                val script = "window.__lbStoreReply($id, $ok, ${JSONObject.quote(payload)})"
                page.evaluateJavascript(script, null)
            } catch (e: Throwable) {
                Log.e(TAG, "A store reply could not be delivered", e)
            }
        }
    }

    // The phone cannot build a web view at all: the app says so in words instead
    // of closing on the first tap. This is the one launch fault a store tester
    // reports as "crashes on launch" and no crash report ever explains.
    private fun showShellUnavailable() {
        val message = TextView(this).apply {
            text = getString(R.string.webview_missing)
            setTextColor(Color.parseColor("#fcd34d"))
            setBackgroundColor(Color.parseColor("#0B0B0F"))
            textSize = 16f
            gravity = Gravity.CENTER
            setPadding(64, 64, 64, 64)
        }
        setContentView(message)
    }

    // Nothing may be handed to a page that no longer exists.
    override fun onDestroy() {
        pendingShare = null
        pendingClipboard = null
        webView = null
        super.onDestroy()
    }

    companion object {
        private const val TAG = "LiesBuster"

        // The action the accessibility chip starts the app with, and the extra it
        // carries the selected message in. Public, so SelectionService names them
        // once instead of keeping a second copy that could drift from this one.
        const val ACTION_ANALYSE_SELECTION = "com.liesbuster.app.ACTION_ANALYSE_SELECTION"
        const val EXTRA_SELECTION_TEXT = "selection_text"

        // The one id the share shortcut is published under, so re-publishing it
        // on every launch updates that entry instead of adding another.
        private const val SHARE_SHORTCUT_ID = "share-to-lies-buster"

        // The public address of the app. Change it here if the domain changes.
        // The analyser, not the front door: someone who installed this from Play
        // has already been sold, so the app opens on the tool itself. The
        // landing page is still reachable from inside the app. iOS opens on the
        // same screen, so the two store builds are one product.
        private const val LIVE_URL = "https://liesbuster.com/analyze?native=1"
    }
}