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

---

## N2 — 4.7 opens to a black screen on the iPhone

**Status: FIXED in 5.1 — waiting on a build. The cause is proven below; nothing
else about the app changed.**

**What the person sees.** TestFlight installs 4.7, tapping the icon shows black,
and it stays black. 4.4 (the previous build) opens normally on the same phone.

**Why it happens — proven from the history, not guessed.** Build 4.7 was archived
at `2026-12-15 13:35:14 UTC`. The commit that introduced the scene manifest,
`72aa4b5 "Add scene manifest to support iOS 17 SDK build"`, landed at
`13:27:05 UTC` — **eight minutes before that archive**, and it is the only
launch-path change between the working 4.4 (built `2026-12-14 17:58`) and 4.7.
That commit did two things:

1. It declared `UIApplicationSceneManifest` in the Info.plist, naming the scene
   delegate as the build variable `$(PRODUCT_MODULE_NAME).AppDelegate`.
2. It put the window-building block in `didFinishLaunching` behind
   `if UIApplicationSceneManifest == nil`, so with the manifest present **no
   window is made there any more** — its own comment says "this block never
   runs".

A scene manifest therefore leaves the app with one way to get a window: the
scene delegate. When that delegate class cannot be loaded — and a build variable
written into a plist as literal text is exactly how this project has already
broken itself twice (`CFBundlePackageType`, `NSExtensionPrincipalClass`) — UIKit
creates the scene with **no delegate**, no window is ever made, and the black
`UILaunchScreen` stays on screen forever. Nothing crashes, nothing is logged to
the person, and it looks exactly like "the app does nothing". On a Mac
("Designed for iPad") the same bundle still came up, which is why the build
looked healthy there.

**The fix, in 5.1:**

1. `native/ios/project.yml` and `native/ios/LiesBuster-Info.plist` —
   `UISceneDelegateClassName` is written out in full as `LiesBuster.AppDelegate`
   instead of `$(PRODUCT_MODULE_NAME).AppDelegate`.
2. `native/ios/App.swift` — the window is made in `didFinishLaunching`
   **unconditionally** (`if window == nil`), so the app has a screen whichever
   path UIKit takes. `scene(_:willConnectTo:)` now *adopts* that window
   (`existing.windowScene = windowScene`) instead of making a second one, so the
   site is still loaded exactly once.
3. The two checks that asserted the old build-variable string were updated to
   demand the literal one, so this cannot silently come back:
   `tests/share-failure-modes.test.mjs` and `tests/share-flow.test.mjs`.

**How it was verified.** `node tests/mechanical-check.mjs`: 730 checks, 0
failures. The Info.plist parses and reads back
`UISceneDelegateClassName = LiesBuster.AppDelegate`.

**What is still needed.** A fresh archive to TestFlight. The scene life cycle is
kept, so the April 2027 SDK requirement is still met; only the fragile way it was
declared has changed.
