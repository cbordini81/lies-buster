package com.liesbuster.app

import android.os.Handler
import android.os.Looper
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

// The app's own engine, asked from inside another app's chat.
//
// This is the one thing the service was missing: the ability to answer where the
// question was asked. One request carries the words the person just touched —
// nothing else, no screen, no conversation — and the engine's own answer comes
// back: the score, how many of the markers it took, and the strongest one by
// name. No score is ever invented here: a refusal, a spent allowance or a lost
// connection all answer nothing at all, and the pill stays as it was.
object VerdictClient {

    private const val ENDPOINT = "https://realistic-verify-truth-pulse.base44.app/functions/deceptionAnalyze"
    private const val CONNECT_MS = 4000
    private const val READ_MS = 6000

    private val main = Handler(Looper.getMainLooper())

    data class Verdict(
        val deceit: Int,
        val triggered: Int,
        val total: Int,
        val marker: String,
        val limited: Boolean
    )

    // The language the engine answers in, taken from the phone itself, so the
    // marker names come back in the words the person actually reads.
    fun language(): String {
        val code = Locale.getDefault().language.lowercase(Locale.US)
        return if (code == "it" || code == "es") code else "en"
    }

    fun read(text: String, deviceKey: String, onDone: (Verdict?) -> Unit) {
        val work = Thread {
            val answer = try {
                ask(text, deviceKey)
            } catch (e: Throwable) {
                null
            }
            main.post { onDone(answer) }
        }
        work.isDaemon = true
        work.start()
    }

    private fun ask(text: String, deviceKey: String): Verdict {
        val conn = URL(ENDPOINT).openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "POST"
            conn.connectTimeout = CONNECT_MS
            conn.readTimeout = READ_MS
            conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json")
            val body = JSONObject()
                .put("text", text)
                .put("lang", language())
                .put("device_key", deviceKey)
                .toString()
            conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val raw = stream?.bufferedReader()?.use { it.readText() } ?: ""
            // A spent free allowance is a limit, never a score.
            if (code == 429) return Verdict(0, 0, 0, "", true)
            if (code !in 200..299) return Verdict(0, 0, 0, "", false)
            val json = JSONObject(raw)
            return Verdict(
                json.optDouble("deceit_score", 0.0).toInt(),
                json.optInt("triggeredCount", 0),
                json.optInt("total", 25),
                topMarker(json),
                false
            )
        } finally {
            try {
                conn.disconnect()
            } catch (e: Throwable) {
                // A connection that has already gone needs nothing.
            }
        }
    }

    // The strongest marker by its own count, in the engine's words: the line that
    // turns a number into a reason.
    private fun topMarker(json: JSONObject): String {
        val list = json.optJSONArray("parameters") ?: return ""
        var best = ""
        var bestCount = -1
        for (index in 0 until list.length()) {
            val p = list.optJSONObject(index) ?: continue
            if (!p.optBoolean("triggered")) continue
            val count = p.optInt("count", 1)
            if (count <= bestCount) continue
            val name = p.optString("name")
            if (name.isEmpty()) continue
            bestCount = count
            best = "#" + p.optInt("number") + " " + name
        }
        return best
    }
}