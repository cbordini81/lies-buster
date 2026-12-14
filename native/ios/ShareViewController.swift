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
// failure this screen kept running into. A link needs no capability, and neither
// does the clipboard.
//
// The clipboard is written as well, so a share is never lost: if iOS declines to
// launch the app from here, the message is on the clipboard and the person pastes
// it into the box themselves. The app never reads the clipboard on its own, so it
// raises no "Allow Paste" question when it opens.
final class ShareViewController: UIViewController {

    // Must match CFBundleURLSchemes in project.yml.
    private let appURL = URL(string: "liesbuster://share")!

    // Beyond this the link would be an unreasonable thing to hand the system:
    // the message rides on the clipboard instead and the link only brings the
    // app forward.
    private let maxLinkText = 2000

    private var sharedText: String?
    private var isOpening = false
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
        guard !autoOpenFired, sharedText != nil, !isOpening else { return }
        autoOpenFired = true
        openApp()
    }

    // ------------------------------------------------------------- handing over

    // The message in the link when it fits, and on the clipboard either way.
    private func shareURL(for text: String) -> URL {
        guard text.count <= maxLinkText,
              let encoded = text.addingPercentEncoding(withAllowedCharacters: .alphanumerics) else {
            return appURL
        }
        return URL(string: "\(appURL.absoluteString)?text=\(encoded)") ?? appURL
    }

    @objc private func openApp() {
        guard let text = sharedText, !isOpening else { return }
        isOpening = true
        analyzeButton.isEnabled = false
        analyzeButton.setTitle("Opening…", for: .normal)
        // A moment of black screen with nothing said reads as a hang. This says
        // what is happening while the app comes forward.
        statusLabel.text = "Opening Lies Buster…"
        statusLabel.isHidden = false

        // The one carrier an extension is always allowed to use, and the one the
        // app falls back to if iOS declines to launch it from here.
        UIPasteboard.general.string = text

        guard let context = extensionContext else {
            openFallbacks()
            return
        }
        // The completion handler is not guaranteed to arrive: an extension iOS
        // declines to launch the app from can simply never answer, and the sheet
        // then sat on "Opening…" with no way forward but Cancel — the one state
        // that reads as a broken app. This fires the fallback on its own if no
        // answer comes. Two seconds is far longer than the call ever takes when
        // it works.
        var answered = false
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) { [weak self] in
            guard let self, !answered else { return }
            answered = true
            self.openFallbacks()
        }
        context.open(shareURL(for: text)) { [weak self] opened in
            DispatchQueue.main.async {
                guard let self else { return }
                // An app that did open means this sheet's job is done, whether
                // or not the wait above had already given up on it.
                if opened {
                    self.finish()
                    return
                }
                guard !answered else { return }
                answered = true
                self.openFallbacks()
            }
        }
    }

    // iOS declined to launch the app from here: the message is on the clipboard,
    // so it is in the box the moment the person opens Lies Buster themselves.
    private func openFallbacks() {
        isOpening = false
        analyzeButton.isEnabled = true
        analyzeButton.setTitle("Open Lies Buster", for: .normal)
        alert(
            title: "Saved for Lies Buster",
            message: "Open Lies Buster from your home screen, then paste: the message is on your clipboard.",
            then: { [weak self] in self?.finish() }
        )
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