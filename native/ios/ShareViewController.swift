import UIKit
import UniformTypeIdentifiers

// The iOS share sheet entry: "Share to Lies Buster".
//
// iOS gives an extension a small screen and no way to run the app's own code, so
// this screen does two things and nothing else: it shows the text that would be
// read, and, when the person confirms, it stages that text where the app can
// find it and asks the app to open.
//
// It never analyses anything. The app opens with the message already in the box
// and the person taps Analyze there, so the analysis, the free allowance and a
// membership are all decided in exactly one place.
//
// The staged text goes into the App Group both targets share. That write is the
// part that has to be certain, so it is read back before anything else happens:
// an App Group that was never enabled in the developer portal makes
// UserDefaults(suiteName:) return nil, and without this check the screen would
// cheerfully say "opening" while the message went nowhere. When the write cannot
// be confirmed the person is told plainly instead of being left waiting.
//
// Opening the app is then attempted three ways, in order, and the last of them
// cannot fail: the text is already staged, so the app picks it up the next time
// it becomes active (see deliverSharedText in App.swift). That is why a share is
// never lost even if iOS refuses to launch the app from here.
final class ShareViewController: UIViewController {

    // Must match SHARE_GROUP_ID / SHARE_TEXT_KEY in App.swift, and the App Group
    // enabled on BOTH targets in the Apple developer portal.
    private let groupId = "group.com.liesbuster.app"
    private let textKey = "lb_shared_text"

    // Must match CFBundleURLSchemes in project.yml.
    private let appURL = URL(string: "liesbuster://share")!

    private var sharedText: String?
    private var isOpening = false

    private let titleLabel = UILabel()
    private let preview = UITextView()
    private let statusLabel = UILabel()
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

        // Says what actually happened, so the person is never guessing. Hidden
        // until there is something true to say.
        statusLabel.textColor = UIColor(white: 0.65, alpha: 1)
        statusLabel.font = .systemFont(ofSize: 13)
        statusLabel.numberOfLines = 0
        statusLabel.isHidden = true
        statusLabel.translatesAutoresizingMaskIntoConstraints = false

