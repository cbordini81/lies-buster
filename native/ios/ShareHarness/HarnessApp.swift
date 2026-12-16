import UIKit

// The share sheet, opened by an app whose only job is to open it.
//
// A share sheet is only ever presented by an app, and Safari can no longer do it
// for a test: on iOS 26 its toolbar exposes no share control to automation — only
// the page menu and reload are reachable, everything else disabled and a fraction
// of a pixel wide — so a test that goes through Safari never reaches the sheet at
// all, and the failure it prints reads exactly like an app missing from every
// share sheet.
//
// This app presents the same UIActivityViewController UIKit presents everywhere,
// carrying the same text, so a machine can open the sheet and tap the entry on any
// runtime. It is never embedded in the app, never in an archiving scheme and never
// uploaded: it exists for the simulator run only.
@main
final class HarnessAppDelegate: UIResponder, UIApplicationDelegate {

    func application(_ application: UIApplication,
                     configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let configuration = UISceneConfiguration(name: "Default Configuration", sessionRole: session.role)
        configuration.delegateClass = HarnessSceneDelegate.self
        return configuration
    }
}

final class HarnessSceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        window.rootViewController = HarnessViewController()
        window.makeKeyAndVisible()
        self.window = window
    }
}

final class HarnessViewController: UIViewController {

    // The words the sheet carries. The test hands its own in, so the same string
    // is asserted at both ends: what the sheet shared and what the app received.
    private var shareText: String {
        ProcessInfo.processInfo.environment["HARNESS_TEXT"]
            ?? "Lies Buster harness: I was at the gym all evening, I promise."
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground

        let button = UIButton(type: .system)
        button.setTitle("Share a message", for: .normal)
        button.titleLabel?.font = .systemFont(ofSize: 18, weight: .semibold)
        // Named so the test can find it by identifier rather than by its wording,
        // which may be translated later.
        button.accessibilityIdentifier = "shareMessage"
        button.addTarget(self, action: #selector(openSheet), for: .touchUpInside)
        button.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(button)
        NSLayoutConstraint.activate([
            button.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            button.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])
    }

    @objc private func openSheet() {
        let sheet = UIActivityViewController(activityItems: [shareText], applicationActivities: nil)
        // On iPad a share sheet is a popover and needs an anchor, or presenting it
        // raises instead of opening.
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect =
            CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        present(sheet, animated: false)
    }
}