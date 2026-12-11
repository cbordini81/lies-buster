# Store builds with real in-app purchase

Base44's own mobile build wraps the published app but ships **no** in-app
purchase, so a subscription cannot be bought inside it. These shells replace it:
they load the same live app and add the App Store / Play Store bridge the app is
already waiting for (`window.LiesBusterStore`, see `src/lib/iap.js`).

Nothing here changes the web app. The live site keeps Stripe and PayPal; the
shells pass `?native=1`, which the app reads as "this is the store build" and
switches to the store paywall for good.

## What must be true before you submit

1. **Product ids** — identical in three places: `src/lib/iap.js`,
   `base44/functions/verify-apple-purchase/entry.ts` and
   `base44/functions/verify-google-purchase/entry.ts`. They are:
   `com.liesbuster.premium.weekly`, `...monthly`, `...yearly`.
2. **App Store Connect** — one auto-renewable subscription group containing
   those three ids, each with prices. The weekly plan's free first week is an
   introductory offer; the app reads eligibility from Apple.
3. **Play Console** — one subscription per id, each with an **auto-renewing**
   base plan and its prices. All three plans renew on the same terms on both
   stores, and the renewal notices endpoint below is what keeps a member's
   access in step with each renewal.
   **The weekly plan's free week** is the same offer in Google's terms: on the
   weekly base plan, add a free 7-day trial phase (or a "free trial" offer)
   that bills the normal weekly price when it ends. The Android shell looks for
   a first phase that costs nothing, shows "First week free" when it finds one,
   and buys that offer — so the free week appears on Play only once the phase
   exists there. Play decides the member's eligibility at the purchase sheet,
   which always shows the real charge before anything is taken.
4. **Secrets** — the App Store check needs no key of its own, only
   `APPLE_BUNDLE_ID` matching the iOS bundle id. The Play check needs
   `GOOGLE_PLAY_PACKAGE_NAME` and `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` (a service
   account with Play Console access). Both are currently **not set**.
5. **Apple Server Notifications V2** — point it at
   `https://realistic-verify-truth-pulse.base44.app/functions/apple-server-notifications`
   so renewals, cancellations and refunds reach the app between launches.
6. **Google Play real-time developer notifications** — in Google Cloud Console
   create a Pub/Sub topic, then in Play Console > Monetise with Play >
   Monetisation setup paste
   `https://realistic-verify-truth-pulse.base44.app/functions/google-play-notifications`
   as the topic's push endpoint. Without it Play renews the subscription and the
   app never hears about it, so a monthly member drops out at the end of the
   first paid month while Google keeps charging them.

## iOS (`native/ios`)

Create a new iOS App project in Xcode, bundle id matching `APPLE_BUNDLE_ID`,
minimum iOS 15, then add these files to the target:

- `AppDelegate.swift`
- `WebViewController.swift`
- `StoreBridge.swift`
- `../bridge.js` (added as a **bundle resource**, not compiled)

No storyboard, no `Info.plist` scene manifest needed. StoreKit 2 needs the
"Paid Applications" agreement active in App Store Connect before products load.

## Android (`native/android`)

The Gradle project is complete in this folder, and `build-in-cloud.sh` builds
and signs the bundle. `applicationId` must match `GOOGLE_PLAY_PACKAGE_NAME`.

**The Kotlin files must stay inside the app module's source set.** Gradle only
compiles what it finds under `app/src/main/java` (or `kotlin`), and an activity
it never compiled leaves an app that installs and then closes the instant it is
launched (`ClassNotFoundException: com.liesbuster.app.MainActivity`):

- `app/src/main/java/com/liesbuster/app/MainActivity.kt`
- `app/src/main/java/com/liesbuster/app/StoreBridge.kt`
- `bridge.js`, copied into `app/src/main/assets/` by the build script

`app/build.gradle.kts` carries the Billing library and AppCompat, and
`AndroidManifest.xml` declares `MainActivity` as the launcher activity with the
`com.android.vending.BILLING` permission.

## Share to Lies Buster

A message can be sent to the app straight from another app's share sheet, so
nothing has to be copied and pasted. The share only carries the text across: the
app opens with the message already in the box, and the person taps **Analyze**
there. Nothing is analysed on its own, and the free analyses, a membership and
saving to history all work exactly as they do when the text is pasted by hand.

The page side is in the app itself (`src/lib/shareHandoff.js`): both shells hand
the text over with `window.__lbSharedText(text)` and keep asking until it answers
`true`, so a share is never lost to a slow first load. The text is held in memory
only — never in a URL, in storage or in a log — and is dropped as soon as the
analyser takes it.

**Android** needs nothing beyond this folder: `AndroidManifest.xml` declares the
`text/plain` share filter on `MainActivity`, which reads the text in `onCreate`
and `onNewIntent` and hands it to the page.

**iOS** needs one new target in Xcode, which cannot be created from here:

1. Add a **Share Extension** target (File → New → Target → Share Extension),
   named `ShareExtension`, bundle id `com.liesbuster.app.ShareExtension`,
   minimum iOS 15. Replace the generated `ShareViewController.swift` with
   `native/ios/ShareViewController.swift`.
2. In the extension's `Info.plist`, set `NSExtensionPointIdentifier` to
   `com.apple.share-services` and `NSExtensionPrincipalClass` to
   `$(PRODUCT_MODULE_NAME).ShareViewController`, with
   `NSExtensionActivationRule` → `NSExtensionActivationSupportsText` = `YES`.
3. Add the **App Group** `group.com.liesbuster.app` to **both** targets
   (Signing & Capabilities → + Capability → App Groups), and register the group
   for both bundle ids in the developer portal.
4. Add a **URL scheme** to the app target's `Info.plist` → `CFBundleURLTypes` →
   `CFBundleURLSchemes` = `liesbuster`, so the extension can ask the app to open.
5. Keep `ShareViewController.swift` and `App.swift` in step: the group id
   `group.com.liesbuster.app` and the key `lb_shared_text` appear in both.

Both platforms need a new build to carry this. A build already uploaded to Play
or already on the App Store does not change: it keeps working as it is, without
the share entry point, until a later version with it is installed.

## Testing before review

- iOS: create a Sandbox Apple ID in App Store Connect, sign into it under
  Settings → App Store on a real device, buy each plan, then delete the app and
  use **Restore** to confirm the membership returns.
- Android: add your Google account as a licence tester in Play Console, install
  from the internal testing track, buy, then reinstall and restore.

Both shells answer the same four calls (`products`, `purchase`, `restore`,
`introOfferEligible`) and return a transaction the server checks with the store
that sold it. A tampered build cannot unlock anything, because the server never
trusts the app's word.

## Review notes

- Inside the app there is no web checkout, no outside link and no mention of
  buying elsewhere: after the trial the only actions are store purchase,
  restore, and sign out.
- Provide a demo account in App Review notes if the app needs one to be useful.
- These shells must be compiled and tested in Xcode and Android Studio; they are
  a starting point, not a signed binary.