# iOS handover brief — one page, for whoever compiles the app

Give this page to an iOS developer. Everything else is already in the repository.
The job is: **compile it, sign it, upload it to TestFlight.** No app logic to write.

---

## The goal

Lies Buster is a live web app (https://liesbuster.com). The owner needs it on
iPhone with two things the website cannot do:

1. **"Lies Buster" appears in the iOS share sheet.** From Messages or Mail, tap
   Share, tap Lies Buster, and the message is waiting in the app's box.
2. The in-app subscription works through Apple, not the web checkout.

## What is already written (in `native/ios/`)

| File | What it is | State |
|---|---|---|
| `App.swift` | The whole app: a full-screen `WKWebView` on the live site, plus the StoreKit 2 bridge the page calls (`window.LiesBusterStore`) and the share-text handover. | Complete |
| `ShareViewController.swift` | The share extension: previews the shared text, hands it to the app through the `liesbuster://` link. | Complete |
| `project.yml` | The Xcode project, declared. Both targets, the `liesbuster` URL scheme, the extension's `NSExtension` keys, a shared scheme. No capability on either target. | Complete |
| `ExportOptions.plist` | App Store export settings. | Complete |
| `../bridge.js` | The purchase bridge the page calls — Android's copy, read from assets. iOS carries its own inside `App.swift`. | Complete |

Do not rewrite these. Run `xcodegen` and they become a project.

## What you must do

**1. Portal registrations** (developer.apple.com, ~3 minutes)

- Nothing to configure. **Do not enable App Groups** on either target: the text
  now travels in the `liesbuster://share?text=…` link, so no capability is
  declared. A capability missing from a bundle's provisioning profile makes iOS
  refuse to register the extension, with the entry silently absent from every
  share sheet. Both entitlement files are deliberately empty.
- The two App IDs must exist (`com.liesbuster.app` and
  `com.liesbuster.app.ShareExtension`, which is already registered as "lies
  buster share extension"). Automatic signing creates the profiles.

**2. Build**

```bash
brew install xcodegen
cd native/ios
xcodegen generate
open LiesBuster.xcodeproj
```

Select the project → **Signing & Capabilities** → choose the team once. Both
targets inherit it.

**3. Archive and upload**

Product → Archive → Distribute App → App Store Connect → Upload.
(Or run the CI file already in the repo: `native/ios/ios-workflow.yml`.)

## Acceptance test — this is what "done" means

On a real iPhone with the TestFlight build installed:

1. Open **Messages**, open any conversation.
2. Tap **Share**.
3. Scroll the app row — **Lies Buster** must be there with its icon.
4. Tap it. A small preview of the message appears. Tap **Open Lies Buster**.
5. The app opens on the analyser with **that exact message already in the box**,
   and nothing has been analysed yet — the person taps Analyze themselves.

If step 3 fails, the extension was not embedded: check that the `LiesBuster`
target still has the `ShareExtension` dependency with `embed: true`, and that
the extension is embedded with `embed: true` and `codeSign: true`.

## Notes

- Bundle id `com.liesbuster.app`; extension `com.liesbuster.app.ShareExtension`.
- The page it loads is `https://liesbuster.com/analyze?native=1` — the analyser
  itself, not the landing page, because someone who installed the app has
  already been sold. That flag tells the web app it is inside the store build, so
  it shows the store paywall and never a web checkout.
- In-app purchase ids: `com.liesbuster.premium.weekly`, `.monthly`, `.yearly` —
  one auto-renewable subscription group in App Store Connect.
- The App Store Connect API key, key id, issuer id and team id are on the
  owner's Base44 **Secrets** page if you are running the CI build.
