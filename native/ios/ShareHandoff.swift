import Foundation

// The two decisions that decide whether a share works at all, kept free of
// UIKit so a real compiler can run them anywhere — including a build machine
// with no Xcode.
//
// Both were wrong once in a way that no reading of the source caught. The
// activation rule covered fewer item types than apps actually send, so the entry
// was missing for exactly the shares this app exists for. The link silently
// dropped anything over its cap, so a long message opened the app on an empty
// box. Neither is visible in a file listing and neither can be seen on a phone
// until someone tries. Here they are functions a test can call, and
// tests/ShareHandoffTests.swift does call them.

/// The item types a share can carry, as NSExtensionActivationRule names them.
enum ShareItem: String, CaseIterable {
    case text, url, page, image, file
}

/// Whether iOS lists "Lies Buster" in a share sheet. The plist rule below is the
/// only thing iOS consults, so this is not a guess about the entry: it is the
/// decision itself.
enum ShareRule {
    /// Types the rule declares.
    static let declared: Set<ShareItem> = [.text, .url, .page, .image, .file]

    /// Per-type ceilings. A type absent here is declared with `true`: allowed,
    /// with no ceiling of its own.
    static let ceilings: [ShareItem: Int] = [
        .url: 1,
        .page: 1,
        .image: 1,
        .file: 1,
    ]

    /// NSExtensionActivationSupportsAttachmentsWithMaxCount.
    static let maxAttachments = 4

    /// The key each type is declared under, so a test can hold this rule against
    /// the plist the extension actually ships.
    static let plistKeys: [ShareItem: String] = [
        .text: "NSExtensionActivationSupportsText",
        .url: "NSExtensionActivationSupportsWebURLWithMaxCount",
        .page: "NSExtensionActivationSupportsWebPageWithMaxCount",
        .image: "NSExtensionActivationSupportsImageWithMaxCount",
        .file: "NSExtensionActivationSupportsFileWithMaxCount",
    ]
    static let attachmentsKey = "NSExtensionActivationSupportsAttachmentsWithMaxCount"

    /// Apple's dictionary form, evaluated as iOS evaluates it: at least one item
    /// of a declared type, no type over its ceiling, and no more items in total
    /// than the attachment ceiling.
    static func accepts(_ items: [ShareItem]) -> Bool {
        guard !items.isEmpty, items.count <= maxAttachments else { return false }
        guard items.contains(where: { declared.contains($0) }) else { return false }
        for (item, ceiling) in ceilings {
            if items.filter({ $0 == item }).count > ceiling { return false }
        }
        return true
    }
}

/// The link the extension opens and the app reads: the only carrier of the
/// message between the two, so it has to survive every character a message can
/// contain.
enum ShareLink {
    static let scheme = "liesbuster"
    static let base = "liesbuster://share"

    /// What one share can carry. src/lib/shareHandoff.js holds the same number,
    /// and a test compares them: a link longer than the page accepts opens the
    /// app on an empty box.
    static let maxText = 20000

    /// The most the encoded link itself may grow to.
    ///
    /// The character cap above is not enough on its own, and this is the fault it
    /// could not see. Every character that is not an ASCII letter or digit is
    /// written as three characters per byte of its UTF-8 form, so a message of
    /// emoji costs twelve characters of link for each one typed. A message well
    /// inside the character cap therefore produced a link of a quarter of a
    /// megabyte, and iOS does not hand a link that long to an app: the share
    /// opened Lies Buster on an empty box and the message was gone. The ceiling
    /// belongs on the link, because the link is the thing that has to travel.
    /// Past it the extension copies the message instead, and says so.
    static let maxLink = 8000

    /// ASCII letters and digits only. Every other scalar is percent-encoded byte
    /// by byte, so the link is pure ASCII and no parser can reinterpret a
    /// character of the message. `CharacterSet.alphanumerics` is wrong here: it
    /// allows accented letters and CJK, which stay unescaped and then make
    /// URL(string:) return nil, losing the whole share.
    private static func isSafe(_ scalar: Unicode.Scalar) -> Bool {
        switch scalar.value {
        case 48...57, 65...90, 97...122: return true
        default: return false
        }
    }

    static func encode(_ text: String) -> String {
        var out = ""
        for scalar in text.unicodeScalars {
            if isSafe(scalar) {
                out.unicodeScalars.append(scalar)
            } else {
                for byte in String(scalar).utf8 {
                    out += String(format: "%%%02X", byte)
                }
            }
        }
        return out
    }

    /// How long the link's text parameter will be once encoded, counted without
    /// building it. Each scalar is either itself (one character) or three
    /// characters for each byte of its UTF-8 form.
    static func encodedLength(_ text: String) -> Int {
        var total = 0
        for scalar in text.unicodeScalars {
            if isSafe(scalar) {
                total += 1
            } else {
                switch scalar.value {
                case 0x80..<0x800: total += 2 * 3
                case 0x800..<0x10000: total += 3 * 3
                default: total += 4 * 3
                }
            }
        }
        return total
    }

    /// Over either ceiling there is no link to build: the caller must copy the
    /// message instead of opening an empty box.
    ///
    /// Counted in UTF-16 units, not characters, because that is the unit
    /// src/lib/shareHandoff.js slices on. Counting characters here let a message
    /// of emoji sit inside the cap as far as this file was concerned while the
    /// page cut it in half.
    static func overLimit(_ text: String) -> Bool {
        text.utf16.count > maxText || encodedLength(text) > maxLink
    }

    static func url(for text: String) -> URL {
        guard !overLimit(text), let made = URL(string: "\(base)?text=\(encode(text))") else {
            return URL(string: base)!
        }
        return made
    }

    /// The message out of an incoming link, or nil when there is none.
    static func text(from url: URL) -> String? {
        guard url.scheme == scheme else { return nil }
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
        guard let value = items.first(where: { $0.name == "text" })?.value,
              !value.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return nil }
        return value
    }
}