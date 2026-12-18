package com.liesbuster.app

import android.content.Context
import java.security.MessageDigest
import java.util.Locale
import java.util.UUID

// What the app keeps about a message it has read.
//
// A seal has to be redrawn when the person scrolls back, and the words must not
// be kept to do it. So only two things are stored: the message's own hash, and
// the score the engine gave it. The hash is one-way and truncated, and the store
// is capped, so a phone that reads a thousand messages still holds two hundred
// numbers and nothing else.
object SealStore {

    private const val PREFS = "liesbuster_seals"
    private const val KEY_DEVICE = "device_key"
    private const val PREFIX = "seal:"
    private const val MAX_SEALS = 200

    // A one-way fingerprint of the message, never the message.
    fun hash(text: String): String {
        return try {
            val digest = MessageDigest.getInstance("SHA-256")
            val bytes = digest.digest(text.toByteArray(Charsets.UTF_8))
            val out = StringBuilder()
            for (index in 0 until 16) {
                val value = bytes[index].toInt() and 0xff
                out.append(value.toString(16).padStart(2, '0'))
            }
            out.toString()
        } catch (e: Throwable) {
            ""
        }
    }

    // The phone's own key for the free allowance: made once, kept, and shaped so
    // the engine's own meter accepts it.
    fun deviceKey(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val saved = prefs.getString(KEY_DEVICE, "") ?: ""
        if (saved.length >= 8) return saved
        val fresh = UUID.randomUUID().toString().replace("-", "").lowercase(Locale.US).take(32)
        prefs.edit().putString(KEY_DEVICE, fresh).apply()
        return fresh
    }

    fun remember(context: Context, text: String, score: Int) {
        val key = hash(text)
        if (key.isEmpty()) return
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val editor = prefs.edit()
        val seals = prefs.all.keys.filter { it.startsWith(PREFIX) }
        if (seals.size >= MAX_SEALS) {
            for (name in seals.take(seals.size - MAX_SEALS + 1)) editor.remove(name)
        }
        editor.putInt(PREFIX + key, score)
        editor.apply()
    }

    // The score this message was given, or -1 when it has never been read.
    fun scoreOf(context: Context, text: String): Int {
        val key = hash(text)
        if (key.isEmpty()) return -1
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt(PREFIX + key, -1)
    }
}