package com.liesbuster.app

import android.os.Handler
import android.os.Looper
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

// The app's own engine, asked from inside another app's chat.
//
// This is the one thing the service was missing: the ability to answer where the
// question was asked. One request carries the words the person just touched —
// nothing else, no screen, no conversation — and the engine's own answer comes
// back whole: the score, the band, the checks the message carried, the one-line
// summary, and the phrases to strike in gold. That is the plate, in one request.
//
// ── Why this asks the teaser, and not the analyser ───────────────────────────
//
// It used to ask the analyser's own endpoint — the metered one the app uses for a
// real reading — and that is what made the chip die. That endpoint meters: a
// visitor gets three analyses, and every one of them is spent from the same
// allowance as the app's own. The
// chip was metered too, under a key of its own, so it had three messages of its
// own and then went silent for good — and a paying member's chip was metered as
// a stranger, because a service drawing over another app has no session to
// carry. Nothing about that could be repaired by counting differently: the
// allowance belongs to the three free FULL readings, with the expert opinion and
// the history, and the pill in a chat is not one of them.
//
// So the pill asks what the iPhone share sheet asks: share-teaser. It runs the
// same engine, answers the same shape — the score, the band, how many checks the
// message carried, the first of them by name, and the one-line summary — and
// writes nothing down: no record, no allowance spent, no model call. That is
// what keeps the pill a look rather than a reading. The full reading, with the
// expert opinion, still happens in the app when the pill is tapped, and it is
// still the thing three of which a visitor gets and a member never runs out of.
//
// No score is ever invented here: a refusal or a lost connection answers nothing
// at all, and the pill stays as it was.
object VerdictClient {

    private const val ENDPOINT = "https://realistic-verify-truth-pulse.base44.app/functions/share-teaser"
    // The whole conversation, read as one: the long press on the coin. Same
    // engine, same arithmetic, applied to a list instead of a line.
    private const val THREAD_ENDPOINT = "https://realistic-verify-truth-pulse.base44.app/functions/thread-teaser"
    private const val CONNECT_MS = 4000
    private const val READ_MS = 6000

    private val main = Handler(Looper.getMainLooper())

    // Everything the plate draws, and nothing more. The teaser already answers
    // with all of it — the band, the three checks the message carried, the
    // one-line summary and the phrases to light in gold — so the plate costs no
    // second request and no extra allowance.
    data class Verdict(
        val deceit: Int,
        val band: String,
        val triggered: Int,
        val total: Int,
        val checks: List<String>,
        val summary: String,
        val marks: List<String>,
        val limited: Boolean,
        // "high", "moderate" or "none". A message carrying the shapes of fraud is
        // not a score to weigh — it is an alarm, and the plate says so.
        val scamBand: String = "none"
    )

    // The language the engine answers in, taken from the phone itself, so the
    // check names come back in the words the person actually reads.
    fun language(): String {
        val code = Locale.getDefault().language.lowercase(Locale.US)
        return if (code == "it" || code == "es") code else "en"
    }

    fun read(text: String, onDone: (Verdict?) -> Unit) {
        val work = Thread {
            val answer = try {
                ask(text)
            } catch (e: Throwable) {
                null
            }
            main.post { onDone(answer) }
        }
        work.isDaemon = true
        work.start()
    }

    // Null is "no answer": a connection that failed, a body that could not be
    // read, a reply with no reading in it. It is never a zero — a message that
    // genuinely carries no markers is a real 0, and the pill says so.
    private fun ask(text: String): Verdict? {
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
                .toString()
            conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val raw = stream?.bufferedReader()?.use { it.readText() } ?: ""
            // The teaser carries a per-connection ceiling so a script cannot run
            // it without end. Reaching it is a limit, never a score.
            if (code == 429) return Verdict(0, "", 0, 0, emptyList(), "", emptyList(), true)
            if (code !in 200..299) return null
            val teaser = JSONObject(raw).optJSONObject("teaser") ?: return null
            val scam = teaser.optJSONObject("scam")
            return Verdict(
                teaser.optInt("deceit", 0),
                teaser.optString("band", ""),
                teaser.optInt("triggered", 0),
                teaser.optInt("total", 25),
                stringsOf(teaser, "checks"),
                teaser.optString("summary", ""),
                stringsOf(teaser, "marks"),
                false,
                scam?.optString("band", "none") ?: "none"
            )
        } finally {
            try {
                conn.disconnect()
            } catch (e: Throwable) {
                // A connection that has already gone needs nothing.
            }
        }
    }

    // The checks the engine named, in its own words: the lines that turn a number
    // into a reason. A scam is named by its shapes — the payment, the deadline,
    // the threat — because those are what the reader can act on.
    private fun stringsOf(teaser: JSONObject, field: String): List<String> {
        val list = teaser.optJSONArray(field) ?: return emptyList()
        val out = ArrayList<String>(list.length())
        for (index in 0 until list.length()) {
            val value = list.optString(index)
            if (value.isNotBlank()) out.add(value)
        }
        return out
    }

    // ── The whole conversation ────────────────────────────────────────────────

    // What a thread says as one: how many messages were in it, how many carried
    // markers, the average the engine gave them, which behaviour kept coming
    // back, and whether any of it reads like a scam.
    data class ThreadRead(
        val messages: Int,
        val marked: Int,
        val deceit: Int,
        val band: String,
        val scams: Int,
        val checks: List<String>,
        val summary: String
    )

    // The messages are sent in the order they sit on the screen. Nothing else is
    // sent — no app name, no account, no screen — and nothing is written down on
    // the way back.
    fun readThread(messages: List<String>, onDone: (ThreadRead?) -> Unit) {
        val work = Thread {
            val answer = try {
                askThread(messages)
            } catch (e: Throwable) {
                null
            }
            main.post { onDone(answer) }
        }
        work.isDaemon = true
        work.start()
    }

    private fun askThread(messages: List<String>): ThreadRead? {
        val conn = URL(THREAD_ENDPOINT).openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "POST"
            conn.connectTimeout = CONNECT_MS
            conn.readTimeout = READ_MS
            conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json")
            val list = JSONArray()
            for (message in messages) list.put(message)
            val body = JSONObject()
                .put("messages", list)
                .put("lang", language())
                .toString()
            conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val raw = stream?.bufferedReader()?.use { it.readText() } ?: ""
            if (code !in 200..299) return null
            val thread = JSONObject(raw).optJSONObject("thread") ?: return null
            return ThreadRead(
                thread.optInt("messages", 0),
                thread.optInt("marked", 0),
                thread.optInt("deceit", 0),
                thread.optString("band", ""),
                thread.optInt("scams", 0),
                stringsOf(thread, "checks"),
                thread.optString("summary", "")
            )
        } finally {
            try {
                conn.disconnect()
            } catch (e: Throwable) {
                // A connection that has already gone needs nothing.
            }
        }
    }
}