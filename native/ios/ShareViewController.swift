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

    // The cap, the link and the activation rule live in ShareHandoff.swift, which
    // the app compiles as well. What a share can carry is defined once, and
    // tests/ShareHandoffTests.swift executes it rather than reading it.

    private var sharedText: String?
    private var isOpening = false
    // Set when the message is too long to hand over inside the link.
    private var isOverLimit = false
    // Set when the app could not be opened. The message is then offered for
    // copying, and the next tap copies it — the board is never written on the
    // extension's own initiative. See copyAndExplain.
    private var isCopyOnTap = false
    // The handoff fires itself, once, as soon as the message is in hand. This
    // screen is then only a fallback for the rare case where iOS declines to
    // launch the app — and a silent failure is exactly the thing that must
    // never be left unexplained, so the screen stays, and stays out of the way.
    private var autoOpenFired = false
    // A share request can be completed once and only once. iOS raises on the
    // second call, so every path that ends this screen goes through one guard:
    // the watchdogs below and a late provider answer can otherwise both decide
    // it is time to finish.
    private var hasFinished = false

    private let titleLabel = UILabel()
    private let preview = UITextView()
    private let statusLabel = UILabel()
    private let analyzeButton = UIButton(type: .system)
    private let cancelButton = UIButton(type: .system)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)
        // On iPad a share sheet is a popover, and this is the size it opens at.
        // Left at zero the popover opened as a sliver and the message could not
        // be read before confirming it.
        preferredContentSize = CGSize(width: 380, height: 470)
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

    // Reads the message out of whatever the sharing app handed over.
    //
    // Three faults lived here, and every one of them showed the same thing on
    // the phone: "This item has no text to read" on a share that was carrying
    // text.
    //
    //   1. Only the first matching attachment was tried, and the error the load
    //      came back with was thrown away. An app that advertises a type it will
    //      not serve — several do — ended the search there, and the message in
    //      the next attachment was never looked at.
    //   2. loadItem is not the only way in. A provider that serves only a data
    //      representation answers loadItem with an error and nothing else.
    //   3. The caption an app attaches beside a link or a photo — Instagram and
    //      Facebook both do this — was read only when there was no attachment at
    //      all. With a photo attached it was never reached.
    //
    // Every attachment is now tried in turn, each with both ways in, and the
    // caption is the last resort instead of the never.
    private func loadSharedText() {
        let items = (extensionContext?.inputItems as? [NSExtensionItem]) ?? []
        let providers = items.flatMap { $0.attachments ?? [] }
        // The words an app attaches beside an item, when it attaches any.
        let caption = items
            .compactMap { $0.attributedContentText?.string }
            .first { !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

        read(providers, at: 0, caption: caption) { [weak self] found in
            DispatchQueue.main.async { self?.accept(found ?? caption) }
        }

        // A provider that never answers is the silent hang: the sheet sits on a
        // blank preview and the person has no way to know whether to wait. After
        // six seconds the screen says what it can see instead of waiting for
        // ever. A late answer still lands, because accept() only writes the text.
        DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in
            guard let self = self, self.sharedText == nil else { return }
            self.accept(caption)
        }
    }

    // Text first, then a link, then the next attachment. An image is skipped on
    // purpose: it carries no words, and reading one as UTF-8 is what turned a
    // photo with a caption into "no text to read".
    private func read(_ providers: [NSItemProvider], at index: Int, caption: String?, done: @escaping (String?) -> Void) {
        guard index < providers.count else {
            done(nil)
            return
        }
        let provider = providers[index]
        let identifiers = provider.registeredTypeIdentifiers
        // Checked by conformance rather than by one exact identifier: apps share
        // text as public.plain-text, public.utf8-plain-text and public.text
        // interchangeably, and an exact match finds nothing for two of them.
        // The words a photo post carries, taken before the link beside them.
        // A text attachment still wins: in a message that carries a link, the
        // text is the message. Here there is no text, only a picture, a caption
        // and the address of the post — and the caption is the part someone
        // wrote. Reading the address instead handed the analyser a web link and
        // dropped the message.
        let hasText = identifiers.contains { UTType($0)?.conforms(to: .plainText) == true }
        if !hasText,
           identifiers.contains(where: { UTType($0)?.conforms(to: .image) == true }),
           let caption = caption,
           !caption.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            done(caption)
            return
        }
        let chosen = identifiers.first(where: { UTType($0)?.conforms(to: .plainText) == true })
            ?? identifiers.first(where: {
                UTType($0)?.conforms(to: .url) == true && $0 != UTType.fileURL.identifier
            })
        guard let identifier = chosen else {
            read(providers, at: index + 1, caption: caption, done: done)
            return
        }

        provider.loadItem(forTypeIdentifier: identifier, options: nil) { [weak self] item, _ in
            if let text = ShareViewController.string(from: item),
               !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                done(text)
                return
            }
            // The second way in, for a provider that only serves bytes.
            provider.loadDataRepresentation(forTypeIdentifier: identifier) { data, _ in
                if let data = data,
                   let text = String(data: data, encoding: .utf8),
                   !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    done(text)
                    return
                }
                self?.read(providers, at: index + 1, caption: caption, done: done)
            }
        }
    }

    // Whatever an item turned out to be. An attributed string is what several
    // apps hand over for text, and it used to fall through every branch.
    private static func string(from item: NSSecureCoding?) -> String? {
        if let text = item as? String { return text }
        if let attributed = item as? NSAttributedString { return attributed.string }
        if let data = item as? Data { return String(data: data, encoding: .utf8) }
        if let url = item as? URL {
            // A file is read; a link is handed over as the link itself.
            return url.isFileURL
                ? (try? String(contentsOf: url, encoding: .utf8))
                : url.absoluteString
        }
        return nil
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
        if ShareLink.overLimit(text) {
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

    @objc private func openApp() {
        guard let text = sharedText, !isOpening else { return }

        // Over the handover limit, or the app could not be opened: copied by an
        // explicit tap, which is what makes the system's paste question expected
        // instead of intrusive.
        if isOverLimit || isCopyOnTap {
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
        // The system's open call answers at once in practice, but not always: a
        // sheet left saying "Opening…" for ever is the same silent dead end in a
        // different coat. Five seconds, then treat it as the failure it is.
        DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in
            guard let self = self, self.isOpening else { return }
            self.copyAndExplain("Lies Buster did not come forward.")
        }

        openHostApp(ShareLink.url(for: text)) { [weak self] opened in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if opened {
                    self.finish()
                    return
                }
                // The failure that used to be silent: nothing opened, the sheet
                // closed, and the message was gone. The message now goes on the
                // clipboard, so the advice that follows is true.
                self.copyAndExplain("Lies Buster could not be opened.")
            }
        }
    }

    // The message could not be opened in the app: put it on the clipboard, so
    // "open the app and paste it" is true instead of a guess, and leave the
    // button live for another try.
    //
    // Writing the board is not what raises iOS's paste question — reading it is
    // — and the message stays on screen as well, selectable by hand, so nothing
    // is lost whichever route the person takes.
    private func copyAndExplain(_ why: String) {
        isOpening = false
        // Nothing is written to the board here. This runs on the automatic path
        // as well as after a tap, and a share that quietly replaced what the
        // person had copied — a password, an address — would be a worse failure
        // than the one it is rescuing. The message is offered instead: one tap
        // copies it, and that tap is what makes the paste expected.
        isCopyOnTap = true
        statusLabel.text = "\(why) Tap Copy message, then paste it in the app."
        analyzeButton.isEnabled = true
        analyzeButton.alpha = 1
        analyzeButton.setTitle("Copy message", for: .normal)
        statusLabel.isHidden = false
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
                application.open(url, options: [:]) { opened in
                    if opened {
                        completion(true)
                        return
                    }
                    // Asked again, once. The system can refuse the first request
                    // while the share sheet is still dismissing itself, and the
                    // second one — a third of a second later, sheet gone — lands.
                    // Without this the person saw "could not be opened" on a
                    // share that would have worked a moment later.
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

    // ---------------------------------------------------------------- finishing

    private func finish() {
        guard !hasFinished else { return }
        hasFinished = true
        extensionContext?.completeRequest(returningItems: [], completionHandler: nil)
    }

    @objc private func cancel() {
        extensionContext?.cancelRequest(withError: NSError(domain: "LiesBuster", code: 0))
    }
}