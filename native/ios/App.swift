import UIKit
import WebKit
import StoreKit

// The iOS shell for Lies Buster: a full-screen WKWebView showing the live app,
// plus the App Store bridge the web app already waits for (window.LiesBusterStore,
// see src/lib/iap.js).
//
// Deliberately ONE file. It is copied into the Xcode project by hand, so there is
// no bundle resource to add and no file to forget. The JavaScript it injects is
// the iOS copy of native/bridge.js — keep the two in step if either changes.
//
// Nothing here can grant a membership on its own: every purchase is a JWS that
// the server checks with Apple before anything is unlocked.

// Posted when the app is asked to open by the share extension: the text is
// already staged, so this only tells the screen to pick it up.
extension Notification.Name {
    static let lbSharedTextReady = Notification.Name("lbSharedTextReady")
}

// The message a share link carried, if it carried one. The share extension puts
// it in the link itself, so nothing has to be shared between the two bundles and
// no capability has to be granted for the extension to be registered at all.
// Written where the URL arrives and read once by the screen.
var lbPendingShareText: String?

func lbCaptureSharedText(from url: URL) {
    guard url.scheme == "liesbuster" else { return }
    guard let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems,
          let text = items.first(where: { $0.name == "text" })?.value,
          !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
    lbPendingShareText = text
}

// @main makes this the app's entry point, so the project needs no other file.
// It is also the scene delegate, so the window is made whether or not the
// project's Info.plist declares a scene manifest.
@main
final class AppDelegate: UIResponder, UIApplicationDelegate, UISceneDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        if #available(iOS 15.0, *) {
            // Starts listening for renewals and purchases made elsewhere.
            StoreBridge.shared.start()
        }

        // When no scene manifest is present the window is made here instead.
        if Bundle.main.object(forInfoDictionaryKey: "UIApplicationSceneManifest") == nil {
            window = UIWindow(frame: UIScreen.main.bounds)
            window?.rootViewController = WebViewController()
            window?.makeKeyAndVisible()

            // A cold launch from the share extension carries the URL here, not in
            // openURLContexts: that only fires for a scene that already exists.
            // The text is already staged, so this only says it is waiting — and
            // the app also picks it up on becoming active, which is why a share
            // survives even if this is never reached.
            if let url = launchOptions?[.url] as? URL, url.scheme == "liesbuster" {
                lbCaptureSharedText(from: url)
                NotificationCenter.default.post(name: .lbSharedTextReady, object: nil)
            }
        }
        return true
    }

    // Opened by the share extension. This is the handler that was MISSING, and
    // it is the one this build actually uses: the app's Info.plist declares no
    // scene manifest, so the app runs in the older, non-scene mode, where iOS
    // hands an incoming link to application(_:open:options:) and never to
    // scene(_:openURLContexts:). Without this, tapping "Open Lies Buster" in the
    // extension launched the app and threw the message away — the only thing
    // that saved it was the clipboard, which needs 20 characters, a space, and
    // a fresh copy. The message now arrives the moment the link does.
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
        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = WebViewController()
        window?.makeKeyAndVisible()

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
final class WebViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {

    private var webView: WKWebView!
    // A promotion tapped in the App Store can arrive before the page exists, so
    // it waits here until the page reports that it has loaded.
    private var pendingPromo: String?

    // The public address of the app. Change it here if the domain changes.
    private let liveURL = URL(string: "https://liesbuster.com/?native=1")!

    // The platform address behind that domain, serving the same published app.
    // Used only if the custom domain cannot be reached, so the store build can
    // never open onto a blank white screen during review.
    private let fallbackURL = URL(string: "https://realistic-verify-truth-pulse.base44.app/?native=1")!
    private var loadedFallback = false

    // Set while a staged share is being handed over, so the app becoming active
    // again mid-delivery never hands the same message over twice.
    private var shareInFlight = false
    // When a share was last taken by the page. The clipboard hand-over below
    // must not overwrite it with whatever else happened to be copied.
    private var lastShareDeliveredAt: Date?

    // The last text copied from another app that was handed to the page, so the
    // same message is not offered again every time the app comes to the front.
    private var lastCopiedText = ""

    // The pasteboard's change counter. Reading the counter asks the person for
    // nothing; reading the text itself raises the system's "Allow Paste"
    // question. So the counter is checked first, and a moment where nothing has
    // been copied since the last look never touches the clipboard at all: the
    // question now appears only when there is genuinely something new to offer,
    // instead of on every launch. Starts at -1 so the first look of a session
    // always happens, which is what makes copy-in-another-app then open-the-app
    // work from a cold start.
    private var lastPasteboardChangeCount = -1

