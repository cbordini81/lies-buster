import UIKit
import WebKit
import StoreKit
import Security

// The iOS shell for Lies Buster: a full-screen WKWebView showing the live app,
// plus the App Store bridge the web app already waits for (window.LiesBusterStore,
// see src/lib/iap.js).
//
// Deliberately ONE file, and the JavaScript it injects is written here in full.
// It used to be described as a copy of native/bridge.js, and a bridge.js was
// shipped as a bundle resource beside it: nothing ever read that file, and the
// two had already drifted (N10). iOS's copy is this literal — compiled in, so it
// cannot be missing from a bundle. native/bridge.js is Android's, read from
// assets; tests/audit-all.mjs compares the two live copies, so a change made to
// one and not the other is still caught.
//
// Nothing here can grant a membership on its own: every purchase is a JWS that
// the server checks with Apple before anything is unlocked.

// Posted when the app is asked to open by the share extension: the text is
// already staged, so this only tells the screen to pick it up.
extension Notification.Name {
    static let lbSharedTextReady = Notification.Name("lbSharedTextReady")
    // Posted by liesbuster://diag, the app's own self-check.
    static let lbDiagnosticRequested = Notification.Name("lbDiagnosticRequested")
}

// The handset's own name, kept where deleting the app cannot reach it.
//
// The free three analyses are counted on the server against a device the page
// recognises from what the phone reports, and a reinstall can shift that
// recognition — which handed the same person three more. The Keychain is the one
// place iOS keeps an app's own item after the app is deleted, so the name minted
// here survives a reinstall and the server keeps seeing the same phone.
//
// It is not the advertising identifier, it asks the person for nothing, and it
// is only ever sent hashed. ThisDeviceOnly on purpose: it names one handset, so
// a backup restored onto another phone does not carry the old three with it.
enum DeviceIdentity {
    private static let account = "device_id"

    static let id: String = {
        if let kept = read() { return kept }
        // Kept in the app's own defaults as well, so a Keychain that refuses the
        // write costs nothing worse than today's behaviour: the name still holds
        // for every launch until the app is deleted, instead of a fresh one each
        // time — which would have been unlimited free analyses rather than three.
        if let cached = UserDefaults.standard.string(forKey: account) {
            keep(cached)
            return cached
        }
        let minted = UUID().uuidString.lowercased()
        UserDefaults.standard.set(minted, forKey: account)
        keep(minted)
        return minted
    }()

    private static var service: String {
        (Bundle.main.bundleIdentifier ?? "liesbuster") + ".device"
    }

    private static func read() -> String? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne,
        ]
        var found: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &found) == errSecSuccess,
              let data = found as? Data,
              let value = String(data: data, encoding: .utf8),
              !value.isEmpty
        else { return nil }
        return value
    }

    private static func keep(_ value: String) {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
        ]
        // An item left by an earlier install would block the add.
        SecItemDelete(query as CFDictionary)
        var item = query
        item[kSecValueData as String] = Data(value.utf8)
        item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        SecItemAdd(item as CFDictionary, nil)
    }
}

// Set when the person asks the app to report on its own installed bundle.
var lbDiagnosticRequested = false

// The message a share link carried, if it carried one. The share extension puts
// it in the link itself, so nothing has to be shared between the two bundles and
// no capability has to be granted for the extension to be registered at all.
// Written where the URL arrives and read once by the screen.
var lbPendingShareText: String?

// Where the same message waits on the app's own storage until the page has
// actually taken it. These are the app's own defaults, not a container shared
// with the extension, so this needs no capability. Without it a share was gone
// for good whenever iOS killed or suspended the app between the link arriving
// and the page being ready — which, on a cold start, is the whole first load.
let lbPendingShareKey = "lbPendingShareText"

func lbCaptureSharedText(from url: URL) {
    guard url.scheme == "liesbuster" else { return }

    // liesbuster://diag asks the app to say what its own installed bundle holds.
    // Nothing on the phone, in Xcode or in the developer portal shows whether a
    // build really carries a share extension that iOS will register, so the app
    // reads its own copy and says it plainly. Opened by typing the link in
    // Safari on the phone.
    if url.host == "diag" {
        lbDiagnosticRequested = true
        NotificationCenter.default.post(name: .lbDiagnosticRequested, object: nil)
        return
    }

    // The parsing lives in ShareHandoff.swift beside the encoding, so the two ends
    // of the link are one definition instead of two that can disagree.
    guard let text = ShareLink.text(from: url) else { return }
    lbPendingShareText = text
    // Written down as well, so the message survives the app being killed or
    // suspended before the page has taken it. Cleared the moment it has.
    UserDefaults.standard.set(text, forKey: lbPendingShareKey)
    // Read back by archive-and-upload.sh: the simulator opens a share link and
    // greps the device log for this line, which is what proves the link the
    // extension builds actually arrives in the app.
    NSLog("[LiesBuster] share captured, %d characters", text.count)
}

