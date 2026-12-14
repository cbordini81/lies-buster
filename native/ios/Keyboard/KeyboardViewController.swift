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
        let height = view.heightAnchor.constraint(equalToConstant: 214)
        height.priority = .defaultHigh
        height.isActive = true

        titleLabel.text = "Lies Buster"
        titleLabel.textColor = gold
        titleLabel.font = .systemFont(ofSize: 15, weight: .semibold)
        titleLabel.translatesAutoresizingMaskIntoConstraints = false

        statusLabel.text = "Read the message you're typing, or one you copied."
        statusLabel.textColor = quiet
        statusLabel.font = .systemFont(ofSize: 12)
        statusLabel.numberOfLines = 2
        statusLabel.translatesAutoresizingMaskIntoConstraints = false

        style(typedButton, title: "Read what I'm typing", filled: true)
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

        let stack = UIStackView(arrangedSubviews: [titleLabel, typedButton, copiedButton, bottomRow, statusLabel])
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

    @objc private func readTyped() {
        guard let text = typedMessage() else {
            say("Nothing in the box yet. Paste or type the message, then tap again.")
            return
        }
        hand(text)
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