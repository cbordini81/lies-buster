import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        if #available(iOS 15.0, *) {
            // Starts listening for renewals and purchases made elsewhere.
            StoreBridge.shared.start()
        }

        // A project made from the SwiftUI template generates a scene manifest.
        // When one is present the system calls scene(_:willConnectTo:) instead,
        // and the window is made there.
        if Bundle.main.object(forInfoDictionaryKey: "UIApplicationSceneManifest") == nil {
            window = UIWindow(frame: UIScreen.main.bounds)
            window?.rootViewController = WebViewController()
            window?.makeKeyAndVisible()
        }
        return true
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        UISceneConfiguration(name: "Default Configuration", sessionRole: connectingSceneSession.role)
    }

    func scene(_ scene: UIScene,
               willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = WebViewController()
        window?.makeKeyAndVisible()
    }
}