// @main makes this the app's entry point, so the project needs no other file.
// It is also the scene delegate, and it has to be: the scene life cycle is
// mandatory under the iOS 27 SDK, so the Info.plist declares a scene manifest
// and names this class as the scene it configures. The window is made in
// scene(_:willConnectTo:), which is the path every build now takes.
// The one window the app has, whichever of the two AppDelegate instances asks
// for it.
//
// UIKit does NOT reuse the app delegate as the scene delegate: naming a class in
// configurationForConnecting (and in the plist) makes it allocate a SECOND
// instance of this very class for the scene. That instance's `window` property is
// nil, so it could not see the window made at launch and made another one — the
// site was loaded twice on every launch, the first copy was retained for ever by
// the app delegate and kept running unseen, and that invisible copy was also a
// live observer of a shared message, so it could take a share before the visible
// page ever saw it. One window, shared by both instances, is the whole fix.
private var lbSharedWindow: UIWindow?

@main
final class AppDelegate: UIResponder, UIApplicationDelegate, UISceneDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        if #available(iOS 15.0, *) {
            // Starts listening for renewals and purchases made elsewhere.
            StoreBridge.shared.start()
        }

        // The window is made here, ALWAYS — this is the difference between a
        // screen and a black one. With a scene manifest declared, a scene whose
        // delegate class cannot be loaded is created with no delegate at all, so
        // nothing ever makes a window and the black launch image simply stays
        // there. Build 4.7 shipped exactly that and was black on the phone.
        // It is made ONCE, and the scene adopts it (see lbSharedWindow). Held
        // only in this instance's `window`, it was invisible to the scene
        // delegate — a different instance of this same class — which then made a
        // second window and loaded the site a second time.
        if lbSharedWindow == nil {
            let made = UIWindow(frame: UIScreen.main.bounds)
            made.rootViewController = WebViewController()
            lbSharedWindow = made
            window = made
            made.makeKeyAndVisible()
        }

        // A cold launch from the share extension carries the URL here, not in
        // openURLContexts: that only fires for a scene that already exists.
        // The text is already staged, so this only says it is waiting — and
        // the app also picks it up on becoming active, which is why a share
        // survives even if this is never reached.
        if let url = launchOptions?[.url] as? URL, url.scheme == "liesbuster" {
            lbCaptureSharedText(from: url)
            NotificationCenter.default.post(name: .lbSharedTextReady, object: nil)
        }
        return true
    }

    // Opened by the share extension. This is the handler that was MISSING, and
    // it is still answered here: on a system that has no scene, iOS hands an
    // incoming link to application(_:open:options:) and never to
    // scene(_:openURLContexts:), and that is the mode the app shipped in for
    // four builds. With the scene manifest now declared, a running app is handed
    // the same link through the scene handler instead, which answers it the same
    // way. Without either, tapping "Open Lies Buster" in the extension launched
    // the app and threw the message away — the only thing that saved it was the
    // clipboard, which needs 20 characters, a space, and a fresh copy.
    func application(_ app: UIApplication,
                     open url: URL,
                     options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        guard url.scheme == "liesbuster" else { return false }
        lbCaptureSharedText(from: url)
        NotificationCenter.default.post(name: .lbSharedTextReady, object: nil)
        return true
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let configuration = UISceneConfiguration(name: "Default Configuration", sessionRole: connectingSceneSession.role)
        // Name this class as the scene delegate, so the scene methods below run.
        configuration.delegateClass = AppDelegate.self
        return configuration
    }

    func scene(_ scene: UIScene,
               willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        // Adopt the window made at launch instead of building a second one: two
        // windows are two web views and the site loaded twice, with the first
        // one thrown away unseen but still running.
        if let existing = lbSharedWindow ?? window {
            existing.windowScene = windowScene
            existing.makeKeyAndVisible()
        } else {
            let made = UIWindow(windowScene: windowScene)
            made.rootViewController = WebViewController()
            lbSharedWindow = made
            window = made
            made.makeKeyAndVisible()
        }

        // Opened by the share extension while the app was not running: the URL
        // arrives here rather than in openURLContexts.
        if let shared = connectionOptions.urlContexts.first(where: { $0.url.scheme == "liesbuster" }) {
            lbCaptureSharedText(from: shared.url)
            NotificationCenter.default.post(name: .lbSharedTextReady, object: nil)
        }
    }

    // Opened by the share extension (liesbuster://share). The message rides in
    // the link itself, so nothing is read from a container the bundles share.
    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        guard let shared = URLContexts.first(where: { $0.url.scheme == "liesbuster" }) else { return }
        lbCaptureSharedText(from: shared.url)
        NotificationCenter.default.post(name: .lbSharedTextReady, object: nil)
    }
}

// The screen itself: the live app, plus the bridge script injected before the
// page loads. The address carries ?native=1 on purpose — that is the app telling
// itself, before any user-agent guessing, that it is the store build, so no web
// checkout can be reached from inside the app.
final class WebViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {

