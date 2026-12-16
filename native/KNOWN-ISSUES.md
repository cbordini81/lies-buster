# Known issues — the owner's numbered list

Numbered, permanent. A number is never reused. Each entry says what the person
sees, what actually causes it, and exactly what to change when it is fixed.

---

## N1 — iPhone asks "would like to paste from …" every time the app opens

**Status: OPEN — deferred on purpose. The owner does not want another build for
this right now. Do not fix it until they say so.**

**What the person sees.** On the iPhone, opening Lies Buster (or coming back to
it) puts up the system dialog:

> "Lies Buster" would like to paste from "Claudia's MacBook Pro (2)"
> Do you want to allow this? — Don't Allow Paste / Allow Paste

The "from" name is whatever last put text on the clipboard. When the text was
copied on the Mac, Universal Clipboard hands it to the phone and the name is the
Mac. It is iOS's own permission dialog, not one the app draws.

**Why it happens.** `native/ios/App.swift` calls `offerClipboard()` from the
`didBecomeActiveNotification` observer and again from `webView(_:didFinish:)`.
That function reads `UIPasteboard.general` to offer the "Use what you copied"
strip on the analyser. iOS shows its paste prompt whenever an app reads the
board without the person having just tapped something. The read is guarded
(only when `changeCount` moved, only for 20+ characters) but a guard cannot
avoid the prompt — touching the board is what raises it.

**Nothing is sent anywhere and "Don't Allow Paste" is safe**: the offer simply
does not appear; the share sheet and the in-app **Paste** button still work.

**The fix, when it is approved** (all of it, in one build):

1. `native/ios/App.swift` — remove the two `offerClipboard()` call sites: inside
   the `didBecomeActiveNotification` observer and inside
   `webView(_:didFinish:)`. Then remove `offerClipboard()` and `deliverClipboard`
   if nothing else calls them, and the `lastClipboardChange` field.
2. Keep the keyboard extension's own copy untouched: `Keyboard/KeyboardViewController.swift`
   has a separate `offerClipboard()` that runs only while the keyboard is up with
   Full Access granted. It is expected and is not what raises this prompt.
3. Keep `window.__lbClipboard` in `src/lib/shareHandoff.js` and the
   `ClipboardOffer` component: Android still uses both, and the iPhone keeps
   receiving them if the shell ever hands one over.
4. Update the checks that assert the launch read, or the pre-flight will fail the
   build on correct code:
   - `native/ios/tests/audit-all.mjs` — the block starting
     `check(/UIPasteboard\.general/.test(appSwift), 'the iPhone shell reads what was copied in another app')`
     through `'the copy is picked up when the app comes to the front'`.
   - `native/ios/tests/entry-routes.test.mjs` — section
     `'3. Copy, then open the app'`, the `has(app, 'didBecomeActiveNotification'…)`
     and `has(app, 'board.hasStrings'…)` assertions.
   - Leave `share-flow.test.mjs` and `ios-deep-check.mjs` alone: they assert the
     **keyboard's** offer, which stays.
5. Android needs no change. `MainActivity.kt` keeps its own clipboard offer and
   has no such prompt, because Android does not have one.

**Why it is safe to drop on iPhone.** The iPhone already has a real share sheet
(the share extension), which is the sanctioned route in. The clipboard offer
exists because Android cannot put an app inside WhatsApp's long-press menu; iOS
can, so the unprompted read buys little and costs a scary dialog at launch.
