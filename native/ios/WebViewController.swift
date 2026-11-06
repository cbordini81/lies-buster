import UIKit
import WebKit

// The iOS shell: a full-screen WKWebView showing the live app, plus the bridge
// script injected before the page loads.
//
// The address carries ?native=1 on purpose. That is the app telling itself, for
// certain and before any user-agent guessing, that it is the store build, so no
// web checkout can ever be reached from inside the app.
final class WebViewController: UIViewController, WKScriptMessageHandler {

    private var webView: WKWebView!

    // The public address of the app. Change it here if the custom domain changes.
    private let liveURL = URL(string: "https://liesbuster.com/?native=1")!

    override func viewDidLoad() {
        super.viewDidLoad()

        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []

        let controller = configuration.userContentController
        controller.add(self, name: "lbStore")

        // bridge.js is added to the app target as a bundle resource.
        if let path = Bundle.main.path(forResource: "bridge", ofType: "js"),
           let source = try? String(contentsOfFile: path, encoding: .utf8) {
            controller.addUserScript(
                WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: false)
            )
        }

        webView = WKWebView(frame: view.bounds, configuration: configuration)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.allowsBackForwardNavigationGestures = true
        view.addSubview(webView)

        webView.load(URLRequest(url: liveURL))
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
        let json = (try? JSONSerialization.data(withJSONObject: payload))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
        webView.evaluateJavaScript("window.__lbStoreReply(\(id), \(ok ? "true" : "false"), \(json))")
    }
}