    private var webView: WKWebView!
    // Prints a document the app built for paper (see PrintBridge below).
    private let printBridge = PrintBridge()
    // A promotion tapped in the App Store can arrive before the page exists, so
    // it waits here until the page reports that it has loaded.
    private var pendingPromo: String?

    // The public address of the app. Change it here if the domain changes.
    //
    // It opens on the analyser, not on the front door: someone who has just
    // installed this from the App Store has already been sold. Landing them on
    // the headline, the pricing and a "one way in" button is one more tap before
    // the thing they installed, and it is the shape App Review's 4.2 (minimum
    // functionality) is aimed at — an app that is a wrapper around a marketing
    // site. The landing page is still reachable from inside the app.
    private let liveURL = URL(string: "https://liesbuster.com/analyze?native=1")!

    // The platform address behind that domain, serving the same published app.
    // Used only if the custom domain cannot be reached, so the store build can
    // never open onto a blank white screen during review. It opens on the same
    // screen as the live address, so a fallback is not a different app.
    private let fallbackURL = URL(string: "https://realistic-verify-truth-pulse.base44.app/analyze?native=1")!
    private var loadedFallback = false

    // Shown when neither address can be reached. Nil while the page is up.
    private var failedView: UIView?

    // Set while a staged share is being handed over, so the app becoming active
    // again mid-delivery never hands the same message over twice.
    private var shareInFlight = false

    private let bridgeScript = """
    (function () {
      // A promoted purchase tapped in the App Store names the product it stands
      // for. It is remembered first, then announced, so the app takes it up
      // whether it is already running or still on the sign-in screen. Kept above
      // the guard below: the page must always find it.
      window.__lbPromoIntent = function (productId) {
        if (!productId) return;
        try { window.sessionStorage.setItem("lb_promo_plan", productId); } catch (e) {}
        try { window.dispatchEvent(new CustomEvent("lb-promo-intent", { detail: productId })); } catch (e) {}
      };

      // One-tap reading inside other apps.
      //
      // The Android build can draw a chip over a selection in WhatsApp, Messenger,
      // Instagram, Telegram, Facebook, Messages and Gmail, and that chip is only
      // switched on in the phone's own accessibility settings. This is how the page
      // asks whether it is on, and opens that switch. iOS has no such service and
      // nothing here answers it: the page shows the iPhone routes instead.
      window.LiesBusterOneTap = {
        chipEnabled: function () {
          try {
            if (window.LiesBusterNative && window.LiesBusterNative.chip) {
              return !!window.LiesBusterNative.chip();
            }
          } catch (e) {}
          return false;
        },
        openChipSettings: function () {
          try {
            if (window.LiesBusterNative && window.LiesBusterNative.chipSettings) {
              window.LiesBusterNative.chipSettings();
            }
          } catch (e) {}
        }
      };

      // Printing from inside the app.
      //
      // A web view refuses window.open, so the page's four print modules could
      // not open the document they build and told the person to "allow popups"
      // in an app that has no such setting. They hand the finished page here
      // instead, and the shell prints it with the system print sheet: AirPrint,
      // a printer on the network, or Save as PDF. The website has no such object
      // and keeps its popup.
      window.LiesBusterPrint = {
        html: function (html) {
          try {
            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lbPrint) {
              window.webkit.messageHandlers.lbPrint.postMessage(String(html || ""));
              return true;
            }
          } catch (e) {}
          return false;
        }
      };

      // The keyboard switch.
      //
      // The keyboard is the only route that reaches a message inside WhatsApp,
      // Messenger, Instagram or Messages on iOS, and a keyboard is switched on
      // in the phone's own Settings. The public API opens Settings and nothing
      // else: iOS has no public link to the keyboard list, so the analyser
      // writes the exact path beside the button instead of pretending the page
      // it lands on is the right one. Android needs nothing here — its chip is
      // switched on from the page itself.
      window.LiesBusterKeyboard = {
        openSettings: function () {
          try { window.webkit.messageHandlers.lbKeyboard.postMessage("open"); } catch (e) {}
        }
      };

      if (window.LiesBusterStore) return;

      var pending = {};
      var seq = 0;

      function send(message) {
        if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lbStore) {
          window.webkit.messageHandlers.lbStore.postMessage(message);
          return;
        }
        throw new Error("The store is unavailable");
      }

      function call(method, args) {
        return new Promise(function (resolve, reject) {
          var id = ++seq;
          pending[id] = { resolve: resolve, reject: reject };
          try {
            send(JSON.stringify({ id: id, method: method, args: args || [] }));
          } catch (e) {
            delete pending[id];
            reject(e);
          }
        });
      }

      window.__lbStoreReply = function (id, ok, payload) {
        var entry = pending[id];
        if (!entry) return;
        delete pending[id];
        var data = payload;
        if (typeof data === "string") {
          try { data = JSON.parse(data); } catch (e) { data = null; }
        }
        if (ok) entry.resolve(data);
        else entry.reject(new Error((data && data.message) || "The store refused the request"));
      };

      window.LiesBusterStore = {
        platform: "ios",
        products: function () { return call("products"); },
        purchase: function (productId, accountToken) { return call("purchase", [productId, accountToken || ""]); },
        restore: function () { return call("restore"); },
        introOfferEligible: function (productId) { return call("introOfferEligible", [productId]); }
      };
    })();
    """

