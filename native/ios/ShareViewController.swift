import UIKit
import UniformTypeIdentifiers

// The iOS share sheet entry: "Share to Lies Buster".
//
// iOS gives an extension a small screen and no way to run the app's own code, so
// this screen does two things and nothing else: it shows the text that would be
// read, and, when the person confirms, it stages that text where the app can
// find it and opens the app.
//
// It never analyses anything. The app opens with the message already in the box
// and the person taps Analyze there, so the analysis, the free allowance and a
// membership are all decided in exactly one place.
//
// The staged text goes into the App Group both targets share. The app reads it
// the moment it becomes active and clears it, so nothing is left behind if the
// app cannot be opened straight away.
final class ShareViewController: UIViewController {

    // Must match SHARE_GROUP_ID / SHARE_TEXT_KEY in App.swift, and the App Group
    // added to both targets in Xcode.
    private let groupId = "group.com.liesbuster.app"
    private let textKey = "lb_shared_text"

    private var sharedText: String?

    private let titleLabel = UILabel()
    private let preview = UITextView()
    private let analyzeButton = UIButton(type: .system)
    private let cancelButton = UIButton(type: .system)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)
        buildLayout()
        loadSharedText()
    }

    private func buildLayout() {
        titleLabel.text = "Read this with Lies Buster"
        titleLabel.textColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        titleLabel.font = .systemFont(ofSize: 20, weight: .semibold)
        titleLabel.numberOfLines = 2
        titleLabel.translatesAutoresizingMaskIntoConstraints = false

        preview.isEditable = false
        preview.isSelectable = true
        preview.backgroundColor = UIColor(white: 0.11, alpha: 1)
        preview.textColor = UIColor(white: 0.92, alpha: 1)
        preview.font = .systemFont(ofSize: 15)
        preview.layer.cornerRadius = 14
        preview.textContainerInset = UIEdgeInsets(top: 14, left: 12, bottom: 14, right: 12)
        preview.text = "Reading the shared text…"
        preview.translatesAutoresizingMaskIntoConstraints = false

        analyzeButton.setTitle("Open Lies Buster", for: .normal)
        analyzeButton.setTitleColor(.black, for: .normal)
        analyzeButton.titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)
        analyzeButton.backgroundColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        analyzeButton.layer.cornerRadius = 14
        analyzeButton.heightAnchor.constraint(equalToConstant: 52).isActive = true
        analyzeButton.addTarget(self, action: #selector(openApp), for: .touchUpInside)
        analyzeButton.translatesAutoresizingMaskIntoConstraints = false

        cancelButton.setTitle("Cancel", for: .normal)
        cancelButton.setTitleColor(UIColor(white: 0.6, alpha: 1), for: .normal)
        cancelButton.titleLabel?.font = .systemFont(ofSize: 16)
        cancelButton.addTarget(self, action: #selector(cancel), for: .touchUpInside)
        cancelButton.translatesAutoresizingMaskIntoConstraints = false

        let stack = UIStackView(arrangedSubviews: [titleLabel, preview, analyzeButton, cancelButton])
        stack.axis = .vertical
        stack.spacing = 16
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            stack.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            stack.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 24),
            stack.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -20),
            preview.heightAnchor.constraint(greaterThanOrEqualToConstant: 180)
        ])
    }

    // Whatever text the sharing app offered. The first plain-text item wins; an
    // item that is not text at all is ignored rather than guessed at.
    private func loadSharedText() {
        let items = (extensionContext?.inputItems as? [NSExtensionItem]) ?? []
        for item in items {
            for provider in item.attachments ?? [] {
                guard provider.hasItemConformingToTypeIdentifier(UTType.plainText.identifier) else { continue }
                provider.loadItem(forTypeIdentifier: UTType.plainText.identifier, options: nil) { [weak self] item, _ in
                    guard let self else { return }
                    var text: String?
                    if let value = item as? String {
                        text = value
                    } else if let data = item as? Data {
                        text = String(data: data, encoding: .utf8)
                    }
                    guard let found = text, !found.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
                    DispatchQueue.main.async {
                        self.sharedText = found
                        self.preview.text = found
                        self.analyzeButton.isEnabled = true
                    }
                }
                return
            }
        }
        // Nothing readable was offered: say so instead of opening an empty box.
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in
            guard let self, self.sharedText == nil else { return }
            self.preview.text = "This item has no text to read."
            self.analyzeButton.isEnabled = false
            self.analyzeButton.alpha = 0.5
        }
    }

    // The confirmed text is staged first, then the app is asked for. If it cannot
    // be opened from here, the text is still waiting and the app takes it up the
    // next time it becomes active — nothing the person shared is lost.
    @objc private func openApp() {
        guard let text = sharedText else { return }
        UserDefaults(suiteName: groupId)?.set(text, forKey: textKey)

        if let url = URL(string: "liesbuster://share"), openHostApp(url) {
            extensionContext?.completeRequest(returningItems: [], completionHandler: nil)
            return
        }
        extensionContext?.completeRequest(returningItems: [], completionHandler: nil)
    }

    // An app extension has no documented way to launch its own app, so the app
    // is asked through the responder chain. A build that refuses simply falls
    // back to the staged text, which the app picks up when it is opened.
    private func openHostApp(_ url: URL) -> Bool {
        let selector = NSSelectorFromString("openURL:")
        var responder: UIResponder? = self
        while let current = responder {
            if current.responds(to: selector) {
                current.perform(selector, with: url)
                return true
            }
            responder = current.next
        }
        return false
    }

    @objc private func cancel() {
        extensionContext?.cancelRequest(withError: NSError(domain: "LiesBuster", code: 0))
    }
}