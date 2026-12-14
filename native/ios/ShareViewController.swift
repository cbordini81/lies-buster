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
// The message travels to the app inside the link this screen opens. Nothing is
// written to a container the two bundles share, on purpose: a shared container
// is a capability, a capability has to be granted on the extension's own App ID,
// and an extension whose provisioning profile lacks a capability it declares is
// dropped by iOS from the share sheet without a word — which is exactly the
// failure this screen kept running into. A link needs no capability.
//
// Nothing here touches the clipboard, in either direction, and nothing here shows
// an alert. Writing to the pasteboard is what made iOS ask "Lies Buster would
// like to paste from …" the moment a share arrived, and the alert shown when the
// app took a moment to come forward looked like a second failure on top of it.
// The link is the only carrier, and the handoff is silent.
final class ShareViewController: UIViewController {

    // Must match CFBundleURLSchemes in project.yml.
    private let appURL = URL(string: "liesbuster://share")!

    // The web app takes a share up to 20,000 characters (MAX_CHARS in
    // src/lib/shareHandoff.js), so the link carries the same amount. The cap
    // used to be 8,000, which dropped ordinary long emails and long chats: the
    // app opened on an empty box and the message was gone, silently.
    private let maxLinkText = 20000

    private var sharedText: String?
    private var isOpening = false
    // Set when the message is too long to hand over inside the link.
    private var isOverLimit = false
    // The handoff fires itself, once, as soon as the message is in hand. This
    // screen is then only a fallback for the rare case where iOS declines to
    // launch the app — and a silent failure is exactly the thing that must
    // never be left unexplained, so the screen stays, and stays out of the way.
    private var autoOpenFired = false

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

    // One tap is the whole point of a share-sheet entry: share, pick Lies
    // Buster, and the message is already in the app. This used to stop on a
    // screen asking for a second tap on "Open Lies Buster", which turned a
    // one-step action into a two-step form and made the extension look like it
    // was still doing something. The handoff now fires by itself the moment the
    // text is read, and this screen is only ever seen when iOS refuses to launch
    // the app — where it then says plainly what to do.
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        autoOpenIfReady()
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
        // The text can arrive after the screen has already appeared, so the
        // handoff is fired here too. It fires once either way.
        autoOpenIfReady()
    }

    // Fires the handoff exactly once, and only when there is a message to hand
    // over: a share with no text stays on this screen so it can say so rather
    // than opening the app on an empty box.
    private func autoOpenIfReady() {
        guard !autoOpenFired, let text = sharedText, !isOpening else { return }
        autoOpenFired = true
        // A message too long to travel in the link cannot be handed over by
        // opening the app: it would open on an empty box and the message would be
        // gone. It waits here instead, one tap from the clipboard.
        if text.count > maxLinkText {
            isOverLimit = true
            analyzeButton.setTitle("Copy message", for: .normal)
            analyzeButton.isEnabled = true
            analyzeButton.alpha = 1
            statusLabel.text = "This message is longer than a share can carry. Tap Copy message, then paste it in the app."
            statusLabel.isHidden = false
            return
        }
        openApp()
    }

    // ------------------------------------------------------------- handing over

    // Every byte outside plain ASCII is percent-encoded, so the link is pure
    // ASCII and no system parser can reinterpret a byte of the message.
    // .alphanumerics leaves accented letters and CJK as raw bytes, which the URL
    // then has to carry unescaped.
    private static let linkSafe = CharacterSet(
        charactersIn: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    )

    // The message in the link when it fits.
    private func shareURL(for text: String) -> URL {
        guard text.count <= maxLinkText,
              let encoded = text.addingPercentEncoding(withAllowedCharacters: Self.linkSafe) else {
            return appURL
        }
        return URL(string: "\(appURL.absoluteString)?text=\(encoded)") ?? appURL
    }

    @objc private func openApp() {
        guard let text = sharedText, !isOpening else { return }

        // Over the handover limit: copied by an explicit tap, which is what makes
        // the system's paste question expected instead of intrusive.
        if isOverLimit {
            UIPasteboard.general.string = text
            analyzeButton.setTitle("Copied — open the app", for: .normal)
            analyzeButton.isEnabled = false
            analyzeButton.alpha = 0.5
            statusLabel.text = "Copied. Open Lies Buster and paste it in."
            statusLabel.isHidden = false
            return
        }

        isOpening = true
        analyzeButton.isEnabled = false
        analyzeButton.setTitle("Opening…", for: .normal)
        // A moment of black screen with nothing said reads as a hang. This says
        // what is happening while the app comes forward.
        statusLabel.text = "Opening Lies Buster…"
        statusLabel.isHidden = false

        // The link is the only carrier: no pasteboard, so no paste question.
        guard extensionContext != nil else {
            finish()
            return
        }
        openHostApp(shareURL(for: text)) { [weak self] opened in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if opened {
                    self.finish()
                    return
                }
                // The failure that used to be silent: nothing opened, the sheet
                // closed, and the message was gone. It now stays on screen, with
                // the text selectable, and says what to do.
                self.isOpening = false
                self.analyzeButton.isEnabled = true
                self.analyzeButton.alpha = 1
                self.analyzeButton.setTitle("Try again", for: .normal)
                self.statusLabel.text = "Lies Buster could not be opened. Your message is above — open the app and paste it."
                self.statusLabel.isHidden = false
            }
        }
    }

    // Opening the app from a share extension.
    //
    // Apple's own documentation for NSExtensionContext.open states that only a
    // Today widget can ask the system to open its containing app with it. Called
    // from a share extension it returns false and the app never comes forward,
    // which is exactly the silent dead end this feature kept hitting: the sheet
    // appeared, the text was there, "Opening…" showed, and then nothing.
    //
    // The responder chain reaches the UIApplication this extension is running
    // inside, and that one does open the link.
    private func openHostApp(_ url: URL, completion: @escaping (Bool) -> Void) {
        var responder: UIResponder? = self
        while let current = responder {
            if let application = current as? UIApplication {
                application.open(url, options: [:]) { opened in completion(opened) }
                return
            }
            responder = current.next
        }
        completion(false)
    }

    // ---------------------------------------------------------------- finishing

    private func finish() {
        extensionContext?.completeRequest(returningItems: [], completionHandler: nil)
    }

    @objc private func cancel() {
        extensionContext?.cancelRequest(withError: NSError(domain: "LiesBuster", code: 0))
    }
}