        analyzeButton.setTitle("Open Lies Buster", for: .normal)
        analyzeButton.setTitleColor(.black, for: .normal)
        analyzeButton.titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)
        analyzeButton.backgroundColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        analyzeButton.layer.cornerRadius = 14
        analyzeButton.heightAnchor.constraint(equalToConstant: 52).isActive = true
        // Nothing to hand over yet: a live button here would open an empty box.
        analyzeButton.isEnabled = false
        analyzeButton.alpha = 0.5
        analyzeButton.addTarget(self, action: #selector(openApp), for: .touchUpInside)
        analyzeButton.translatesAutoresizingMaskIntoConstraints = false

        cancelButton.setTitle("Cancel", for: .normal)
        cancelButton.setTitleColor(UIColor(white: 0.6, alpha: 1), for: .normal)
        cancelButton.titleLabel?.font = .systemFont(ofSize: 16)
        cancelButton.addTarget(self, action: #selector(cancel), for: .touchUpInside)
        cancelButton.translatesAutoresizingMaskIntoConstraints = false

        let stack = UIStackView(arrangedSubviews: [titleLabel, preview, statusLabel, analyzeButton, cancelButton])
        stack.axis = .vertical
        stack.spacing = 16
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            stack.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            stack.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 24),
            stack.bottomAnchor.constraint(lessThanOrEqualTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -20),
            preview.heightAnchor.constraint(greaterThanOrEqualToConstant: 160)
        ])
    }

    // ------------------------------------------------------------ reading it in

    // The first attachment that is any kind of plain text. Checked by
    // conformance rather than by one exact identifier, because apps share text
    // as public.plain-text, public.utf8-plain-text and public.text
    // interchangeably and an exact match silently finds nothing for two of them.
    private func textProvider() -> (NSItemProvider, String)? {
        let items = (extensionContext?.inputItems as? [NSExtensionItem]) ?? []
        let providers = items.flatMap { $0.attachments ?? [] }
        // A message shared from Messages, WhatsApp, Mail or Instagram arrives as
        // plain text, so that is looked for first.
        for provider in providers {
            if let identifier = provider.registeredTypeIdentifiers.first(where: {
                UTType($0)?.conforms(to: .plainText) == true
            }) {
                return (provider, identifier)
            }
        }
        // A page or a link shared from Safari, Chrome or a link preview carries
        // a URL and no text at all. Without this the entry appears for it and
        // then says there is nothing to read.
        for provider in providers {
            if let identifier = provider.registeredTypeIdentifiers.first(where: {
                UTType($0)?.conforms(to: .url) == true
            }) {
                return (provider, identifier)
            }
        }
        return nil
    }

    private func loadSharedText() {
        guard let (provider, identifier) = textProvider() else {
            // Several apps — WhatsApp, Instagram, most browsers — attach no text
            // item at all: they put the message in the extension item's own
            // content text instead. Without this, a share from them arrives as
            // "This item has no text to read", which is the one way this screen
            // could look broken while working perfectly elsewhere.
            let items = (extensionContext?.inputItems as? [NSExtensionItem]) ?? []
            let inline = items
                .compactMap { $0.attributedContentText?.string }
                .first { !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
            accept(inline)
            return
        }
        provider.loadItem(forTypeIdentifier: identifier, options: nil) { [weak self] item, _ in
            var found: String?
            if let value = item as? String {
                found = value
            } else if let data = item as? Data {
                found = String(data: data, encoding: .utf8)
            } else if let url = item as? URL {
                // A file is read; a link is handed over as the link itself.
                found = url.isFileURL
                    ? (try? String(contentsOf: url, encoding: .utf8))
                    : url.absoluteString
            }
            DispatchQueue.main.async { self?.accept(found) }
        }
    }

    private func accept(_ text: String?) {
        guard let found = text, !found.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            preview.text = "This item has no text to read."
            statusLabel.text = "Lies Buster reads messages, not pictures or files."
            statusLabel.isHidden = false
            analyzeButton.isEnabled = false
            analyzeButton.alpha = 0.5
            return
        }
        sharedText = found
        preview.text = found
        analyzeButton.isEnabled = true
        analyzeButton.alpha = 1
    }

    // ------------------------------------------------------------- handing over

    // Writes the text where the app reads it, and confirms it is really there.
    // Returns false when the App Group is missing or unwritable, which is the one
    // failure that used to be invisible.
    private func stage(_ text: String) -> Bool {
        guard let defaults = UserDefaults(suiteName: groupId) else { return false }
        defaults.set(text, forKey: textKey)
        // An extension can be terminated the moment its screen closes, so the
        // write is flushed now rather than whenever the system gets to it.
        defaults.synchronize()
        return defaults.string(forKey: textKey) == text
    }

    @objc private func openApp() {
        guard let text = sharedText, !isOpening else { return }
        isOpening = true
        analyzeButton.isEnabled = false
        analyzeButton.setTitle("Opening…", for: .normal)

        guard stage(text) else {
            isOpening = false
            analyzeButton.isEnabled = true
            analyzeButton.setTitle("Open Lies Buster", for: .normal)
            alert(
                title: "Lies Buster can't receive this",
                message: "The message could not be handed over. Please reinstall Lies Buster from the App Store, then try sharing again.",
                then: { [weak self] in self?.cancel() }
            )
            return
        }

        // 1. The extension API. Documented, and the right call where it works.
        if let context = extensionContext {
            context.open(appURL) { [weak self] opened in
                DispatchQueue.main.async {
                    guard let self else { return }
                    if opened {
                        self.finish()
                    } else {
                        self.openFallbacks()
                    }
                }
            }
            return
        }
        openFallbacks()
    }

    // 2. The responder chain, for the versions where the API above declines.
    // 3. Neither worked: the text is staged, so say so and let the person open
    //    the app themselves — it will already be in the box.
    private func openFallbacks() {
        if openViaResponderChain(appURL) {
            finish()
            return
        }
        isOpening = false
        analyzeButton.isEnabled = true
        analyzeButton.setTitle("Open Lies Buster", for: .normal)
        alert(
            title: "Saved for Lies Buster",
            message: "Open Lies Buster from your home screen. The message is already waiting in the box.",
            then: { [weak self] in self?.finish() }
        )
    }

    // An app extension has no documented way to launch its own app, so the app is
    // asked through the responder chain. A build that refuses falls through to the
    // staged text, which the app picks up when it next becomes active.
    private func openViaResponderChain(_ url: URL) -> Bool {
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

    // ---------------------------------------------------------------- finishing

    private func alert(title: String, message: String, then: @escaping () -> Void) {
        let sheet = UIAlertController(title: title, message: message, preferredStyle: .alert)
        sheet.addAction(UIAlertAction(title: "OK", style: .default) { _ in then() })
        present(sheet, animated: true)
    }

    private func finish() {
        extensionContext?.completeRequest(returningItems: [], completionHandler: nil)
    }

    @objc private func cancel() {
        extensionContext?.cancelRequest(withError: NSError(domain: "LiesBuster", code: 0))
    }
}