    // The phone's own share sheet, reachable from the page. A web view ignores
    // window.open, so the page's Share buttons had nowhere to go inside the app.
    // This is what gives them a real share sheet: Messages, Mail, WhatsApp,
    // Copy, everything the phone offers.
    private let shareScript = """
    (function () {
      if (window.LiesBusterShare) return;
      window.LiesBusterShare = {
        text: function (t) {
          try { window.webkit.messageHandlers.lbShare.postMessage(String(t || "")); } catch (e) {}
        }
      };
    })();
    """

    override func viewDidLoad() {
        super.viewDidLoad()

        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []

        let controller = configuration.userContentController
        controller.add(self, name: "lbStore")
        controller.add(self, name: "lbShare")
        controller.add(self, name: "lbPrint")
        controller.add(self, name: "lbKeyboard")
        controller.addUserScript(
            WKUserScript(source: bridgeScript, injectionTime: .atDocumentStart, forMainFrameOnly: false)
        )
        controller.addUserScript(
            WKUserScript(source: shareScript, injectionTime: .atDocumentStart, forMainFrameOnly: false)
        )
        // The handset's name, handed to the page before its own scripts run, so
        // the free analyses follow the phone rather than the install.
        controller.addUserScript(
            WKUserScript(
                source: "window.__lbDeviceId = \"\(DeviceIdentity.id)\";",
                injectionTime: .atDocumentStart,
                forMainFrameOnly: false
            )
        )

        webView = WKWebView(frame: view.bounds, configuration: configuration)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.allowsBackForwardNavigationGestures = true
        webView.navigationDelegate = self
        // Without a UI delegate a web view drops every target="_blank" link and
        // every window.open on the floor: the store badge, "manage membership",
        // the redeem-code page, the share-image links and the delete-account
        // mail link were dead buttons inside the app while working on the site.
        webView.uiDelegate = self
        view.addSubview(webView)

        // A promoted purchase tapped in the App Store is handed to the page, which
        // opens Plans on that subscription and starts the purchase there.
        if #available(iOS 15.0, *) {
            StoreBridge.shared.onPromoIntent = { [weak self] productId in
                self?.openPromo(productId)
            }
        }

