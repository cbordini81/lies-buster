import UIKit
import UniformTypeIdentifiers

// The iOS share sheet entry: "Share to Lies Buster".
//
// It used to be a doorway. The message was read out of the share, and the app was
// opened with it in the box: two taps, a change of app, and the reading happened
// somewhere else.
//
// Now the sheet is the reading. The moment the message is in hand the sheet asks
// the app's own teaser endpoint — the deterministic engine, nothing written, no
// model called, nothing returned but the shape of the reading — and shows the
// score, the band in words, the checks it tripped, and the message itself with
// those phrases lit in gold. The answer arrives where the message is, and the
// conversation is never left.
//
// The app is still one tap away, and it is still the only place a reading is
// recorded: the allowance, the history and the expert opinion live there. If the
// reading cannot be had — no connection, a rate limit, an answer that is not an
// answer — the sheet falls back to exactly what it did before and hands the
// message over in one tap. It is never a dead end.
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
// The ObjC name is stated here, not left to the module. iOS looks the class up
// by the name in NSExtensionPrincipalClass; a name that depends on the module
// resolves to nothing the moment the product module is renamed or rewritten,
// and an extension whose principal class cannot be found is dropped from every
// share sheet with no error anywhere. This name is now fixed in the code.
@objc(ShareViewController)
final class ShareViewController: UIViewController {

    // The cap, the link, the activation rule and the reading live in
    // ShareHandoff.swift, which the app compiles as well. What a share can carry
    // is defined once, and tests/ShareHandoffTests.swift executes it rather than
    // reading it.

