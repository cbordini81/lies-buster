import AppIntents
import UIKit

// "Check a message" from anywhere on the phone.
//
// The share sheet needs the app's own sheet, the keyboard needs installing and a
// text field, and neither can be reached from a screen that has no share button.
// This is the fourth way in, and the only one that iOS lets a person bind to a
// physical gesture: an App Intent can sit on the Action Button, on Back Tap, on
// the Lock Screen, in Shortcuts, and be spoken to Siri. It reads what was just
// copied — the one step every messaging app offers — and opens Lies Buster on
// the analyser with it in the box.
//
// It never analyses anything. It builds the same liesbuster:// link the share
// sheet and the keyboard build, and the app reads it back, so the analysis, the
// free allowance and a membership are decided in exactly one place.
//
// Guarded to iOS 16: App Intents arrived there, and the app still deploys to 15,
// where this file simply compiles to nothing.
@available(iOS 16.0, *)
struct BustMessageIntent: AppIntent {

    static var title: LocalizedStringResource = "Check a message"

    static var description = IntentDescription(
        "Reads a message for deception in Lies Buster. Leave the message empty to use what you copied."
    )

    // The app has to come forward: the answer is a screen, not a notification.
    static var openAppWhenRun: Bool = true

    // Filled by Siri or a Shortcut when the words are spoken or typed in;
    // empty means "use the clipboard", which is the gesture people actually
    // have — long-press a message, Copy, then run this.
    @Parameter(title: "Message", description: "Leave empty to use what you copied.")
    var message: String?

    init() {}

    init(message: String?) {
        self.message = message
    }

    func perform() async throws -> some IntentResult {
        let copied = UIPasteboard.general.string
        let text = (message ?? copied ?? "").trimmingCharacters(in: .whitespacesAndNewlines)

        // Nothing to read: said plainly, so the person is not left looking at an
        // empty box wondering what went wrong.
        guard !text.isEmpty else {
            throw BustIntentError.nothingToRead
        }

        // Over the link's ceiling the message cannot travel inside it, and
        // opening the app anyway would show an empty box with the message gone.
        // It stays on the clipboard, which is one paste away.
        guard !ShareLink.overLimit(text) else {
            UIPasteboard.general.string = text
            throw BustIntentError.tooLong
        }

        // Opened on the main actor with the completion form: the async overload
        // of open is not guaranteed to be callable from whatever actor perform()
        // is handed, and a dead handoff here would be silent.
        await MainActor.run {
            UIApplication.shared.open(ShareLink.url(for: text), options: [:], completionHandler: nil)
        }
        return .result()
    }
}

// What the person sees when the intent cannot do its job. Both cases are ones a
// person can act on, and neither is a silent no-op.
// The protocol and the resource type it returns are iOS 16, and this app still
// supports iOS 15. Without the annotation the whole app fails to compile for the
// older target — "'LocalizedStringResource' is only available in iOS 16 or
// newer" — which is what stopped the first build that ever reached the compiler.
// Every use of this error is inside BustMessageIntent, which is 16-only itself,
// so guarding it here changes nothing that can run on a 15 device.
@available(iOS 16.0, *)
enum BustIntentError: Swift.Error, CustomLocalizedStringResourceConvertible {
    case nothingToRead
    case tooLong

    var localizedStringResource: LocalizedStringResource {
        switch self {
        case .nothingToRead:
            return "Copy the message first, then run this again."
        case .tooLong:
            return "That message is too long to hand over. It is on your clipboard — open Lies Buster and paste it in."
        }
    }
}

// The phrases Siri answers to, and what the Shortcuts app lists. The application
// name is interpolated because iOS requires every phrase to contain it.
@available(iOS 16.0, *)
struct LiesBusterShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: BustMessageIntent(),
            // A plain instruction with a real noun in it: what to do, and to
            // what. "Bust this" was the brand's verb and it gave Siri nothing to
            // match — no verb the system knows, and "this" pointing at nothing
            // once the words left the screen. Every phrase must still contain
            // the app name, or iOS ignores it entirely.
            phrases: [
                "Check a message with \(.applicationName)",
                "Check this message with \(.applicationName)",
                "Read a message with \(.applicationName)",
                "Check a message in \(.applicationName)"
            ],
            shortTitle: "Check message",
            systemImageName: "checkmark.shield"
        )
    }
}