        // A share is picked up whether the app was opened by the extension or
        // brought back to the front by the person afterwards.
        NotificationCenter.default.addObserver(
            forName: .lbSharedTextReady, object: nil, queue: .main
        ) { [weak self] _ in self?.deliverSharedText() }
        NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main
        ) { [weak self] _ in
            self?.deliverSharedText()
        }
        NotificationCenter.default.addObserver(
            forName: .lbDiagnosticRequested, object: nil, queue: .main
        ) { [weak self] _ in self?.showShareDiagnostic() }

        webView.load(URLRequest(url: liveURL))
    }

    // A link opened at a cold launch arrives before this screen exists, so the
    // request is answered here instead, once the view is actually on screen.
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        guard lbDiagnosticRequested else { return }
        showShareDiagnostic()
    }

    // What this installed build carries. A share extension that iOS refuses is
    // silent everywhere else — the build succeeds, the app installs, and no
    // share sheet ever lists it — so the app reads its own bundle and answers.
    private func showShareDiagnostic() {
        lbDiagnosticRequested = false
        var lines: [String] = []
        let appex = Bundle.main.builtInPlugInsURL?.appendingPathComponent("ShareExtension.appex")
        if let appex = appex, let info = Bundle(url: appex)?.infoDictionary {
            let extensionInfo = info["NSExtension"] as? [String: Any] ?? [:]
            let attributes = extensionInfo["NSExtensionAttributes"] as? [String: Any] ?? [:]
            let rule = attributes["NSExtensionActivationRule"]
            lines.append("Share entry: IN THIS BUILD")
            lines.append("Bundle id: \(info["CFBundleIdentifier"] as? String ?? "missing")")
            lines.append("Bundle type: \(info["CFBundlePackageType"] as? String ?? "missing")")
            lines.append("Point: \(extensionInfo["NSExtensionPointIdentifier"] as? String ?? "missing")")
            lines.append("Class: \(extensionInfo["NSExtensionPrincipalClass"] as? String ?? "missing")")
            lines.append("Rule: \(ruleDescription(rule))")
            lines.append("Extension version: \(info["CFBundleShortVersionString"] as? String ?? "?") (\(info["CFBundleVersion"] as? String ?? "?"))")
        } else {
            lines.append("Share entry: NOT IN THIS BUILD")
            lines.append("This build carries no share extension at all, so no share sheet can list it.")
        }
        lines.append("App version: \(Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "?") (\(Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "?"))")
        let sheet = UIAlertController(title: "Lies Buster share check", message: lines.joined(separator: "\n"), preferredStyle: .alert)
        sheet.addAction(UIAlertAction(title: "OK", style: .default))
        present(sheet, animated: true)
    }

    // The activation rule as it is actually written.
    //
    // This check read the rule as a dictionary, which is what it used to be. The
    // rule is a predicate now — a string — so the cast failed, the rule came back
    // empty and the screen said "Reads text: missing" for every build ever made,
    // however correct the rule was. The app's own self-check was the thing
    // telling the person the share entry was broken. It now reads the value that
    // is there and says which form it is in, because a dictionary is the fault
    // itself: Apple ANDs its keys, so no share can ever satisfy one.
    private func ruleDescription(_ rule: Any?) -> String {
        if let predicate = rule as? String {
            let types = ["public.text", "public.url", "public.image", "public.data", "public.item"]
                .filter { predicate.contains($0) }
                .count
            return "predicate, \(predicate.count) characters, \(types) item types"
        }
        if let dictionary = rule as? [String: Any] {
            return "DICTIONARY of \(dictionary.count) keys - Apple ANDs these, so no share can match"
        }
        return "missing"
    }

    // The phone's own share sheet, opened from the page.
    private func presentShareSheet(_ text: String) {
        let sheet = UIActivityViewController(activityItems: [text], applicationActivities: nil)
        if let popover = sheet.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY - 40, width: 1, height: 1)
        }
        present(sheet, animated: true)
    }

    // One call from the page: resolve it with the store and answer in place.
    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
        // A Share tapped in the page: the phone's own share sheet, with the
        // message in it.
        if message.name == "lbShare" {
            guard let text = message.body as? String, !text.isEmpty else { return }
            presentShareSheet(text)
            return
        }

        // A reading the page built for paper: printed by the phone itself.
        if message.name == "lbPrint" {
            guard let html = message.body as? String, !html.isEmpty else { return }
            printBridge.print(html, from: self)
            return
        }

        // The keyboard's switch lives in the phone's own Settings. Opening that
        // page is all a public API allows — the keyboard list itself has no
        // link — so the analyser shows the path beside the button.
        if message.name == "lbKeyboard" {
            if let settings = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(settings, options: [:], completionHandler: nil)
            }
            return
        }

        guard message.name == "lbStore",
              let body = message.body as? String,
              let data = body.data(using: .utf8),
              let request = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            return
        }

        let id = request["id"] as? Int ?? 0
        let method = request["method"] as? String ?? ""
        let args = request["args"] as? [Any] ?? []

        if #available(iOS 15.0, *) {
            StoreBridge.shared.handle(method: method, args: args) { [weak self] ok, payload in
                DispatchQueue.main.async { self?.reply(id: id, ok: ok, payload: payload) }
            }
        } else {
            reply(id: id, ok: false, payload: ["message": "This device needs iOS 15 or later"])
        }
    }

    private func reply(id: Int, ok: Bool, payload: Any) {
        // Fragments allowed: the free-week answer is a bare true/false, and a
        // store that cannot answer sends NSNull. Without this, those replies
        // were dropped and the app believed no free week existed at all.
        let json = (try? JSONSerialization.data(withJSONObject: payload, options: [.fragmentsAllowed]))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "null"
        webView.evaluateJavaScript("window.__lbStoreReply(\(id), \(ok ? "true" : "false"), \(json))")
    }

    // A promoted purchase names a store product, not a plan: the page holds the
    // product-to-plan table, so it is handed the product and opens Plans itself.
    private func openPromo(_ productId: String) {
        pendingPromo = productId
        deliverPendingPromo()
    }

    private func deliverPendingPromo() {
        guard let productId = pendingPromo else { return }
        pendingPromo = nil
        let quoted = "\"" + productId
            .replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "\"", with: "\\\"") + "\""
        webView.evaluateJavaScript("window.__lbPromoIntent && window.__lbPromoIntent(\(quoted))") { [weak self] _, error in
            // No page yet — kept until the page finishes loading.
            if error != nil { self?.pendingPromo = productId }
        }
    }

    // If the custom domain refuses the connection, the platform address is
    // loaded instead: the build shows the current app either way. If THAT is
    // refused too — no signal, a captive portal, both hosts down — the screen
    // used to stay an empty web view with nothing said on it at all, which on a
    // phone is indistinguishable from the app being broken.
    func webView(_ webView: WKWebView,
                 didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        let cancelled = (error as NSError).code == NSURLErrorCancelled
        guard !cancelled else { return }
        if !loadedFallback {
            loadedFallback = true
            webView.load(URLRequest(url: fallbackURL))
            return
        }
        showUnreachable()
    }

    // iOS kills the process that runs the page when memory runs out. The app
    // keeps running, the web view goes white and stays white for ever, because
    // nothing was ever told to load again. Unhandled, that is a blank screen
    // with no crash and no message — the same face as every other failure here.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }

    // --------------------------------------------------- links and new windows

    // The hosts this app serves itself from. Anything else belongs to the phone.
    private func isOwnHost(_ url: URL) -> Bool {
        let host = (url.host ?? "").lowercased()
        return host == "liesbuster.com"
            || host == "www.liesbuster.com"
            || host == "realistic-verify-truth-pulse.base44.app"
    }

    // A link the page wants in a new window, or one that points somewhere else,
    // is handed to the phone instead of being dropped.
    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.allow)
            return
        }
        let scheme = (url.scheme ?? "").lowercased()
        // mailto:, tel:, itms-apps: — the phone owns these, a web view cannot.
        if scheme != "http" && scheme != "https" {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
            decisionHandler(.cancel)
            return
        }
        // A link TAPPED in the page that asks for a new window, or one that
        // points at another site, is opened outside. Checked on the action and
        // not on the frame alone: the app's own first load is a programmatic
        // navigation with no target frame either, and cancelling that would open
        // the whole app in Safari on launch.
        let tapped = navigationAction.navigationType == .linkActivated
        if tapped && (navigationAction.targetFrame == nil || !isOwnHost(url)) {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    // window.open from the page: the same hand-off. Returning nil is required —
    // this shell has one screen and never makes a second web view.
    func webView(_ webView: WKWebView,
                 createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction,
                 windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url {
            let scheme = (url.scheme ?? "").lowercased()
            if scheme == "http" || scheme == "https" {
                UIApplication.shared.open(url, options: [:], completionHandler: nil)
            }
        }
        return nil
    }

    // ------------------------------------------------------------ no connection

    // Both addresses refused, or the phone is offline. A web view says nothing at
    // all, so this says it and offers the one thing that helps.
    private func showUnreachable() {
        guard failedView == nil else { return }
        let panel = UIView(frame: view.bounds)
        panel.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        panel.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)

        let title = UILabel()
        title.text = "Can't reach Lies Buster"
        title.font = UIFont.systemFont(ofSize: 20, weight: .semibold)
        title.textColor = .white
        title.textAlignment = .center
        title.numberOfLines = 0

        let detail = UILabel()
        detail.text = "Check your connection, then try again."
        detail.font = UIFont.systemFont(ofSize: 15)
        detail.textColor = UIColor(white: 0.65, alpha: 1)
        detail.textAlignment = .center
        detail.numberOfLines = 0

        let retry = UIButton(type: .system)
        retry.setTitle("Try again", for: .normal)
        retry.titleLabel?.font = UIFont.systemFont(ofSize: 17, weight: .semibold)
        retry.setTitleColor(.black, for: .normal)
        retry.backgroundColor = UIColor(red: 0.76, green: 0.60, blue: 0.28, alpha: 1)
        retry.layer.cornerRadius = 12
        retry.addTarget(self, action: #selector(retryLoad), for: .touchUpInside)
        retry.translatesAutoresizingMaskIntoConstraints = false
        retry.heightAnchor.constraint(equalToConstant: 48).isActive = true
        retry.widthAnchor.constraint(equalToConstant: 170).isActive = true

        let stack = UIStackView(arrangedSubviews: [title, detail, retry])
        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 12
        stack.translatesAutoresizingMaskIntoConstraints = false
        panel.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.centerXAnchor.constraint(equalTo: panel.centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: panel.centerYAnchor),
            stack.leadingAnchor.constraint(greaterThanOrEqualTo: panel.leadingAnchor, constant: 32),
            stack.trailingAnchor.constraint(lessThanOrEqualTo: panel.trailingAnchor, constant: -32)
        ])
        view.addSubview(panel)
        failedView = panel
    }

    @objc private func retryLoad() {
        failedView?.removeFromSuperview()
        failedView = nil
        loadedFallback = false
        webView.load(URLRequest(url: liveURL))
    }

    private func clearUnreachable() {
        guard failedView != nil else { return }
        failedView?.removeFromSuperview()
        failedView = nil
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        clearUnreachable()
        deliverPendingPromo()
        deliverSharedText()
    }

    // Reads the text the share extension staged, clears it, and hands it to the
    // page. The page puts it in the message box and stops there: nothing is
    // analysed until the person taps Analyze.
    private func deliverSharedText() {
        guard !shareInFlight else { return }

        // A share the page never took is still on the device: the app was killed
        // mid-handoff, or the first load outlasted the retries. It is taken up
        // again here rather than lost, and only ever cleared once the page has
        // answered that it has the text.
        if lbPendingShareText == nil,
           let kept = UserDefaults.standard.string(forKey: lbPendingShareKey),
           !kept.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            lbPendingShareText = kept
        }

        // 1. The text the share link itself carried. This is the path that needs
        //    nothing granted in the developer portal: the message travels in the
        //    URL, so there is no shared container and no capability to get wrong.
        if let text = lbPendingShareText {
            lbPendingShareText = nil
            shareInFlight = true
            deliverShared(text, attempt: 0) { [weak self] taken in
                guard let self = self else { return }
                self.shareInFlight = false
                // The page has it now, so the copy kept on the device is
                // cleared. A share it never took stays there and is offered
                // again on the next launch instead of being lost.
                if taken { UserDefaults.standard.removeObject(forKey: lbPendingShareKey) }
                // A slow first load: kept for the next attempt, not lost — but
                // only when nothing newer has arrived. A second share that landed
                // during this handover was held by the in-flight guard, and
                // putting the older message back over it would throw the newer
                // one away.
                if !taken, lbPendingShareText == nil {
                    lbPendingShareText = text
                }
                // A share that arrived while this one was being handed over, or
                // this one after a newer share took its place. Nothing else would
                // pick it up: the app is already in front, so neither a page load
                // nor a return to the foreground follows, and the message would
                // sit in memory until the person happened to background the app.
                // Compared against the text just tried, so a page that never
                // answers cannot set this retrying for ever.
                if let next = lbPendingShareText, next != text {
                    self.deliverSharedText()
                }
            }
            return
        }

    }

    // The page answers true once it has taken the text; until then this asks
    // again, so a share is never lost to a slow first paint.
    private func deliverShared(_ text: String, attempt: Int, done: @escaping (Bool) -> Void) {
        // A cold start on a slow connection can take far longer than the ten
        // seconds this used to allow: the page had not defined the handoff yet,
        // the retries ran out, and the message sat staged until the app was
        // backgrounded and reopened. It now keeps asking for about 35 seconds.
        guard attempt < 100 else {
            done(false)
            return
        }
        guard let data = try? JSONSerialization.data(withJSONObject: [text]),
              let array = String(data: data, encoding: .utf8) else {
            done(false)
            return
        }
        // A JS array literal holds the text quoted and escaped exactly right;
        // dropping the brackets leaves the one quoted string.
        let quoted = String(array.dropFirst().dropLast())
        // Two ways in, tried in order.
        //
        // 1. The page's own handoff (window.__lbSharedText). It exists in a build
        //    that carries the share code, and it also moves the screen to the
        //    analyser.
        // 2. Filling the message box directly. The published site does not carry
        //    the handoff yet, so relying on it alone dropped every share: the
        //    page never answered true and the text was discarded after ten
        //    seconds. A React textarea ignores a plain value assignment, so the
        //    native setter is used and an input event dispatched — that is what
        //    makes React take the text as if it had been typed.
        let script = """
        (function(){
          try { if (window.__lbSharedText) { return !!window.__lbSharedText(\(quoted)); } } catch(e) {}
          try {
            var el = document.getElementById('message-text') || document.querySelector('textarea');
            if (!el) {
              if (location.pathname.indexOf('/analyze') === -1 && !window.__lbShareNav) {
                window.__lbShareNav = true;
                // The query string comes along: it carries ?native=1, which is
                // how the store build knows to follow the store's rules. A bare
                // '/analyze' reloaded the page without it.
                location.assign('/analyze' + location.search);
              }
              return false;
            }
            var proto = (window.HTMLTextAreaElement && el instanceof window.HTMLTextAreaElement)
              ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
            var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
            setter.call(el, \(quoted));
            el.dispatchEvent(new Event('input', { bubbles: true }));
            return true;
          } catch(e) { return false; }
        })()
        """
        webView.evaluateJavaScript(script) { [weak self] result, _ in
            if let taken = result as? Bool, taken {
                done(true)
                return
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
                self?.deliverShared(text, attempt: attempt + 1, done: done)
            }
        }
    }
}

