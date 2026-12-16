# Known issues — the owner's numbered list

Numbered, permanent. A number is never reused. Each entry says what the person
sees, what actually causes it, and exactly what to change when it is fixed.

---

## N1 — iPhone asks "would like to paste from …" every time the app opens

**Status: FIXED — in the next build. Approved by the owner on 2026-12-16, so it
ships with the same archive as N2.**

Steps 1, 4 and 5 of the fix below are done. Steps 2 and 3 stayed exactly as they
were, as they must: the keyboard's own offer, and the page's `__lbClipboard` and
`ClipboardOffer`, which Android still uses.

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

**Status: FIXED in 5.1 — waiting on a build. The owner's own words, saved as the
record of this issue:**

Build 4.7 was archived **2026-12-15 13:35:14 UTC**. The commit that added the
scene manifest landed at **13:27:05 UTC** — eight minutes earlier, and it's the
only launch-path change since 4.4 (which works on your phone). That commit did
two things: it declared the scene delegate as the build variable
`$(PRODUCT_MODULE_NAME).AppDelegate`, and it moved the window creation behind a
condition so it "never runs" when the manifest is present. Result on the phone:
the scene comes up with no delegate, no window is ever made, and the black launch
screen just stays. No crash, no message — which is exactly "completely black,
nothing happens". On the Mac the same bundle still came up, which is why it
looked fine there.

Fixed in 5.1: the delegate class is now written out in full
(`LiesBuster.AppDelegate`), the window is built unconditionally at launch, and
the scene adopts it instead of making a second one. All 730 checks pass, and it
needs a fresh archive to TestFlight — 4.7 can't be repaired on the phone.

**Files touched by the fix, for the next build:** `native/ios/project.yml` and
`native/ios/LiesBuster-Info.plist` (literal delegate class), `native/ios/App.swift`
(window made at launch, scene adopts it), and the two checks that asserted the old
build-variable string, `tests/share-failure-modes.test.mjs` and
`tests/share-flow.test.mjs`.

---

## N3 — The frame built the screen twice, and the hidden copy could steal a share

**Status: FIXED. Found by reading the launch path, not by guessing.**

**Why it happens.** `application(_:configurationForConnecting:)` sets
`configuration.delegateClass = AppDelegate.self`. UIKit does not hand back the
app delegate you already have: naming a class makes it allocate a **second
instance of the same class** to be the scene delegate. That instance's `window`
property is nil, so the check in `scene(_:willConnectTo:)` — "adopt the window
made at launch" — could never be true. It took the other branch and made a second
window with a second `WebViewController`.

**What that cost, every single launch:**

1. The site was downloaded and run **twice**. The first copy was never shown,
   but the app delegate holds it for the life of the app, so it kept running:
   timers, animations, analytics, and its own `track-visit` call — a second
   visitor and a second page view for one launch.
2. Both copies observe `.lbSharedTextReady`. The invisible one is registered
   first, so it can take a shared message, answer the page's handoff, and leave
   the visible page with nothing. A share that "did nothing" had a real cause.
3. The clipboard offer was made twice (two reads of the board on a launch).

**The fix.** One file-scope `lbSharedWindow`. Whoever asks first makes it; the
scene adopts that same window. One window, one web view, one page load — and the
launch-time window is still built unconditionally, so the 4.7 safety net stays.

---

## N4 — A page iOS kills was never brought back: white screen, forever

**Status: FIXED.**

**What the person sees.** The app is open, the phone gets low on memory, the
screen goes blank white and stays that way. The app has not crashed, so tapping
the icon brings back the same white screen.

**Why.** iOS runs a web view's page in its own process and kills it under memory
pressure. `WKWebView` reports that through
`webViewWebContentProcessDidTerminate(_:)`, and the frame did not implement it,
so nothing ever loaded the page again.

**The fix.** That delegate method now reloads. This is the most common cause of
"the app went blank" on a heavy page, and this app is heavy (charts, wheels,
confetti, tarot art).

---

## N5 — No connection had no face at all

**Status: FIXED.**