    private var sharedText: String?
    private var isOpening = false
    // Whether the message is longer than the link can carry. ShareLink.url(for:)
    // hands back the bare link for anything over that ceiling, so opening the
    // app regardless showed an empty box with the message gone — the exact
    // silent loss this screen exists to prevent.
    private var overLimit = false
    // The reading, once it is in hand. Nil while it is being asked for, and nil
    // for ever if the answer never comes — in which case this screen does what it
    // did before there was a reading at all.
    private var verdict: ShareVerdict?
    private var reading = false
    // The handoff fires itself, once, when there is no reading to show. This
    // screen is then only a fallback for the rare case where iOS declines to
    // launch the app — and a silent failure is exactly the thing that must never
    // be left unexplained, so the screen stays, and stays out of the way.
    private var autoOpenFired = false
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
    private let scoreLabel = UILabel()
    private let bandLabel = UILabel()
    private let checksLabel = UILabel()
    private let preview = UITextView()
    private let statusLabel = UILabel()
    private let analyzeButton = UIButton(type: .system)
    private let receiptButton = UIButton(type: .system)
    private let cancelButton = UIButton(type: .system)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)
        // On iPad a share sheet is a popover, and this is the size it opens at.
        // Left at zero the popover opened as a sliver and the message could not
        // be read before confirming it. It grows to fit the reading when the
        // reading lands.
        preferredContentSize = CGSize(width: 380, height: 430)
        buildLayout()
        loadSharedText()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        // The reading has the first claim on this screen. The handoff only fires
        // by itself when there is no reading and none being asked for.
        if verdict == nil && !reading {
            autoOpenIfReady()
        }
    }

    private func buildLayout() {
        titleLabel.text = ShareText.t("Read this with Lies Buster")
        titleLabel.textColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        titleLabel.font = .systemFont(ofSize: 18, weight: .semibold)
        titleLabel.numberOfLines = 1
        titleLabel.translatesAutoresizingMaskIntoConstraints = false

        // The score, big enough to read at arm's length and gold, because it is
        // the one number this sheet exists to say.
        scoreLabel.textColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        scoreLabel.font = .systemFont(ofSize: 46, weight: .heavy)
        scoreLabel.textAlignment = .center
        scoreLabel.numberOfLines = 1
        scoreLabel.isHidden = true
        scoreLabel.translatesAutoresizingMaskIntoConstraints = false

        // The band, in words. A number alone is a puzzle; "Some strain" is an
        // answer.
        bandLabel.textColor = UIColor(white: 0.85, alpha: 1)
        bandLabel.font = .systemFont(ofSize: 15, weight: .semibold)
        bandLabel.textAlignment = .center
        bandLabel.numberOfLines = 1
        bandLabel.isHidden = true
        bandLabel.translatesAutoresizingMaskIntoConstraints = false

        // What the message did, named — the behaviour, never the grammar.
        checksLabel.textColor = UIColor(white: 0.68, alpha: 1)
        checksLabel.font = .systemFont(ofSize: 13)
        checksLabel.textAlignment = .center
        checksLabel.numberOfLines = 3
        checksLabel.isHidden = true
        checksLabel.translatesAutoresizingMaskIntoConstraints = false

        preview.isEditable = false
        preview.isSelectable = true
        preview.backgroundColor = UIColor(white: 0.11, alpha: 1)
        preview.textColor = UIColor(white: 0.92, alpha: 1)
        preview.font = .systemFont(ofSize: 14)
        preview.layer.cornerRadius = 12
        preview.textContainerInset = UIEdgeInsets(top: 10, left: 10, bottom: 10, right: 10)
        preview.text = ShareText.t("Reading the shared text…")
        preview.translatesAutoresizingMaskIntoConstraints = false

        // Says what actually happened, so the person is never guessing. Hidden
        // until there is something true to say.
        statusLabel.textColor = UIColor(white: 0.65, alpha: 1)
        statusLabel.font = .systemFont(ofSize: 13)
        statusLabel.numberOfLines = 0
        statusLabel.isHidden = true
        statusLabel.translatesAutoresizingMaskIntoConstraints = false

        // The receipt: the reading as one picture, sent back into the chat the
        // message came from through the system sheet — which is the only way a
        // share extension may hand anything to another app.
        receiptButton.setTitle(ShareText.t("Send the receipt"), for: .normal)
        receiptButton.setTitleColor(UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1), for: .normal)
        receiptButton.titleLabel?.font = .systemFont(ofSize: 16, weight: .semibold)
        receiptButton.layer.cornerRadius = 12
        receiptButton.layer.borderWidth = 1
        receiptButton.layer.borderColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 0.55).cgColor
        receiptButton.isHidden = true
        receiptButton.translatesAutoresizingMaskIntoConstraints = false
        receiptButton.heightAnchor.constraint(equalToConstant: 48).isActive = true
        receiptButton.addTarget(self, action: #selector(sendReceipt), for: .touchUpInside)

        analyzeButton.setTitle(ShareText.t("Open in Lies Buster"), for: .normal)
        analyzeButton.setTitleColor(.black, for: .normal)
        analyzeButton.titleLabel?.font = .systemFont(ofSize: 16, weight: .semibold)
        analyzeButton.backgroundColor = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
        analyzeButton.layer.cornerRadius = 12
        // N16 — opted out of autoresizing BEFORE a constraint is activated.
        analyzeButton.translatesAutoresizingMaskIntoConstraints = false
        analyzeButton.heightAnchor.constraint(equalToConstant: 52).isActive = true
        // Nothing to hand over yet: a live button here would open an empty box.
        analyzeButton.isEnabled = false
        analyzeButton.alpha = 0.5
        analyzeButton.addTarget(self, action: #selector(openApp), for: .touchUpInside)

        cancelButton.setTitle(ShareText.t("Cancel"), for: .normal)
        cancelButton.setTitleColor(UIColor(white: 0.6, alpha: 1), for: .normal)
        cancelButton.titleLabel?.font = .systemFont(ofSize: 15)
        cancelButton.addTarget(self, action: #selector(cancel), for: .touchUpInside)
        cancelButton.translatesAutoresizingMaskIntoConstraints = false

        let stack = UIStackView(arrangedSubviews: [
            titleLabel, scoreLabel, bandLabel, checksLabel, preview, statusLabel,
            receiptButton, analyzeButton, cancelButton
        ])
        stack.axis = .vertical
        stack.spacing = 10
        stack.setCustomSpacing(6, after: scoreLabel)
        stack.setCustomSpacing(14, after: checksLabel)
        stack.setCustomSpacing(14, after: preview)
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 18),
            stack.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -18),
            stack.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 16),
            stack.bottomAnchor.constraint(lessThanOrEqualTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -14),
            // The message is shown so it can be recognised, not read again: a
            // few lines of it, and the room goes to the answer.
            preview.heightAnchor.constraint(equalToConstant: 110)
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
            preview.text = ShareText.t("This item has no text to read.")
            statusLabel.text = ShareText.t("Lies Buster reads messages, not pictures or files.")
            statusLabel.isHidden = false
            analyzeButton.isEnabled = false
            analyzeButton.alpha = 0.5
            return
        }
        sharedText = found
        preview.text = found
        analyzeButton.isEnabled = true
        analyzeButton.alpha = 1
        // Over the ceiling the message cannot travel inside the link. It stays
        // here, whole and selectable, and the button says what it will do with
        // it — the rule the keyboard and the intent already follow.
        overLimit = ShareLink.overLimit(found)
        if overLimit {
            statusLabel.text = ShareText.t("This message is too long to open in one tap.")
            statusLabel.isHidden = false
            analyzeButton.setTitle(ShareText.t("Copy message"), for: .normal)
        }
        // The text can arrive after the screen has already appeared, so the
        // reading starts here. A share with no text never reaches this line.
        startReading(found)
    }

    // ------------------------------------------------------------- the reading

    // The answer, asked for the moment the message is in hand.
    //
    // Sharing a message to Lies Buster IS the request: the person picked this app
    // out of the share sheet and pressed it. What comes back is the teaser — the
    // same deterministic engine the app runs, with nothing written, no model
    // called, and nothing returned but the shape of the reading. The full
    // reading, the history and the allowance are untouched.
    //
    // If the answer never comes, this screen hands the message to the app exactly
    // as it always did. The one thing it must never be is a spinner that ends in
    // nothing.
    private func startReading(_ text: String) {
        guard !reading, verdict == nil, let request = ShareReading.request(text) else {
            autoOpenIfReady()
            return
        }
        reading = true
        statusLabel.text = ShareText.t("Reading the message…")
        statusLabel.isHidden = false
        URLSession.shared.dataTask(with: request) { [weak self] data, _, error in
            var answer: ShareVerdict?
            if let data = data, error == nil,
               let json = try? JSONSerialization.jsonObject(with: data) {
                answer = ShareVerdict.from(json: json)
            }
            DispatchQueue.main.async {
                guard let self = self else { return }
                self.reading = false
                guard !self.hasFinished else { return }
                if let answer = answer {
                    self.show(answer, in: text)
                } else {
                    // No answer is not a dead end: the share is handed over the
                    // way it was before there was a reading at all.
                    self.statusLabel.isHidden = true
                    self.autoOpenIfReady()
                }
            }
        }.resume()
    }

    // The reading, drawn on the message.
    private func show(_ verdict: ShareVerdict, in text: String) {
        guard !hasFinished else { return }
        self.verdict = verdict
        scoreLabel.text = "\(verdict.deceit)"
        scoreLabel.isHidden = false
        bandLabel.text = verdict.bandLabel
        bandLabel.isHidden = false
        // The behaviour the message showed, named. When the engine named nothing,
        // the summary says it in its own words rather than leaving the line blank.
        let named = verdict.checks.prefix(3).joined(separator: " · ")
        checksLabel.text = named.isEmpty ? verdict.summary : named
        checksLabel.isHidden = false
        preview.attributedText = lit(text, verdict: verdict)
        statusLabel.isHidden = true
        receiptButton.isHidden = false
        preferredContentSize = CGSize(width: 380, height: 560)
        UIView.animate(withDuration: 0.22) { self.view.layoutIfNeeded() }
    }

    // The message with the words that gave it away in gold.
    //
    // This is the reason the reading is worth showing here at all: not a number
    // beside the words, but the words themselves, marked where they slipped.
    private func lit(_ text: String, verdict: ShareVerdict) -> NSAttributedString {
        let plain: [NSAttributedString.Key: Any] = [
            .foregroundColor: UIColor(white: 0.92, alpha: 1),
            .font: UIFont.systemFont(ofSize: 14)
        ]
        let gold: [NSAttributedString.Key: Any] = [
            .foregroundColor: UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1),
            .font: UIFont.systemFont(ofSize: 14, weight: .semibold),
            .backgroundColor: UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 0.16)
        ]
        let out = NSMutableAttributedString()
        for piece in verdict.segments(in: text) {
            out.append(NSAttributedString(string: piece.text, attributes: piece.lit ? gold : plain))
        }
        return out
    }

    // --------------------------------------------------------------- the receipt

    // The reading as one picture, handed to the system sheet so it can go back
    // into the chat the message came from. A share extension cannot post into
    // another app itself; the share sheet is the one door it has, and this is
    // the shortest way through it.
    @objc private func sendReceipt() {
        guard let verdict = verdict, let text = sharedText else { return }
        let sheet = UIActivityViewController(
            activityItems: [receiptImage(verdict, text: text)],
            applicationActivities: nil
        )
        sheet.popoverPresentationController?.sourceView = receiptButton
        sheet.popoverPresentationController?.sourceRect = receiptButton.bounds
        present(sheet, animated: true)
    }

    // The card itself: the score, the band, the message, the markers, the mark.
    // Drawn rather than laid out on screen, so it leaves as a picture and not as
    // a screenshot of this sheet with its buttons on it.
    private func receiptImage(_ verdict: ShareVerdict, text: String) -> UIImage {
        let size = CGSize(width: 380, height: 520)
        let card = UIView(frame: CGRect(origin: .zero, size: size))
        card.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)
        let gold = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)

        let score = UILabel(frame: CGRect(x: 24, y: 36, width: 200, height: 74))
        score.text = "\(verdict.deceit)"
        score.font = .systemFont(ofSize: 64, weight: .heavy)
        score.textColor = gold
        card.addSubview(score)

        let of = UILabel(frame: CGRect(x: 24, y: 108, width: 200, height: 20))
        of.text = "of 100"
        of.font = .systemFont(ofSize: 12, weight: .semibold)
        of.textColor = UIColor(white: 0.55, alpha: 1)
        card.addSubview(of)

        let band = UILabel(frame: CGRect(x: 24, y: 134, width: 332, height: 24))
        band.text = verdict.bandLabel
        band.font = .systemFont(ofSize: 16, weight: .semibold)
        band.textColor = UIColor(white: 0.88, alpha: 1)
        card.addSubview(band)

        let quote = UILabel(frame: CGRect(x: 24, y: 176, width: 332, height: 210))
        quote.numberOfLines = 0
        quote.font = .systemFont(ofSize: 16)
        quote.textColor = UIColor(white: 0.95, alpha: 1)
        quote.text = "“" + String(text.prefix(260)) + "”"
        card.addSubview(quote)

        // The behaviour the reading named, or the summary in its own words when
        // it named none. `checks` is empty for a message that tripped only
        // grammar markers, which is most ordinary messages — and this line was
        // drawn straight from it, so the receipt went out with a blank band under
        // the quote and nothing saying what the message had done. The sheet above
        // already falls back to the summary; the picture now does too.
        let markers = UILabel(frame: CGRect(x: 24, y: 392, width: 332, height: 64))
        markers.numberOfLines = 3
        markers.font = .systemFont(ofSize: 12, weight: .medium)
        markers.textColor = gold
        markers.text = verdict.checks.isEmpty
            ? String(verdict.summary.prefix(150))
            : verdict.checks.prefix(3).joined(separator: " · ")
        card.addSubview(markers)

        let brand = UILabel(frame: CGRect(x: 24, y: 470, width: 332, height: 24))
        brand.text = "Lies Buster"
        brand.font = .systemFont(ofSize: 13, weight: .semibold)
        brand.textColor = UIColor(white: 0.5, alpha: 1)
        card.addSubview(brand)

        let renderer = UIGraphicsImageRenderer(size: size)
        return renderer.image { context in
            card.layer.render(in: context.cgContext)
        }
    }

    // ------------------------------------------------------------- handing over

    // Fires the handoff exactly once, and only when there is a message to hand
    // over: a share with no text stays on this screen so it can say so rather
    // than opening the app on an empty box.
    //
    // This is the fallback path now. When a reading was shown, the app is a
    // choice the person makes, not a step they are pushed through.
    private func autoOpenIfReady() {
        // Not when the link cannot carry it. That share needs one more tap, and
        // it is asked for on this screen rather than taken without being said.
        guard !autoOpenFired, sharedText != nil, !isOpening, !overLimit else { return }
        autoOpenFired = true
        openApp()
    }

    @objc private func openApp() {
        guard let text = sharedText, !isOpening else { return }

        isOpening = true
        analyzeButton.isEnabled = false
        analyzeButton.setTitle(ShareText.t("Opening…"), for: .normal)
        // A moment of black screen with nothing said reads as a hang. This says
        // what is happening while the app comes forward.
        statusLabel.text = ShareText.t("Opening Lies Buster…")
        statusLabel.isHidden = false
        // Copied only because the button on this screen was tapped, never on
        // arrival: writing the board by itself is what made iOS ask to paste the
        // moment a share came in. Nothing here ever reads it back.
        if overLimit {
            UIPasteboard.general.string = text
            statusLabel.text = ShareText.t("Copied. Tap Paste in Lies Buster.")
        }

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
        statusLabel.text = ShareText.t(why) + ShareText.t(" Tap Try again.")
        analyzeButton.isEnabled = true
        analyzeButton.alpha = 1
        analyzeButton.setTitle(ShareText.t("Try again"), for: .normal)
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