// The App Store half of the bridge. Each purchase returns the transaction exactly
// as Apple signed it (a JWS); the server checks Apple's signature chain
// (base44/shared/appleReceipt.ts) before anything is unlocked.
@available(iOS 15.0, *)
final class StoreBridge {

    static let shared = StoreBridge()

    // Must match STORE_PRODUCTS in src/lib/iap.js and the auto-renewable
    // subscriptions in App Store Connect, in one subscription group.
    private let productIds = [
        "com.liesbuster.premium.weekly",
        "com.liesbuster.premium.monthly",
        "com.liesbuster.premium.yearly"
    ]

    private var updatesTask: Task<Void, Never>?
    private var promoTask: Task<Void, Never>?
    // Set by the screen: receives the product id a promoted purchase names.
    var onPromoIntent: ((String) -> Void)?

    // Renewals and purchases made on another device arrive here. Finishing them
    // is what stops StoreKit re-delivering the same transaction on every launch.
    func start() {
        updatesTask = Task {
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                }
            }
        }

        // A subscription tapped on the App Store's product page opens the app here
        // instead of starting a purchase on its own. The plan is handed to the
        // page, which opens Plans and buys it through the normal path.
        if #available(iOS 16.4, *) {
            promoTask = Task {
                for await intent in PurchaseIntent.intents {
                    // Newer StoreKit exposes the product as `id` (a Product.ID);
                    // `productId` was the older spelling and no longer exists.
                    let productId = intent.id
                    await MainActor.run { self.onPromoIntent?(productId) }
                    // This interface has no finish() on the intent: the page
                    // buys the plan through the normal purchase path.
                }
            }
        }
    }

    func handle(method: String, args: [Any], done: @escaping (Bool, Any) -> Void) {
        switch method {
        case "products":
            Task { await loadProducts(done) }
        case "purchase":
            guard let productId = args.first as? String else {
                done(false, ["message": "No plan was named"])
                return
            }
            // The member's own token, handed to StoreKit so Apple signs it into
            // the receipt. A build that sends none still buys.
            let accountToken = args.count > 1 ? (args[1] as? String ?? "") : ""
            Task { await purchase(productId, accountToken, done) }
        case "restore":
            Task { await restore(done) }
        case "introOfferEligible":
            guard let productId = args.first as? String else {
                done(true, NSNull())
                return
            }
            Task { await introOfferEligible(productId, done) }
        default:
            done(false, ["message": "Unknown store method"])
        }
    }

    private func loadProducts(_ done: @escaping (Bool, Any) -> Void) async {
        do {
            let products = try await Product.products(for: productIds)
            let list: [[String: Any]] = products.map { ["id": $0.id, "displayPrice": $0.displayPrice] }
            done(true, list)
        } catch {
            done(false, ["message": error.localizedDescription])
        }
    }

    private func purchase(_ productId: String, _ accountToken: String, _ done: @escaping (Bool, Any) -> Void) async {
        do {
            guard let product = try await Product.products(for: [productId]).first else {
                done(false, ["message": "That plan is not available in the store"])
                return
            }
            // Ties the transaction to the member buying it: Apple signs this
            // token into the receipt, and the server refuses a receipt that
            // carries somebody else's.
            var options: Set<Product.PurchaseOption> = []
            if let uuid = UUID(uuidString: accountToken) {
                options.insert(.appAccountToken(uuid))
            }
            let result = try await product.purchase(options: options)
            switch result {
            case .success(let verification):
                switch verification {
                case .verified(let transaction):
                    await transaction.finish()
                    done(true, ["jws": verification.jwsRepresentation])
                case .unverified:
                    done(false, ["message": "The store could not verify that purchase"])
                }
            case .userCancelled:
                // Backing out of the App Store sheet is not a failure.
                done(true, ["cancelled": true])
            case .pending:
                done(true, ["pending": true])
            @unknown default:
                done(false, ["message": "The store could not complete that purchase"])
            }
        } catch {
            done(false, ["message": error.localizedDescription])
        }
    }

    // Everything this Apple account is currently entitled to. Each one is sent to
    // the server, which checks it with Apple before granting anything.
    private func restore(_ done: @escaping (Bool, Any) -> Void) async {
        try? await AppStore.sync()
        var transactions: [[String: Any]] = []
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result, transaction.revocationDate == nil {
                transactions.append(["jws": result.jwsRepresentation])
            }
        }
        done(true, transactions)
    }

    private func introOfferEligible(_ productId: String, _ done: @escaping (Bool, Any) -> Void) async {
        do {
            guard let product = try await Product.products(for: [productId]).first,
                  let subscription = product.subscription else {
                done(true, NSNull())
                return
            }
            done(true, await subscription.isEligibleForIntroOffer)
        } catch {
            done(true, NSNull())
        }
    }
}