**What the person sees.** The app opens with no signal, or on a hotel wi-fi that
has not been signed into: a blank web view, no words, no spinner, nothing. It
looks exactly like a broken build.

**Why.** `didFailProvisionalNavigation` tried the fallback host once and then
returned. If the fallback also failed, the screen stayed empty for ever with no
message and no way to try again.

**The fix.** When the second address fails too, the frame draws its own screen:
"Can't reach Lies Buster — check your connection, then try again", with a **Try
again** button. It clears itself the moment a page loads.

---

## N6 — The launch screen was blank, so "loading" and "broken" looked the same

**Status: FIXED.**

**Why it matters.** `UILaunchScreen` was an empty dictionary, so the launch image
was a plain black screen. That is precisely why 4.7 could not be read from the
phone: "black" meant *still loading* and *dead* at the same time, and there was
no way to tell which one you were looking at.

**The fix.** A branded launch screen: the mark on the app's own near-black
(`#191715`, taken from the logo's own background so the square is invisible),
declared as `LaunchBackground` + `LaunchMark` in the asset catalog and named in
`UILaunchScreen`. Black now only ever means "loading".

---

## N7 — Every new-window link and every mail link was a dead button in the app

**Status: FIXED.**

**What the person sees.** On the website a link works; inside the app the same
link does nothing at all. The affected buttons, all real: the App Store badge,
"manage membership" (`MembershipCancel`), the redeem-code page, the share-image
links, the owner's proof-of-use links, and the `mailto:` on the delete-account
page.

**Why.** A `WKWebView` with no **UI delegate** silently drops `target="_blank"`
and every `window.open` — there is no second window to put them in — and it has
no idea what to do with `mailto:`. The frame set `navigationDelegate` and never
set `uiDelegate`.

**The fix.** `uiDelegate` is set, and the frame now decides:

- a tapped link that asks for a new window, or that points at another site →
  handed to the phone (opens in Safari);
- `mailto:`, `tel:`, `itms-apps:` → handed to the phone;
- anything on the app's own hosts → stays in the app.

The guard is on `navigationType == .linkActivated`, not on the target frame
alone: the app's own first load is a programmatic navigation with no target frame
either, and cancelling that would have opened the whole app in Safari on launch.

---

## N8 — Printing is dead inside the app

**Status: FIXED — in the next build of both apps. Needs a fresh archive and a
fresh Android build to reach a phone — AND the site published.** The print code
lives in the website's JavaScript (the modules that build the page) and the app
loads that site live, so a new build on its own still opens the old popup path.
Both halves have to ship: publish the site, then install the new build.

**What the person sees.** Tapping print on a natal chart, a full-moon reading, a
synastry or a twin-flames reading inside the app shows: *"Please allow popups to
print your reading."* There is no popup setting in an app. The advice cannot be
followed, so the feature simply does not exist in the store build.

**Why.** All four print modules (`natalPrint`, `fullMoonPrint`, `synastryPrint`,
`twinFlamesPrint`) build the page in a popup via `window.open("", "_blank")`.
Inside a web view that returns null.

**The fix, as built.** Each module now asks the app first and keeps its popup as
the web fallback:

- `src/lib/nativePrint.js` (new) — `printHtml(html)` calls
  `window.LiesBusterPrint.html(html)` and answers `false` when nothing is there,
  which is what the website sees.
- `src/lib/natalPrint.js`, `fullMoonPrint.js`, `synastryPrint.js`,
  `twinFlamesPrint.js`, `soulPrint.js` — the four in the report, plus the Soul
  reading, which printed the same way. One import and one line at the top of the print step:
  `if (printHtml(html)) return;` before the popup. The popup and its "allow
  popups" alert stay for the browser.
- `native/ios/App.swift` — the injected bridge defines `window.LiesBusterPrint`
  (posting to the `lbPrint` message handler), and `PrintBridge` lays the HTML out
  in an off-screen `WKWebView` and hands it to `UIPrintInteractionController`.
  Presented from a rect, not from the controller alone, so the popover on an iPad
  has something to point at.
- `native/android/.../MainActivity.kt` — `Bridge.printHtml(html)` loads the page
  in a web view of its own and starts a `PrintManager` job, which gives the phone's
  printers and Save as PDF.
- `native/bridge.js` — the same `window.LiesBusterPrint` object for Android, built
  on the `LiesBusterNative` interface (kept in step with the inline iOS copy, per
  N10).

What is not proven here: the sheets themselves only appear on a device or a
simulator, so printing a natal chart on the phone is the check that settles it.

---

## N9 — The keyboard never declared its own identity

**Status: FIXED (declared explicitly; see the note on what could not be verified).**

**Why it matters.** Of the three bundles, the keyboard's `Info.plist` was the only
one that named nothing about itself: no `CFBundleIdentifier`, no
`CFBundleExecutable`, no `CFBundleName`, no `CFBundleInfoDictionaryVersion`, no
`CFBundleDevelopmentRegion`. XcodeGen writes that file from exactly the
properties in `project.yml`, so anything not listed there is not in the built
plist. A keyboard with no bundle identifier of its own is one iOS never
registers — silently: the app installs, launches and pays, and no keyboard ever
appears under Settings → General → Keyboard → Keyboards. The archive check only
looks for the `.appex` in `PlugIns`, so it would have said nothing.

**What was done.** All five keys are now declared in `project.yml` and in
`Keyboard/Keyboard-Info.plist`.

**What could not be verified without a Mac.** Whether Xcode's own plist
processing would have injected them anyway. Declaring them costs nothing and
removes the only silent failure mode left in that bundle.

---

## N10 — The bridge file shipped in the bundle is not the bridge that runs

**Status: FIXED — the dead copy is gone, and three copies became two live ones.**

`project.yml` embedded `native/ios/bridge.js` as an app resource, and nothing
ever read it: the JavaScript that runs is the inline copy in `App.swift`. The two
had already diverged — the inline copy carried `LiesBusterOneTap`, the file did
not — while both claimed to be the one source kept in step.

**What was done.** The resource was dropped from the target, `native/ios/bridge.js`
was deleted, and the checked-in pbxproj no longer lists it. iOS now has exactly one
copy: the literal inside `App.swift`, compiled into the binary, so it cannot be
missing from a bundle. Android keeps exactly one: `native/bridge.js`, which
`MainActivity` reads from assets. `tests/project-graph.test.mjs` now fails if a
`bridge.js` is ever bundled into the app again, and `tests/audit-all.mjs` still
compares the two live copies line by line, so a change made to one and not the
other is still caught.

---

## N11 — "Bust this" cannot be given a button or a Siri phrase

**Status: FIXED — in the next build.**

`BustMessageIntent` existed so the Action Button, Back Tap, the Lock Screen and
Siri could read a message, but there was no `AppShortcutsProvider`. Without one
the intent has no spoken phrase and is never suggested: it could only be reached
by building a Shortcut by hand in the Shortcuts app first, which is the gesture
nobody can find.

**What was done.** `LiesBusterShortcuts` in `BustIntent.swift`: one `AppShortcut`
for `BustMessageIntent()`, the title "Check a message", the short title "Check
message", the shield image, and four phrases — "Check a message with …", "Check
this message with …", "Read a message with …", "Check a message in …" (every
phrase must contain the app name or iOS ignores it). The wording was "Bust this",
the brand's own verb, and it was the second half of this fault: Siri has no verb
"bust" to match and "this" refers to nothing once the words are spoken, so even
with a provider the phrase could not have been recognised. A plain instruction
with a real noun is what the system can match. Guarded to iOS 16,
because the app still deploys to 15 and an unguarded `AppShortcutsProvider` fails
the compile for the older target.

