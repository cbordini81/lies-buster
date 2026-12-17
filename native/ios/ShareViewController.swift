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
    // There is no copy state and no length state: a share is handed over to the
    // app, whole, every time.
    // Nothing opens itself any more. The sheet answers here and leaves when it
    // is told to, so there is no "already fired" flag to keep.
    // A share request can be completed once and only once. iOS raises on the
    // second call, so every path that ends this screen goes through one guard:
    // the watchdogs below and a late provider answer can otherwise both decide
    // it is time to finish.
    private var hasFinished = false
    // N16 — whether this screen is still on screen at all. A watchdog that fires
    // after the sheet has gone — handed over, cancelled, or dismissed by the host
    // app — must write nothing: it would repaint a button on a view that is
    // already leaving.
    private var isOnScreen: Bool { view.window != nil }

    private let titleLabel = UILabel()
    private let preview = UITextView()
    // The reading, drawn here in the sheet. A share that bounces the person into
    // another app before telling them anything is two transitions and no answer;
    // these three lines are the answer, shown before they decide to leave.
    private let bandLabel = UILabel()
    private let checksLabel = UILabel()
    private let summaryLabel = UILabel()
    private let statusLabel = UILabel()
    private let analyzeButton = UIButton(type: .system)
    private let cancelButton = UIButton(type: .system)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)
        // On iPad a share sheet is a popover, and this is the size it opens at.
        // Left at zero the popover opened as a sliver and the message could not
        // be read before confirming it.
        // A card, not a page. 470 was a full screen that drew itself and then
        // vanished into the app; the sheet now opens at the size of the answer
        // it carries, so nothing jumps and nothing is half-drawn.
        preferredContentSize = CGSize(width: 380, height: 344)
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
        // Nothing fires itself any more. The sheet used to open the app the
        // instant it had the text, so the person watched a panel draw itself and
        // vanish into a second app before being told anything. It now answers
        // here and waits to be asked to leave.
    }

    private func buildLayout() {
        titleLabel.text = "Read this with Lies Buster"
        titleLabel.textColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        titleLabel.font = .systemFont(ofSize: 18, weight: .semibold)
        titleLabel.numberOfLines = 1
        titleLabel.translatesAutoresizingMaskIntoConstraints = false

        preview.isEditable = false
        preview.isSelectable = true
        preview.backgroundColor = UIColor(white: 0.11, alpha: 1)
        preview.textColor = UIColor(white: 0.92, alpha: 1)
        preview.font = .systemFont(ofSize: 14)
        preview.layer.cornerRadius = 12
        preview.textContainerInset = UIEdgeInsets(top: 10, left: 10, bottom: 10, right: 10)
        preview.text = "Reading the shared text…"
        preview.translatesAutoresizingMaskIntoConstraints = false

        // The band. Hidden until there is an answer, so the card never shows a
        // placeholder where the verdict will be.
        bandLabel.font = .systemFont(ofSize: 15, weight: .semibold)
        bandLabel.numberOfLines = 1
        bandLabel.isHidden = true
        bandLabel.translatesAutoresizingMaskIntoConstraints = false

        // What the message did, in the words a person can act on — never the
        // grammar markers the score is built from.
        checksLabel.font = .systemFont(ofSize: 13)
        checksLabel.textColor = UIColor(white: 0.78, alpha: 1)
        checksLabel.numberOfLines = 2
        checksLabel.isHidden = true
        checksLabel.translatesAutoresizingMaskIntoConstraints = false

        summaryLabel.font = .systemFont(ofSize: 13)
        summaryLabel.textColor = UIColor(white: 0.62, alpha: 1)
        summaryLabel.numberOfLines = 3
        summaryLabel.isHidden = true
        summaryLabel.translatesAutoresizingMaskIntoConstraints = false

        // Says what actually happened, so the person is never guessing. Hidden
        // until there is something true to say.
        statusLabel.textColor = UIColor(white: 0.65, alpha: 1)
        statusLabel.font = .systemFont(ofSize: 13)
        statusLabel.numberOfLines = 0
        statusLabel.isHidden = true
        statusLabel.translatesAutoresizingMaskIntoConstraints = false

        analyzeButton.setTitle("Open in Lies Buster", for: .normal)
        analyzeButton.setTitleColor(.black, for: .normal)
        analyzeButton.titleLabel?.font = .systemFont(ofSize: 16, weight: .semibold)
        analyzeButton.backgroundColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        analyzeButton.layer.cornerRadius = 12
        // N16 — opted out of autoresizing BEFORE a constraint is activated.
        analyzeButton.translatesAutoresizingMaskIntoConstraints = false
        analyzeButton.heightAnchor.constraint(equalToConstant: 46).isActive = true
        // Nothing to hand over yet: a live button here would open an empty box.
        analyzeButton.isEnabled = false
        analyzeButton.alpha = 0.5
        analyzeButton.addTarget(self, action: #selector(openApp), for: .touchUpInside)

        cancelButton.setTitle("Done", for: .normal)
        cancelButton.setTitleColor(UIColor(white: 0.6, alpha: 1), for: .normal)
        cancelButton.titleLabel?.font = .systemFont(ofSize: 15)
        cancelButton.addTarget(self, action: #selector(done), for: .touchUpInside)
        cancelButton.translatesAutoresizingMaskIntoConstraints = false

        let stack = UIStackView(arrangedSubviews: [
            titleLabel, preview, bandLabel, checksLabel, summaryLabel, statusLabel, analyzeButton, cancelButton
        ])
        stack.axis = .vertical
        stack.spacing = 10
        stack.setCustomSpacing(14, after: preview)
        stack.setCustomSpacing(14, after: summaryLabel)
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 18),
            stack.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -18),
            stack.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 16),
            stack.bottomAnchor.constraint(lessThanOrEqualTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -14),
            // The message is shown so it can be recognised, not read again:
            // three lines of it, and the room goes to the answer.
            preview.heightAnchor.constraint(equalToConstant: 74)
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
        // The answer is asked for here, in the sheet, so the person reads the
        // verdict without ever leaving the app they shared from.
        readTeaser(found)
    }

    // ---------------------------------------------------------------- the answer

    // The one endpoint a stranger may call. It runs the same engine the app runs
    // and answers with the band, the behaviour checks and one line of summary —
    // no session, no record written, no model call. That is what lets this sheet
    // answer at all: before it existed, the extension had nothing to show and
    // could only hand the text over and disappear.
    private static let teaserURL = URL(string: "https://realistic-verify-truth-pulse.base44.app/functions/share-teaser")!

    private func readTeaser(_ text: String) {
        bandLabel.text = "Reading…"
        bandLabel.textColor = UIColor(white: 0.65, alpha: 1)
        bandLabel.isHidden = false
        statusLabel.isHidden = true

        var request = URLRequest(url: Self.teaserURL)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        // A share extension has a fraction of the app's memory and no guaranteed
        // network. Three seconds, then it says what it can and offers the app. A
        // sheet that sits spinning is the worst answer of all.
        request.timeoutInterval = 3
        request.httpBody = try? JSONSerialization.data(withJSONObject: ["text": text])

        URLSession.shared.dataTask(with: request) { [weak self] data, _, _ in
            DispatchQueue.main.async {
                guard let self = self, !self.hasFinished else { return }
                guard let data = data,
                      let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                      let teaser = json["teaser"] as? [String: Any] else {
                    self.showFallback()
                    return
                }
                self.showTeaser(teaser)
            }
        }.resume()
    }

    private func showTeaser(_ teaser: [String: Any]) {
        let band = (teaser["band"] as? String) ?? "moderate"
        let checks = (teaser["checks"] as? [String]) ?? []
        let summary = (teaser["summary"] as? String) ?? ""

        switch band {
        case "high":
            bandLabel.text = "High risk"
            bandLabel.textColor = UIColor(red: 0.98, green: 0.36, blue: 0.36, alpha: 1)
        case "low":
            bandLabel.text = "Low risk"
            bandLabel.textColor = UIColor(red: 0.36, green: 0.85, blue: 0.60, alpha: 1)
        default:
            bandLabel.text = "Worth a closer look"
            bandLabel.textColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        }
        bandLabel.isHidden = false

        checksLabel.text = checks.joined(separator: " · ")
        checksLabel.isHidden = checks.isEmpty
        summaryLabel.text = summary
        summaryLabel.isHidden = summary.isEmpty
    }

    // No network, a refused answer, or the three seconds ran out. The share is
    // still good — the message goes to the app exactly as it always did — so the
    // sheet says that in one line instead of leaving a spinner behind.
    private func showFallback() {
        bandLabel.isHidden = true
        statusLabel.text = "Open Lies Buster to read this."
        statusLabel.isHidden = false
    }

    // ------------------------------------------------------------- handing over

    @objc private func openApp() {
        guard let text = sharedText, !isOpening else { return }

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
            // N16 — three questions, not one. Still opening, still on screen, and
            // not already finished. A sheet that has handed over or been
            // cancelled is dismissing itself, and rewriting its button over that
            // dismissal is the fault this guard exists for.
            guard let self = self, self.isOpening, self.isOnScreen, !self.hasFinished else { return }
            self.handoffFailed("Lies Buster did not come forward.")
        }

        openHostApp(ShareLink.url(for: text)) { [weak self] opened in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if opened {
                    self.finish()
                    return
                }
                // The failure that used to be silent: nothing opened, the sheet
                // closed, and the message was gone. The message stays here and
                // the button hands it over again: the share is retried, never
                // turned into a copy.
                self.handoffFailed("Lies Buster could not be opened.")
            }
        }
    }

    // The app did not come forward. The message stays on this screen and the
    // button hands it over again. Nothing is copied: the share is a share, and
    // the message is never taken out of it and put somewhere else.
    private func handoffFailed(_ why: String) {
        // The sheet has already handed over and dismissed itself. A late answer
        // from the system must not paint a failure over a share that worked — and
        // a screen no longer in a window must not be repainted at all.
        guard !hasFinished, isOnScreen else { return }
        isOpening = false
        statusLabel.text = "\(why) Tap Try again."
        analyzeButton.isEnabled = true
        analyzeButton.alpha = 1
        analyzeButton.setTitle("Try again", for: .normal)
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
        // The handover is done. Clearing this stops the five-second watchdog,
        // which is already scheduled, from firing at a sheet that has gone: it
        // checked isOpening, and left true it reported a failure over a share
        // that had worked.
        isOpening = false
        extensionContext?.completeRequest(returningItems: [], completionHandler: nil)
    }

    // "Done" is not a failure. The person read the answer and is finished with
    // the sheet, so the request completes rather than being cancelled.
    @objc private func done() {
        finish()
    }

    @objc private func cancel() {
        // N16 — cancelling is an ending too. Without this the five-second watchdog
        // still believed a handover was in flight, and rewrote the button on a
        // screen that was already on its way out.
        guard !hasFinished else { return }
        hasFinished = true
        isOpening = false
        extensionContext?.cancelRequest(withError: NSError(domain: "LiesBuster", code: 0))
    }
}