    // A share problem found while the view is still loading cannot be presented
    // yet: presenting from viewDidLoad is dropped without a word, which is why
    // the one screen that would have named the fault never appeared. It is held
    // here and shown the moment the view is actually on screen.
    private var pendingShareProblem: (title: String, message: String)?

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
        purchase: function (productId) { return call("purchase", [productId]); },
        restore: function () { return call("restore"); },
        introOfferEligible: function (productId) { return call("introOfferEligible", [productId]); }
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
        controller.addUserScript(
            WKUserScript(source: bridgeScript, injectionTime: .atDocumentStart, forMainFrameOnly: false)
        )

        webView = WKWebView(frame: view.bounds, configuration: configuration)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.allowsBackForwardNavigationGestures = true
        webView.navigationDelegate = self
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
            self?.deliverCopiedText()
        }

        webView.load(URLRequest(url: liveURL))

        // A build made without its share extension behaves exactly like a
        // broken one on the phone: the entry is simply absent from every share
        // menu, and nothing on the device says why. The app checks its own
        // bundle and says so, so that question is answered here instead of
        // guessed at from a screen that shows nothing.
        auditShareExtension()
    }

    // Every key iOS reads before it will list an entry in a share sheet, checked
    // on the copy that is actually installed on this phone.
    //
    // iOS reports none of these faults. The app installs, launches, takes
    // payments and appears in no share menu, with no error on the Mac and
    // nothing on the device. Reading its own bundle is the only way the phone
    // can answer the question the developer portal and the build log both leave
    // open, so it does, and it names the first fault it finds.
    private func auditShareExtension() {
        guard let appex = Bundle.main.builtInPlugInsURL?
                .appendingPathComponent("ShareExtension.appex"),
              FileManager.default.fileExists(atPath: appex.path) else {
            presentShareProblem(
                title: "No share entry in this build",
                message: "This build carries no share extension at all, so no share menu can list Lies Buster. Copy a message and open the app: it will be waiting in the box."
            )
            return
        }

        guard let info = Bundle(url: appex)?.infoDictionary else {
            presentShareProblem(
                title: "The share entry cannot be read",
                message: "The extension is in this build but its settings cannot be read, so iOS cannot load it."
            )
            return
        }

        func text(_ key: String) -> String {
            (info[key] as? String)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        }

        // 1. The bundle type. Anything but XPC! and iOS refuses to load it.
        let packageType = text("CFBundlePackageType")
        if packageType != "XPC!" {
            presentShareProblem(
                title: "The share entry has the wrong bundle type",
                message: "It is '\(packageType.isEmpty ? "missing" : packageType)' and iOS only loads an extension whose bundle type is XPC!. That is a packaging fault."
            )
            return
        }

        let extensionInfo = info["NSExtension"] as? [String: Any] ?? [:]

        // 2. It has to be a share-sheet extension, not some other kind.
        let point = (extensionInfo["NSExtensionPointIdentifier"] as? String ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        if point != "com.apple.share-services" {
            presentShareProblem(
                title: "The share entry is not a share entry",
                message: "Its extension point is '\(point.isEmpty ? "missing" : point)' instead of com.apple.share-services, so it can never be listed in a share menu."
            )
            return
        }

        // 3. A screen for iOS to launch. A Swift class needs its module in front.
        let principal = (extensionInfo["NSExtensionPrincipalClass"] as? String ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        if !principal.contains(".") {
            presentShareProblem(
                title: "The share entry names no screen to open",
                message: "Its principal class is '\(principal.isEmpty ? "missing" : principal)'. iOS needs the class name with its module in front, or it cannot launch the extension."
            )
            return
        }

        // 4. The rule that decides whether the entry is shown for a message.
        let attributes = extensionInfo["NSExtensionAttributes"] as? [String: Any] ?? [:]
        let rule = attributes["NSExtensionActivationRule"] as? [String: Any] ?? [:]
        let supportsText = (rule["NSExtensionActivationSupportsText"] as? Bool) ?? false
        if !supportsText {
            presentShareProblem(
                title: "The share entry ignores messages",
                message: "It does not declare NSExtensionActivationSupportsText, so a shared message matches nothing and the entry is never shown for the one thing this app reads."
            )
            return
        }

        // 5. iOS only registers an extension whose bundle id extends its app's.
        let appID = Bundle.main.bundleIdentifier ?? ""
        let appexID = text("CFBundleIdentifier")
        if !appID.isEmpty && !appexID.hasPrefix(appID + ".") {
            presentShareProblem(
                title: "The share entry belongs to another app",
                message: "Its bundle id is '\(appexID)' and the app's is '\(appID)'. iOS only registers an extension whose bundle id starts with its host app's."
            )
            return
        }

        // 6. Versions must match the app exactly, or iOS ignores the extension.
        let appVersion = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        let appBuild = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
        let extVersion = text("CFBundleShortVersionString")
        let extBuild = text("CFBundleVersion")
        if extVersion != appVersion || extBuild != appBuild {
            presentShareProblem(
                title: "The share entry is out of step",
                message: "The extension is \(extVersion) (\(extBuild)) but the app is \(appVersion) (\(appBuild)). iOS ignores a share entry whose version differs from its app's, so it never appears in a share menu."
            )
        }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        guard let problem = pendingShareProblem else { return }
        pendingShareProblem = nil
        presentShareProblem(title: problem.title, message: problem.message)
    }

    private func presentShareProblem(title: String, message: String) {
        // Called while the view is still loading, where the view is not yet in a
        // window and a presentation is silently dropped. Held until it is shown.
        guard view.window != nil else {
            pendingShareProblem = (title, message)
            return
        }
        let sheet = UIAlertController(title: title, message: message, preferredStyle: .alert)
        sheet.addAction(UIAlertAction(title: "OK", style: .default))
        present(sheet, animated: true)
    }

    // One call from the page: resolve it with the store and answer in place.
    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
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
    // loaded instead: the build shows the current app either way.
    func webView(_ webView: WKWebView,
                 didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        let cancelled = (error as NSError).code == NSURLErrorCancelled
        guard !cancelled, !loadedFallback else { return }
        loadedFallback = true
        webView.load(URLRequest(url: fallbackURL))
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        deliverPendingPromo()
        deliverSharedText()
        // The first launch has a page only now, so the message copied before the
        // app opened is offered here as well.
        deliverCopiedText()
    }

    // Reads the text the share extension staged, clears it, and hands it to the
    // page. The page puts it in the message box and stops there: nothing is
    // analysed until the person taps Analyze.
    private func deliverSharedText() {
        guard !shareInFlight else { return }

        // 1. The text the share link itself carried. This is the path that needs
        //    nothing granted in the developer portal: the message travels in the
        //    URL, so there is no shared container and no capability to get wrong.
        if let text = lbPendingShareText {
            lbPendingShareText = nil
            shareInFlight = true
            deliverShared(text, attempt: 0) { [weak self] taken in
                self?.shareInFlight = false
                if taken {
                    self?.lastShareDeliveredAt = Date()
                } else {
                    // A slow first load: kept for the next attempt, not lost.
                    lbPendingShareText = text
                }
            }
            return
        }

    }

    // A message copied in another app — Messages, Mail, WhatsApp, Instagram,
    // Facebook — is put in the box the moment Lies Buster comes to the front.
    //
    // iOS gives no app a way into those apps' own long-press menus: the share
    // sheet is the only door Apple opens, and that one needs the extension
    // inside the build. Copying is the route that works from all of them, on
    // whatever build is already on the phone. Nothing is analysed here: the text
    // waits in the box until Analyze is tapped.
    private func deliverCopiedText() {
        // A share that was just handed over owns the message box: filling it
        // from the clipboard a moment later would replace the very message the
        // person shared with whatever else happened to be copied.
        if shareInFlight { return }
        if let at = lastShareDeliveredAt, Date().timeIntervalSince(at) < 20 { return }
        // Nothing has been copied since the last look: the clipboard is left
        // alone, so a launch that was never about pasting raises no question.
        // The counter is marked seen before the read, so a message the person
        // declines to paste is not asked about again.
        let changeCount = UIPasteboard.general.changeCount
        if changeCount == lastPasteboardChangeCount { return }
        lastPasteboardChangeCount = changeCount
        guard UIPasteboard.general.hasStrings,
              let text = UIPasteboard.general.string,
              // A password, a code or a single word is not a message: only
              // prose long enough to read is taken.
              text.count >= 20,
              text.contains(" "),
              text != lastCopiedText else { return }
        // Remembered only once the page has actually taken it, so a slow first
        // load does not swallow the copied message.
        deliverShared(text, attempt: 0) { [weak self] taken in
            if taken { self?.lastCopiedText = text }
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
                location.assign('/analyze');
              }
              return false;
            }
            var proto = (window.HTMLTextAreaElement && el instanceof window.HTMLTextAreaElement)
              ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
            var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
            setter.call(el, \(quoted));
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.focus();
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
            Task { await purchase(productId, done) }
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

    private func purchase(_ productId: String, _ done: @escaping (Bool, Any) -> Void) async {
        do {
            guard let product = try await Product.products(for: [productId]).first else {
                done(false, ["message": "That plan is not available in the store"])
                return
            }
            let result = try await product.purchase()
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