**What holds it.** The pre-flight parses the file and fails if the provider goes
missing, if it publishes a different intent, if it loses the `appShortcuts`
property, if the iOS 16 guard is dropped, or if the file stops being a compiled
source of the app target in either `project.yml` or the checked-in project.

**What only a device can prove.** That iOS lists "Check message" under the Action
Button, Back Tap and in Siri, and answers to the phrase. The metadata is generated
at build time and linked into the binary, so an archive carries it; whether iOS
surfaces it is a question about the installed app, checked on the phone after the
next install.

---

## N12 — The store build opens on the marketing page, not the tool

**Status: FIXED — in the next build of both apps. The owner's call, taken
2026-12-16: the store must open on the tool.**

`liveURL` was `https://liesbuster.com/?native=1`, and `/` is the landing page:
headline, pricing, one way in. Someone who just installed the app from the App
Store landed on a sales page and had to find the tool. It was also the shape App
Review's 4.2 (minimum functionality) is aimed at — a wrapper around a marketing
site.

**What was done.** `liveURL` is `https://liesbuster.com/analyze?native=1` in
`App.swift`, the fallback address behind it opens on the same screen
(`…base44.app/analyze?native=1`) so an unreachable domain is not a different
app, and Android's `LIVE_URL` in `MainActivity.kt` points at the same address so
the two store builds are one product. The landing page stays reachable from
inside the app. A share still lands on the analyser, as it always did.

