package com.liesbuster.app

import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.os.Bundle
import android.util.Log
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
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

    private lateinit var webView: WebView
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
    // The fingerprint of the last copied message already placed in the box.
    // Without it the clipboard was read on every single resume — returning from
    // the Play sheet, from any dialog — and the same old text was handed to the
    // page again and again, which dragged the screen back to the analyser from
    // wherever the person actually was.
    private var lastClipHash: Int? = null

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

        webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.databaseEnabled = true
        webView.addJavascriptInterface(Bridge(), "LiesBusterNative")
        webView.webViewClient = object : WebViewClient() {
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
            }
        }
        // Android 16 draws the app edge to edge, so the page would run under the
        // clock and the home bar. Letting the view honour those insets keeps the
        // header and the tab bar inside the visible screen.
        webView.fitsSystemWindows = true

        webView.loadUrl(LIVE_URL)

        setContentView(webView)

        // Opened straight from the share sheet.
        handleShareIntent(intent)
    }

    // Shared into while the app was already open: the same page is kept, so the
    // message goes into the box that is already on screen.
    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleShareIntent(intent)
    }

    // Reads the text the phone handed over. Two doors lead here:
    //   ACTION_SEND      — "Share" in any app's menu.
    //   PROCESS_TEXT     — the text-selection menu: select a message anywhere and
    //                      Lies Buster is one of the options, which is the entry
    //                      the owner asked for. Android only offers it to apps
    //                      that declare the intent filter in the manifest.
    // Anything that is not plain text is left alone: the app reads messages, not
    // pictures or files.
    private fun handleShareIntent(intent: Intent?) {
        if (intent == null) return
        val text = when (intent.action) {
            Intent.ACTION_SEND -> intent.getStringExtra(Intent.EXTRA_TEXT)
            Intent.ACTION_PROCESS_TEXT -> intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
            else -> null
        }
        if (text.isNullOrBlank()) return
        pendingShare = text
        shareAttempts = 0
        deliverShare()
    }

    // Hands the text to the page, which puts it in the message box and stops
    // there — nothing is analysed until the person taps Analyze. The page says
    // true once it has taken it; until then this asks again, so a share is never
    // lost to a slow first paint.
    // A message copied in another app is put in the box the moment Lies Buster
    // comes to the front — the same rule the iOS shell follows.
    //
    // This exists for the two apps that block text selection in their own
    // screens: Instagram and Facebook offer neither a text share nor a selection
    // menu for a direct message, so Copy is the only door left open to them.
    // Everywhere else the share sheet and the selection menu already reach the
    // message, and this is simply the third way in.
    override fun onResume() {
        super.onResume()
        // The clipboard can only be read by an app that is actually in front,
        // which is true a moment after this call rather than during it.
        webView.postDelayed({ pickUpCopiedText() }, 400)
    }

    private fun pickUpCopiedText() {
        // A share that has just arrived owns the box: filling it from the
        // clipboard a moment later would replace the very message that was
        // shared with whatever else happened to be copied.
        if (pendingShare != null) return
        val text = try {
            val manager = getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
            val clip = manager?.primaryClip
            if (clip == null || clip.itemCount == 0) null
            else clip.getItemAt(0).coerceToText(this)?.toString()
        } catch (e: Throwable) {
            null
        }
        // A password, a code or a single word is not a message: only prose long
        // enough to read is taken. The same test the iOS shell applies.
        if (text == null || text.length < 20 || !text.contains(" ")) return
        // Nothing copied since the last look: left alone, so an ordinary return
        // to the app changes nothing on screen.
        val hash = text.hashCode()
        if (hash == lastClipHash) return
        lastClipHash = hash
        pendingShare = text
        shareAttempts = 0
        deliverShare()
    }

    private fun deliverShare() {
        val text = pendingShare ?: return
        // The same budget as the iOS shell: 100 tries, 400 ms apart, about 40
        // seconds. It used to be 25 tries — ten seconds — which was the iOS
        // budget before a cold start on mobile data proved too slow for it. The
        // page is fetched from the live site on launch, so ten seconds is easily
        // outrun by a phone on a weak connection, and the share was then dropped
        // in silence with the message box empty and nothing said. Both shells
        // now give a share the same generous window.
        if (shareAttempts++ > 100) {
            pendingShare = null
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
                    location.assign('/analyze');
                  }
                  return false;
                }
                var proto = (window.HTMLTextAreaElement && el instanceof window.HTMLTextAreaElement)
                  ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
                var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                setter.call(el, $quoted);
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.focus();
                return true;
              } catch(e) { return false; }
            })()
        """.trimIndent()
        webView.evaluateJavascript(script) { result ->
            if (result == "true") {
                pendingShare = null
            } else {
                webView.postDelayed({ deliverShare() }, 400)
            }
        }
    }

    // One call from the page: answer it with the store, in place.
    //
    // Anything thrown out of a JavascriptInterface method is thrown on the
    // bridge thread with nobody to catch it, which takes the whole app down —
    // so every call the page can make is answered, never raised.
    inner class Bridge {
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

    // Answers the page on the thread that owns the WebView. A reply is dropped
    // rather than raised if the view is already gone.
    private fun reply(id: Int, ok: Boolean, payload: String) {
        runOnUiThread {
            try {
                val script = "window.__lbStoreReply($id, $ok, ${JSONObject.quote(payload)})"
                webView.evaluateJavascript(script, null)
            } catch (e: Throwable) {
                Log.e(TAG, "A store reply could not be delivered", e)
            }
        }
    }

    @Deprecated("The back gesture should walk the web history, not close the app.")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    companion object {
        private const val TAG = "LiesBuster"

        // The public address of the app. Change it here if the domain changes.
        private const val LIVE_URL = "https://liesbuster.com/?native=1"
    }
}