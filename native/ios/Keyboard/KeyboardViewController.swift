import UIKit

// The keyboard: the one way an app can be present inside another app's own
// screen on iOS.
//
// No app is allowed to read what another app displays — the sandbox forbids it
// and there is no API to ask for it, so no amount of code changes that. A
// keyboard is the exception Apple itself provides: it runs inside the app you
// are typing in, and it can read the field it is typing into (textDocumentProxy)
// and the clipboard. That covers WhatsApp, Messenger, Instagram, Telegram,
// Facebook, Messages and Gmail alike, because all of them use the system
// keyboard.
//
// It never analyses anything. It puts the message into the same liesbuster://
// link the share sheet builds, and the app opens with it already in the box, so
// the analysis, the free allowance and a membership are decided in exactly one
// place — inside the app.
//
// The link is the only carrier. Nothing is written to a shared container: a
// container is a capability, and a capability missing from a profile is what
// kept the share extension out of every share sheet without a word.
final class KeyboardViewController: UIInputViewController {

    // The cap, the encoder and the link live in ShareHandoff.swift, compiled
    // into this bundle as well, so what a message can travel in is defined once.

    private let titleLabel = UILabel()
    private let statusLabel = UILabel()
    private let typedButton = UIButton(type: .system)
    private let copiedButton = UIButton(type: .system)
    private let openButton = UIButton(type: .system)
    private let nextKeyboardButton = UIButton(type: .system)

    // The message the person just copied, offered as one tap the moment this
    // keyboard appears. Reading the pasteboard is silent once Full Access is
    // granted, so the copy they already made is waiting here instead of behind
    // a second button they have to know about.
    private let clipChip = UIButton(type: .system)
    private var pendingClip: String?
    private var lastClipboardChange = -1
    // Watches the clipboard while the keyboard is on screen. Reading changeCount
    // costs nothing and asks iOS for nothing, so this is free; without it the
    // offer only appeared when the keyboard first appeared, and a message copied
    // while it was already up waited for a swap away and back.
    private var clipboardTimer: Timer?
    private var heightConstraint: NSLayoutConstraint?
    private var chipHeight: NSLayoutConstraint?

