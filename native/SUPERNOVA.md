# SUPERNOVA — the verdict inside the chat

**One line:** a lie detector that answers *inside WhatsApp*, over the message itself,
in about half a second — and leaves a gold seal on every message you have already read,
which reappears when you scroll back.

Not a pill that opens the app. The app's real engine answers where the lie was told.

---

## The experience, beat by beat

1. **The touch.** A finger lands on any message, in any app. Nothing is taken from the
   chat: no selection, no menu, no copy. The bubble is traced with a gold hairline that
   draws itself around its true bounds in 220 ms, and a soft gold wash fills it once —
   the message appears to inhale.

2. **The plate.** A dark glass plate rises from beneath the bubble on a gold hairline.
   On its left: the message in quotation. On its right: **the seal** — a gold ring that
   begins filling the instant the plate appears.

3. **The verdict.** The ring fills while the app's own engine answers (measured: 554 ms
   warm, 1366 ms cold). It then snaps to the number: the real deceit score, 0–100, with
   `9 of 90 markers` beneath it. The number counts up to itself in 260 ms, so the eye
   catches it arriving.

4. **The proof.** The plate then names the two strongest markers *in the app's own
   words*, exactly as the engine returns them:

   > #26 Overuse of sincerity qualifiers · "honestly"
   > #74 Credibility attack on the questioner · "you're imagining things"

   This is the difference between a score and a reading. The person sees *why*.

5. **The seal stays.** When the plate fades, a 22 dp gold seal — the number, struck in
   the brand's own metal — stays pinned beside that bubble. Scroll away and back and it
   returns, because the service re-reads the screen on each scroll stop and matches the
   message it already knows. Your chats become annotated with what you have already
   learned: a map of the lies you caught.

6. **The hand-off.** Tap the seal and the app opens with the full 25-parameter reading.
   Ignore it and the plate fades in 12 seconds.

---

## Why it is possible — measured, not assumed

| What | Measured | Where |
|---|---|---|
| Engine answer, cold | **1366 ms** | live call to `deceptionAnalyze`, this session |
| Engine answer, warm | **554 ms** | second live call |
| Response shape | `deceit_score`, `truth_score`, `triggeredCount`, `total`, `confidence`, `parameters[]` with `number`, `name`, `matches`, `detail` | live response |
| Real markers returned | `#2 "I" in the first 6 words`, `#3 Past-tense verb`, `#26 sincerity qualifiers`, `#74 credibility attack` | live response |
| Guest metering | 3 free, then `429 guest_limit` | `deceptionAnalyze` source |
| Overlay + screen-tree reading | already shipped | verified inside the built APK (classes3.dex, packaged manifest) |

The service already knows how to find the message under a point, its bounds, and the app
it came from. It needs exactly one new power: **one HTTP call, and the nerve to show the
answer where it was asked for.**

---

## The rules that keep it honest

- **Only what you touch.** No screen is read until a finger lands on it. No background
  watching, ever.
- **Never a composer, a password, or a whole conversation.** The existing guards stand.
- **Metered like everything else.** A member's reading is unmetered; a guest's third and
  final free read is their last in the chat too. The plate says so in one line instead of
  showing a score it did not earn.
- **Nothing kept of the message on the phone.** Only `hash(text) → score` for the seals,
  capped at the last 200, so a seal can be redrawn without keeping the words.
- **No new permission.** The same single switch in Accessibility.

---

## Build plan (ready to execute)

**Kotlin, `native/android/.../selection/`**

1. `VerdictClient.kt` — one `HttpURLConnection` POST to
   `https://realistic-verify-truth-pulse.base44.app/functions/deceptionAnalyze`, 2.5 s
   timeout, JSON in and out, returns `deceit`, `truth`, `triggered`, `of`, `top[]`.
   Runs on a worker thread; answers on the main handler.
2. `SealStore.kt` — `SharedPreferences`: `sha256(text) → {score, at}`, bounded to 200.
3. `VerdictPlate.kt` — the plate view: quotation, ring, count-up, marker lines.
   One view, reused, like the pill it replaces.
4. `SealLayer.kt` — the pinned seals: on each scroll stop (debounced 400 ms), re-walk the
   visible tree, match known hashes, place a seal per match. Removed on screen change.
5. `SelectionService.kt` — wire: touch → caught → plate + ring → `VerdictClient` →
   plate verdict → seal. Keep the journal (`taps`, `reads`, `pills`, `last_error`) and
   add `verdicts`, `median_ms`.

**Proof harness, `native/ios/tests/`**

6. `selection-chip.test.mjs` — extended: the plate must never show a score before the
   engine answers; a `429` must show the allowance line, never a number; a seal may only
   be drawn for a hash the person actually read; the request body is bounded to
   `MAX_NODE_CHARS`; no message text is written to the store.
7. `audit-all.mjs` — the new files pinned, so none of the above can drift.

**Ship**

8. CI builds the APK; the artifact is opened and searched, as last time, to prove the new
   classes are inside it before anything is claimed.

---

## What could go wrong, and the answer

| Risk | Answer |
|---|---|
| No network in a tunnel | The ring stops, the plate says "no connection" and the tap still opens the app. |
| The ROM refuses the outside-touch listener | The coin is untouched by this: it is our own window, and the plate works from it identically. |
| The engine is slow on a bad line | The plate shows the quotation immediately and the ring keeps filling; it never looks frozen. |
| A chat redraws and the seal lands on the wrong row | Seals are placed only where the message text matches exactly, and are dropped on any mismatch. |
| Feels like spying | Nothing is read without a touch; the seal exists only for a message the person chose to read. |