// Prints a document the app itself built.
//
// The four print modules — a natal chart, a full moon, a synastry, a twin flames
// reading — compose a complete print-ready page and hand it here. A web view has
// no window.open, so that page had nowhere to go and the person was told to
// allow popups in an app with no such setting.
//
// The HTML is laid out in an off-screen web view first: the print controller
// prints a laid-out page, not a string. The view is held until the sheet closes,
// because the controller only borrows the view it is handed.
final class PrintBridge: NSObject, WKNavigationDelegate {

    private var sheetView: WKWebView?
    private var host: UIViewController?
    private var printed = false

    func print(_ html: String, from host: UIViewController) {
        self.host = host
        printed = false
        // A4 at 72 dpi, which is the shape the print sheet lays out against.
        let view = WKWebView(frame: CGRect(x: 0, y: 0, width: 595, height: 842))
        view.navigationDelegate = self
        sheetView = view
        view.loadHTMLString(html, baseURL: nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard !printed, let host = host else { return }
        printed = true
        let info = UIPrintInfo.printInfo()
        info.outputType = .general
        info.jobName = "Lies Buster"
        let controller = UIPrintInteractionController.shared
        controller.printInfo = info
        controller.printFormatter = webView.viewPrintFormatter()
        // Presented from a rect rather than from the controller alone: on an iPad
        // the print sheet is a popover and needs something to point at, and
        // without a source it does not appear at all.
        controller.present(
            from: CGRect(x: host.view.bounds.midX, y: host.view.bounds.maxY - 60, width: 1, height: 1),
            in: host.view,
            animated: true
        ) { [weak self] _, _, _ in
            self?.sheetView = nil
            self?.host = nil
        }
    }

    // A page that cannot be laid out must not leave the bridge holding a view
    // for ever: the next reading would then be printed from the broken one.
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        sheetView = nil
        host = nil
    }
}