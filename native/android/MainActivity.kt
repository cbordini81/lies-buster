package com.liesbuster.app

import android.graphics.Bitmap
import android.os.Bundle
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
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var store: StoreBridge
    private val bridgeScript: String by lazy {
        assets.open("bridge.js").bufferedReader().use { it.readText() }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        store = StoreBridge(this, this)

        webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.databaseEnabled = true
        webView.addJavascriptInterface(Bridge(), "LiesBusterNative")
        webView.webViewClient = object : WebViewClient() {
            // Injected as the page starts, before its scripts run.
            override fun onPageStarted(view: WebView, url: String?, favicon: Bitmap?) {
                view.evaluateJavascript(bridgeScript, null)
            }
        }
        // Android 16 draws the app edge to edge, so the page would run under the
        // clock and the home bar. Letting the view honour those insets keeps the
        // header and the tab bar inside the visible screen.
        webView.fitsSystemWindows = true

        webView.loadUrl(LIVE_URL)

        setContentView(webView)
    }

    // One call from the page: answer it with the store, in place.
    inner class Bridge {
        @JavascriptInterface
        fun post(message: String) {
            val request = JSONObject(message)
            val id = request.optInt("id")
            val method = request.optString("method")
            val argsArray = request.optJSONArray("args")
            val args = mutableListOf<String>()
            if (argsArray != null) {
                for (index in 0 until argsArray.length()) args.add(argsArray.optString(index))
            }

            store.handle(method, args) { ok, payload ->
                runOnUiThread {
                    val script = "window.__lbStoreReply($id, $ok, ${JSONObject.quote(payload)})"
                    webView.evaluateJavascript(script, null)
                }
            }
        }
    }

    @Deprecated("The back gesture should walk the web history, not close the app.")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    companion object {
        // The public address of the app. Change it here if the domain changes.
        private const val LIVE_URL = "https://liesbuster.com/?native=1"
    }
}