**What it needs to reach a phone.** A fresh archive and a fresh Android build —
the address is compiled into each shell, so no website change is involved.

---

## N13 — Archiving from Xcode produces a build Apple refuses at the last step

**Status: FIXED — every archive carries a fresh number, whether it is made in
Xcode or by the script.**

`CURRENT_PROJECT_VERSION` was a fixed `17`. `archive-and-upload.sh` overrode it
with a timestamp on every run, so the script was safe — but a person who opened
the project on a Mac and hit Archive shipped build 17, and Apple refused the
upload because that number had been used ("must be higher than the previously
uploaded version"). The failure landed at the very end, after a successful
archive and export, which reads like a signing or Apple problem and is neither.

**Why the number could not simply be "made a timestamp".** Xcode resolves build
settings before a build starts, so no build phase can change one; and the two
extensions are built and signed before the app's own phases run, so no phase of
the app can change their number either. There is also no pre-archive hook to be
had: XcodeGen's scheme `archive` action takes no preActions, so anything declared
there would be dropped by the next `xcodegen generate` — which every script runs
before it archives.

**What was done.** A build phase *can* change a built product, so the number is
stamped into the finished plists (`native/ios/stamp-build-number.sh`, wired in
`project.yml` and in the committed project) — but *where* it is stamped decides
whether the build is even valid, and Apple's hardware is what settled that:

- **First attempt, and it failed on the runner.** The extensions were stamped
  from the app target's early phase. That phase runs **after** the extensions
  have been built and signed, and the embed phase copies a signed `.appex` into
  the app **without re-signing it**. The archive therefore carried an extension
  whose `Info.plist` no longer matched its seal, and `codesign` said exactly
  that: *"invalid Info.plist (plist or signature have been modified)"*. iOS
  refuses to load an appex it cannot validate, silently — the share sheet would
  simply have been empty. `verify-appex.sh` caught it and stopped the archive,
  which is the whole reason it runs as a build phase.
- **As built now:** each extension stamps **itself**, in its own target, where
  script phases run before that target's `CodeSign` — so the signature covers
  the stamped plist and the embed copy carries both. The first extension of the
  build chooses the number and records it; the second reads it; the app adopts
  the same number and clears the record. One number for all three bundles,
  because a stamped app beside a differently numbered extension is refused too.

The number is the moment of the build (`date -u +%Y%m%d%H%M%S`), written as a
string with `plutil -replace CFBundleVersion -string`. It is all three or none:
if either extension is not where it should be, every number is left exactly as it
was, because a stamped app beside an unstamped extension is a mismatch Apple
refuses as well. The build still succeeds in that case — only the number stays as
before.

**What holds it.** The audit parses `stamp-build-number.sh`, `project.yml` and
the committed `project.pbxproj`, and fails if the stamping phase goes missing
from either, if it stops running before the embed phase, if it stops running
before the check that compares the numbers, if either extension stops being
stamped, if the value stops being written as a string, or if anything re-signs by
hand.

**What only a real archive can prove.** That both phases run and the log shows
the stamped number — the archive script prints it, and `verify-appex.sh` then
compares the three. The first archive after this change is the check.

