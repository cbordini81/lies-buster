import UIKit
import UniformTypeIdentifiers

// The second door into the share sheet — and the one that needs nothing from
// the person using it.
//
// iOS lists share extensions in the app row, which holds a handful of icons and
// keeps every other app behind "More": a list someone has to go and open before
// the app can even be chosen. An action extension is listed in the sheet's own
// action list instead — the same place "Copy" and "Print" live. There is no row
// to fill and no "More" to open, so it is there the moment the app is installed,
// with nothing to switch on.
//
// It does the one thing the share card does, and nothing else: it reads the
// words out of the share, builds the same liesbuster:// link the app already
// reads, and opens the app. It never reads the message, never scores anything
// and never calls a server.
@objc(ShareActionViewController)
final class ShareActionViewController: UIViewController {

    private let status = UILabel()
    private var sharedText: String?
    private var isOpening = false
    private var hasFinished = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)
        // The card is only ever seen for the moment before the app comes
        // forward, or when there was nothing to read.
        preferredContentSize = CGSize(width: 320, height: 132)

        status.text = ShareText.t("Opening Lies Buster…")
        status.textColor = UIColor(white: 0.9, alpha: 1)
        status.font = .systemFont(ofSize: 15)
        status.numberOfLines = 0
        status.textAlignment = .center
        status.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(status)
        NSLayoutConstraint.activate([
            status.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            status.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            status.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])

        readSharedText()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        handOverIfReady()
    }

    // ------------------------------------------------------------- reading

    private func readSharedText() {
        let items = (extensionContext?.inputItems as? [NSExtensionItem]) ?? []
        let providers = items.flatMap { $0.attachments ?? [] }
        // Some apps put the words in the item itself and attach nothing at all.
        let caption = items
            .compactMap { $0.attributedContentText?.string }
            .joined(separator: "\n")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        read(providers, at: 0, caption: caption.isEmpty ? nil : caption)
    }

    private func read(_ providers: [NSItemProvider], at index: Int, caption: String?) {
        guard index < providers.count else {
            if let caption = caption {
                accept(caption)
            } else {
                refuse()
            }
            return
        }

        let provider = providers[index]
        let identifiers = provider.registeredTypeIdentifiers

        // A picture post carries its words in the caption. The picture itself is
        // never read as text: that is what turned a photo with a caption into
        // "no text to read".
        let hasText = identifiers.contains { UTType($0)?.conforms(to: .plainText) == true }
        if !hasText,
           identifiers.contains(where: { UTType($0)?.conforms(to: .image) == true }),
           let caption = caption {
            accept(caption)
            return
        }

        let chosen = identifiers.first(where: { UTType($0)?.conforms(to: .plainText) == true })
            ?? identifiers.first(where: {
                UTType($0)?.conforms(to: .url) == true && $0 != UTType.fileURL.identifier
            })
        guard let identifier = chosen else {
            read(providers, at: index + 1, caption: caption)
            return
        }

        provider.loadItem(forTypeIdentifier: identifier, options: nil) { [weak self] item, _ in
            let found = ShareActionViewController.string(from: item)
            DispatchQueue.main.async {
                guard let self = self else { return }
                if let found = found, !found.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    self.accept(found)
                } else {
                    self.read(providers, at: index + 1, caption: caption)
                }
            }
        }
    }

    private static func string(from item: NSSecureCoding?) -> String? {
        if let text = item as? String { return text }
        if let attributed = item as? NSAttributedString { return attributed.string }
        if let data = item as? Data { return String(data: data, encoding: .utf8) }
        if let url = item as? URL {
            return url.isFileURL
                ? (try? String(contentsOf: url, encoding: .utf8))
                : url.absoluteString
        }
        return nil
    }

    // ---------------------------------------------------------- handing over

    private func accept(_ text: String) {
        sharedText = text
        handOverIfReady()
    }

    // Nothing to read: say so, then leave. The app is not opened on an empty box.
    private func refuse() {
        status.text = ShareText.t("Lies Buster reads messages, not pictures or files.")
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) { [weak self] in
            self?.finish()
        }
    }

    private func handOverIfReady() {
        guard let text = sharedText, !isOpening else { return }
        isOpening = true
        // Over the link's ceiling the message cannot travel inside it, and
        // opening the app anyway showed an empty box with the message gone.
        // Choosing this action from the sheet is the tap that consents to the
        // copy, exactly as on the keyboard's chip. The board is written, never
        // read.
        if ShareLink.overLimit(text) {
            UIPasteboard.general.string = text
            status.text = ShareText.t("Long message copied. Tap Paste in Lies Buster.")
        }
        openHostApp(ShareLink.url(for: text)) { [weak self] didOpen in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if didOpen {
                    self.finish()
                    return
                }
                self.status.text = ShareText.t("Lies Buster could not be opened.")
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) { self.finish() }
            }
        }
    }

    // The extension's own context is the documented way to open the app. The
    // responder chain is kept behind it because it is what the share card has
    // always used, and it reaches the application in a host that declines the
    // first call while its sheet is still dismissing itself.
    private func openHostApp(_ url: URL, completion: @escaping (Bool) -> Void) {
        if let context = extensionContext {
            context.open(url) { [weak self] didOpen in
                if didOpen {
                    completion(true)
                    return
                }
                DispatchQueue.main.async {
                    self?.openViaResponderChain(url, completion: completion)
                }
            }
            return
        }
        openViaResponderChain(url, completion: completion)
    }

    private func openViaResponderChain(_ url: URL, completion: @escaping (Bool) -> Void) {
        var responder: UIResponder? = self
        while let current = responder {
            if let application = current as? UIApplication {
                application.open(url, options: [:]) { didOpen in
                    if didOpen {
                        completion(true)
                        return
                    }
                    // Asked again, once: the system can refuse while the sheet is
                    // still closing, and the second call lands.
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) {
                        application.open(url, options: [:]) { second in completion(second) }
                    }
                }
                return
            }
            responder = current.next
        }
        completion(false)
    }

    private func finish() {
        guard !hasFinished else { return }
        hasFinished = true
        extensionContext?.completeRequest(returningItems: nil, completionHandler: nil)
    }
}