    private let gold = UIColor(red: 0.99, green: 0.75, blue: 0.29, alpha: 1)
    private let ink = UIColor(white: 0.92, alpha: 1)
    private let quiet = UIColor(white: 0.62, alpha: 1)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.04, blue: 0.04, alpha: 1)
        buildLayout()
        // Said before anything is tapped. Without open access the copy button
        // cannot read the pasteboard at all, and a person who taps it deserves
        // to know which switch is the one that is off.
        if !hasOpenAccess {
            say("Full Access is off: you can read what you're typing. Turn it on in Settings to read a message you copied.")
        }
    }

    private func buildLayout() {
        // A keyboard that does not state its own height is drawn as a strip a
        // few points tall, and its buttons cannot be reached at all.
        // The height the rows actually need, not one guessed at: three rows of 46,
        // four gaps of 8, the title, the two-line status and the insets. At 214 the
        // buttons were compressed to about 40pt, under the 44pt a finger is
        // promised.
        let height = view.heightAnchor.constraint(equalToConstant: 240)
        height.priority = .defaultHigh
        height.isActive = true
        heightConstraint = height

        titleLabel.text = "Lies Buster"
        titleLabel.textColor = gold
        titleLabel.font = .systemFont(ofSize: 15, weight: .semibold)
        titleLabel.translatesAutoresizingMaskIntoConstraints = false

        // N15 — the one step nobody was told.
        //
        // The chip can only exist while this keyboard is on screen, and after
        // tapping Copy in WhatsApp the keyboard is almost always down: the person
        // taps Copy, looks for a button that is not there, and nothing anywhere
        // said the keyboard has to be open first. A keyboard cannot speak while it
        // is not shown, so the rule is stated here, the moment it is shown.
        statusLabel.text = "Tap the message box first so this keyboard is open — a copied message is offered here."
        statusLabel.textColor = quiet
        statusLabel.font = .systemFont(ofSize: 12)
        statusLabel.numberOfLines = 2
        statusLabel.translatesAutoresizingMaskIntoConstraints = false

        // N14 — named for what it does, not for one of the two things it reads.
        // It was "Read what I'm typing", which is the one case it could not serve
        // on a received message: that message is not in the compose field.
        style(typedButton, title: "Bust the message", filled: true)
        typedButton.addTarget(self, action: #selector(readTyped), for: .touchUpInside)

        style(copiedButton, title: "Read what I copied", filled: false)
        copiedButton.addTarget(self, action: #selector(readCopied), for: .touchUpInside)

        style(openButton, title: "Open Lies Buster", filled: false)
        openButton.addTarget(self, action: #selector(openApp), for: .touchUpInside)

        // A custom keyboard replaces the system one, so it must offer the way
        // back: without this the person is stuck in here with no way to reach
        // numbers, emoji or their own language.
        nextKeyboardButton.setTitle("⌨", for: .normal)
        nextKeyboardButton.setTitleColor(ink, for: .normal)
        nextKeyboardButton.titleLabel?.font = .systemFont(ofSize: 20)
        nextKeyboardButton.backgroundColor = UIColor(white: 0.16, alpha: 1)
        nextKeyboardButton.layer.cornerRadius = 12
        nextKeyboardButton.addTarget(self, action: #selector(nextKeyboard), for: .touchUpInside)
        nextKeyboardButton.translatesAutoresizingMaskIntoConstraints = false
        nextKeyboardButton.widthAnchor.constraint(equalToConstant: 54).isActive = true

        let bottomRow = UIStackView(arrangedSubviews: [openButton, nextKeyboardButton])
        bottomRow.axis = .horizontal
        bottomRow.spacing = 8
        bottomRow.translatesAutoresizingMaskIntoConstraints = false

        // The offer itself: the message already copied, one tap from being read.
        style(clipChip, title: "Bust this", filled: true)
        clipChip.addTarget(self, action: #selector(bustClip), for: .touchUpInside)
        clipChip.isHidden = true
        clipChip.titleLabel?.lineBreakMode = .byTruncatingTail
        // Only enforced while the offer is showing. A hidden arranged subview is
        // collapsed to nothing by the stack, and a live 46pt constraint on it
        // would fight that collapse — a broken constraint logged on every single
        // appearance, for a row that is not even on screen.
        let chipHeight = clipChip.heightAnchor.constraint(equalToConstant: 46)
        chipHeight.priority = .defaultHigh
        self.chipHeight = chipHeight

        let stack = UIStackView(arrangedSubviews: [clipChip, titleLabel, typedButton, copiedButton, bottomRow, statusLabel])
        stack.axis = .vertical
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 12),
            stack.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -12),
            stack.topAnchor.constraint(equalTo: view.topAnchor, constant: 10),
            stack.bottomAnchor.constraint(lessThanOrEqualTo: view.bottomAnchor, constant: -8),
            typedButton.heightAnchor.constraint(equalToConstant: 46),
            copiedButton.heightAnchor.constraint(equalToConstant: 46),
            openButton.heightAnchor.constraint(equalToConstant: 46)
        ])
    }

    private func style(_ button: UIButton, title: String, filled: Bool) {
        button.setTitle(title, for: .normal)
        button.setTitleColor(filled ? .black : gold, for: .normal)
        button.titleLabel?.font = .systemFont(ofSize: 16, weight: .semibold)
        button.backgroundColor = filled ? gold : UIColor(white: 0.14, alpha: 1)
        button.layer.cornerRadius = 12
        if !filled {
            button.layer.borderWidth = 1
            button.layer.borderColor = gold.withAlphaComponent(0.45).cgColor
        }
        button.translatesAutoresizingMaskIntoConstraints = false
    }

    private func say(_ text: String) {
        statusLabel.text = text
    }

    // ------------------------------------------------------------- the offer

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        offerClipboard()
        // The keyboard is usually already up when the person long-presses and
        // copies, and iOS sends no notice when the clipboard changes. A cheap
        // tick is the only way the offer can appear at the moment they copy
        // rather than at the moment the keyboard last appeared.
        clipboardTimer?.invalidate()
        clipboardTimer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] _ in
            self?.clipboardTick()
        }
    }

    override func viewWillDisappear(_ animated: Bool) {
        super.viewWillDisappear(animated)
        clipboardTimer?.invalidate()
        clipboardTimer = nil
    }

    // A keyboard can be torn down without the pair of view callbacks above ever
    // arriving, and a repeating timer outlives its controller: it would go on
    // ticking against nothing for as long as the process lives.
    deinit {
        clipboardTimer?.invalidate()
    }

    // Only when the board actually changed, and only with access granted: a tick
    // that re-offered on every second would fight the chip it just drew.
    @objc private func clipboardTick() {
        guard hasOpenAccess, UIPasteboard.general.changeCount != lastClipboardChange else { return }
        offerClipboard()
    }

    // The message on the clipboard, offered before anything is tapped.
    //
    // This is what turns the iPhone route into one step. The person long-presses
    // a message in WhatsApp and taps Copy — a menu every one of those apps
    // already has — then taps the globe. The message is here, on a gold button
    // that says what it is. One tap and it is in the analyser.
    //
    // Nothing opens by itself. A keyboard that launched the app whenever the
    // clipboard changed would pull the person out of the conversation they were
    // in the middle of, so the tap is the whole difference.
    //
    // changeCount is the cheap part: it says whether the board has changed since
    // this keyboard last looked, so one message is offered once and a foreground
    // with nothing new copied costs nothing.
    private func offerClipboard() {
        guard hasOpenAccess else {
            clearOffer()
            return
        }
        let board = UIPasteboard.general
        // Nothing new on the board. The offer already on screen is still the
        // right one, and re-drawing it on every tick would fight the person
        // reaching for it.
        guard board.changeCount != lastClipboardChange else { return }
        lastClipboardChange = board.changeCount

        // Something that is not text was copied — a photo, a file. The offer has
        // to go with it: a gold button still holding the message before last
        // would hand over words the person has already moved on from, and the
        // tick above makes that reachable every second the keyboard is up.
        guard board.hasStrings else {
            clearOffer()
            return
        }
        let text = (board.string ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        guard text.count >= 12 else {
            // A code, an address or one word is not a message, and offering it
            // would be offering the wrong thing.
            clearOffer()
            return
        }
        pendingClip = text
        showChip(text)
    }

    // Withdrawing the offer. The kept message goes with the button: the two are
    // one thing, and a button that can be tapped while the text behind it is
    // stale is worse than no button.
    private func clearOffer() {
        pendingClip = nil
        showChip(nil)
    }

    private func showChip(_ text: String?) {
        guard let text = text else {
            clipChip.isHidden = true
            chipHeight?.isActive = false
            heightConstraint?.constant = 240
            return
        }
        clipChip.setTitle("Bust: \(preview(text))", for: .normal)
        chipHeight?.isActive = true
        clipChip.isHidden = false
        // The same rows plus the offer: 46 for it and one more 8pt gap.
        heightConstraint?.constant = 292
        say("Copied in the other app. Tap the gold button.")
    }

    @objc private func bustClip() {
        // The offer is kept, so a second tap re-runs the same message instead of
        // doing nothing after the app has been opened once.
        guard let text = pendingClip else { return }
        hand(text)
    }

    private func preview(_ text: String) -> String {
        let oneLine = text.replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
        return oneLine.count <= 42 ? oneLine : String(oneLine.prefix(42)) + "…"
    }

    // ------------------------------------------------------------ reading it in

    // The message in the field this keyboard is typing into.
    //
    // A selection wins: long-press a message inside a text field and the range is
    // handed over. Otherwise the text before the caret is read, which is the
    // message being composed. Some apps expose only the line the caret is on, and
    // that is what the copied path beside this one is for.
    private func typedMessage() -> String? {
        let proxy = textDocumentProxy
        if let selected = proxy.selectedText,
           !selected.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            return selected
        }
        // Both sides of the caret are read. A caret in the middle of a draft —
        // someone fixes a word and taps the keyboard again — left the text after
        // it out, so half the message was analysed as if it were all of it.
        let before = proxy.documentContextBeforeInput ?? ""
        let after = proxy.documentContextAfterInput ?? ""
        let whole = before + after
        guard !whole.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            return nil
        }
        return whole
    }

    // A message the person copied in the app they were reading. This is the path
    // for a message that is not in a text field — a received WhatsApp message, an
    // Instagram DM, an email — where long-press → Copy is the one step those apps
    // all offer.
    // Whether the person granted Full Access. The pasteboard is the only thing
    // that depends on it, and iOS answers nil to a read without it — which the
    // screen used to report as "nothing has been copied", blaming the person for
    // a switch only they can turn on.
    private var hasOpenAccess: Bool { hasFullAccess }

    private func copiedMessage() -> String? {
        guard hasOpenAccess else { return nil }
        guard let text = UIPasteboard.general.string,
              !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            return nil
        }
        return text
    }

    // N14 — the primary button, made to work in the case it was built for.
    //
    // It read the field and nothing else, so on the one scenario it exists for —
    // a message *received* in WhatsApp, with the compose box empty because the
    // person is reading and not writing — it answered "nothing in the box yet"
    // and did nothing. A received message is not in that field and never will be;
    // it is on the clipboard, because Copy is the only control those apps offer.
    //
    // So the field is tried first (a draft, or a selection), and the copied
    // message second. Both are the message the person is looking at; only the
    // order changes. When neither is there, the screen names the exact step and,
    // when the switch is the reason, names the switch.
    @objc private func readTyped() {
        if let typed = typedMessage() {
            hand(typed)
            return
        }
        if let copied = copiedMessage() {
            say("Reading the message you copied.")
            hand(copied)
            return
        }
        guard hasOpenAccess else {
            say("Nothing in the box, and Full Access is off — so a copied message cannot be read either. Turn it on in Settings → General → Keyboard.")
            return
        }
        say("Nothing to read yet. Long-press the message in the chat, tap Copy, then tap Bust the message.")
    }

    @objc private func readCopied() {
        guard hasOpenAccess else {
            say("Turn Full Access on for Lies Buster: Settings → General → Keyboard → Keyboards. Then this reads what you copied.")
            return
        }
        guard let text = copiedMessage() else {
            say("Nothing has been copied. Long-press the message and tap Copy first.")
            return
        }
        hand(text)
    }

    // ------------------------------------------------------------- handing over

    private func hand(_ text: String) {
        // Over the link's ceiling the message cannot travel inside it, and opening
        // the app anyway would show an empty box with the message gone. It goes to
        // the clipboard instead, which is one tap and never a silent loss.
        guard !ShareLink.overLimit(text) else {
            // Over the ceiling the message cannot travel inside the link, and
            // opening the app anyway would show an empty box with the message
            // gone. Without open access the clipboard cannot hold it either, so
            // that is said instead of claiming a copy that never happened.
            guard hasOpenAccess else {
                say("This message is too long to carry across. Copy it and paste it into Lies Buster.")
                return
            }
            UIPasteboard.general.string = text
            say("Long message copied. Open Lies Buster and paste it in.")
            openApp()
            return
        }
        say("Opening Lies Buster…")
        open(ShareLink.url(for: text))
    }

    // Opening the app, through the one route that answers.
    //
    // This is the fault that made the keyboard look dead. A keyboard extension's
    // context does not open links — extensionContext.open is documented for Today
    // widgets and answers false here — and the fallback meant to catch that lived
    // inside its completion handler. A handler iOS never called left the tap
    // doing nothing at all, with the screen sitting on "Opening Lies Buster…".
    // The share sheet carried this same fault, had it found and fixed, and is
    // held to the rule by tests/share-flow.test.mjs; the keyboard kept it because
    // no test ever read this file's launch. The responder chain is the route that
    // reaches the containing app on every iOS version this app runs on, so it is
    // the only one asked.
    private func open(_ url: URL) {
        var responder: UIResponder? = self
        while let current = responder {
            if let application = current as? UIApplication {
                application.open(url, options: [:]) { [weak self] opened in
                    DispatchQueue.main.async {
                        guard !opened else { return }
                        self?.say("Lies Buster could not be opened. Copy the message and open the app yourself.")
                    }
                }
                return
            }
            responder = current.next
        }
        say("Lies Buster could not be opened. Copy the message and open the app yourself.")
    }

    @objc private func openApp() {
        guard let url = URL(string: ShareLink.base) else { return }
        say("Opening Lies Buster…")
        open(url)
    }

    @objc private func nextKeyboard() {
        advanceToNextInputMode()
    }
}