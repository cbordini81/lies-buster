import Foundation

// The share decisions, compiled and executed in Swift itself.
//
//     swiftc ShareHandoff.swift tests/ShareHandoffTests.swift -o /tmp/share && /tmp/share
//
// Nothing here is a mirror of the shipping code: ShareHandoff.swift is the file
// the app and the extension both compile, so what passes here is what ships. The
// activation rule is also held against the plist in this folder, key by key, so
// the rule the test trusts and the rule iOS reads cannot drift apart.
@main
struct ShareHandoffTests {
    static var pass = 0
    static var failures: [String] = []

    static func check(_ name: String, _ body: () throws -> Void) {
        do {
            try body()
            pass += 1
            print("  PASS  \(name)")
        } catch {
            failures.append("\(name) - \(error.localizedDescription)")
            print("  FAIL  \(name)\n        \(error.localizedDescription)")
        }
    }

    static func expect(_ condition: Bool, _ message: String) throws {
        if !condition { throw NSError(domain: message, code: 1) }
    }

    static func expectEqual<T: Equatable>(_ actual: T, _ expected: T, _ what: String) throws {
        if actual != expected { throw NSError(domain: "\(what): expected \(expected), got \(actual)", code: 1) }
    }

    static var iosDirectory: URL {
        URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()
            .deletingLastPathComponent()
    }

    static func main() {
        print("Share decisions, executed in Swift")
        print("  extension cap: \(ShareLink.maxText)")

        ruleAcceptsWhatPeopleShare()
        ruleRejectsWhatItMust()
        ruleMatchesTheShippedPlist()
        linkSurvivesEveryCharacter()
        linkRefusesWhatItCannotCarry()

        print("")
        if failures.isEmpty {
            print("All \(pass) Swift share checks passed.")
            return
        }
        print("\(failures.count) FAILED, \(pass) passed")
        for failure in failures { print("  - \(failure)") }
        exit(1)
    }

    // MARK: - the listing decision

    static func ruleAcceptsWhatPeopleShare() {
        print("\n1. The rule accepts what people actually share")
        let payloads: [(String, [ShareItem])] = [
            ("a plain message from Messages or WhatsApp", [.text]),
            ("a message with a link, as WhatsApp and Mail send it", [.text, .url]),
            ("a page shared from Safari", [.url]),
            ("a photo shared from Photos", [.image]),
            ("a message with a link and a photo", [.text, .url, .image]),
            ("a document shared from Files", [.file]),
        ]
        for (label, items) in payloads {
            check("accepts \(label)") {
                try expect(ShareRule.accepts(items), "\(items) would not list the entry")
            }
        }
    }

    static func ruleRejectsWhatItMust() {
        print("\n2. The rule rejects what it must")
        check("rejects an empty share") {
            try expect(!ShareRule.accepts([]), "an empty share matched")
        }
        check("rejects two links in one share") {
            try expect(!ShareRule.accepts([.url, .url]), "two URLs matched a ceiling of one")
        }
        check("rejects five attachments") {
            try expect(!ShareRule.accepts([.image, .image, .file, .file, .url]), "five items matched a ceiling of four")
        }
        check("accepts exactly four attachments") {
            try expect(ShareRule.accepts([.image, .file, .url, .text]), "four items should match")
        }
        check("accepts several texts (the rule declares text with no ceiling)") {
            try expect(ShareRule.accepts([.text, .text, .text]), "text is declared as true, so it has no ceiling")
        }
    }

    // MARK: - the rule against the plist that ships

    static func ruleMatchesTheShippedPlist() {
        print("\n3. The rule equals the plist the extension ships, key by key")
        let plist = iosDirectory.appendingPathComponent("ShareExtension-Info.plist")
        var rule: [String: Any] = [:]
        check("ShareExtension-Info.plist reads and carries a 6-key activation rule") {
            let data = try Data(contentsOf: plist)
            let root = try PropertyListSerialization.propertyList(from: data, options: [], format: nil)
            guard let dictionary = root as? [String: Any],
                  let extensionInfo = dictionary["NSExtension"] as? [String: Any],
                  let attributes = extensionInfo["NSExtensionAttributes"] as? [String: Any],
                  let shipped = attributes["NSExtensionActivationRule"] as? [String: Any] else {
                throw NSError(domain: "no NSExtensionActivationRule in \(plist.path)", code: 1)
            }
            rule = shipped
            try expectEqual(rule.count, 6, "keys in the shipped rule")
        }

        for item in ShareItem.allCases {
            let key = ShareRule.plistKeys[item]!
            check("the plist declares \(key) exactly as the rule does") {
                try expect(rule[key] != nil, "the shipped plist has no \(key)")
                if let ceiling = ShareRule.ceilings[item] {
                    try expectEqual(rule[key] as? Int, ceiling, key)
                } else {
                    try expectEqual(rule[key] as? Bool, true, "\(key) (declared with no ceiling)")
                }
            }
        }

        check("the plist caps attachments at \(ShareRule.maxAttachments)") {
            try expectEqual(rule[ShareRule.attachmentsKey] as? Int, ShareRule.maxAttachments, ShareRule.attachmentsKey)
        }
    }

    // MARK: - the handover

    static func linkSurvivesEveryCharacter() {
        print("\n4. The link survives every character a message can carry")
        let payloads: [String] = [
            "short",
            "He said: \"I was at work\" — 100% true #nottrue",
            "line one\nline two\r\nline three",
            "plus+sign & ampersand = equals ? question",
            "emoji 😤🔥 cafe\u{301} nai\u{308}ve 日本語",
            String(repeating: "a", count: 500),
            String(repeating: "x", count: ShareLink.maxText),
        ]
        for text in payloads {
            let label = text.count > 40 ? "\(text.count) characters" : "\"\(text.prefix(40))\""
            check("round trip survives \(label)") {
                let url = ShareLink.url(for: text)
                let ascii = url.absoluteString.unicodeScalars.allSatisfy { $0.value < 128 }
                try expect(ascii, "the link is not pure ASCII")
                try expectEqual(ShareLink.text(from: url), text, "recovered text")
            }
        }
        check("the app reads the same key the extension writes") {
            let url = URL(string: "liesbuster://share?text=hello")!
            try expectEqual(ShareLink.text(from: url), "hello", "text")
        }
        check("a link with no message yields nil, so the app keeps waiting") {
            try expect(ShareLink.text(from: URL(string: "liesbuster://share")!) == nil, "empty link produced text")
            try expect(ShareLink.text(from: URL(string: "liesbuster://share?text=%20%20")!) == nil, "whitespace produced text")
        }
    }

    static func linkRefusesWhatItCannotCarry() {
        print("\n5. A message too long to carry is refused, never truncated")
        check("one character over the cap is over the limit") {
            try expect(ShareLink.overLimit(String(repeating: "x", count: ShareLink.maxText + 1)), "not over the limit")
            try expect(!ShareLink.overLimit(String(repeating: "x", count: ShareLink.maxText)), "the cap itself is over the limit")
        }
        check("an oversized message builds the bare link, so the app never opens on a truncated box") {
            let oversized = String(repeating: "x", count: ShareLink.maxText + 1)
            try expectEqual(ShareLink.url(for: oversized).absoluteString, ShareLink.base, "url")
            try expect(ShareLink.text(from: ShareLink.url(for: oversized)) == nil, "an oversized message leaked into the link")
        }
        check("the page accepts exactly the number the extension hands over") {
            // native/ios -> native -> the repository root, where src/ lives.
            let handoff = iosDirectory.deletingLastPathComponent().deletingLastPathComponent()
                .appendingPathComponent("src/lib/shareHandoff.js")
            let source = try String(contentsOf: handoff, encoding: .utf8)
            guard let range = source.range(of: "MAX_CHARS") else {
                throw NSError(domain: "src/lib/shareHandoff.js has no MAX_CHARS", code: 1)
            }
            let tail = source[range.upperBound...].prefix(20)
            let digits = tail.drop(while: { !$0.isNumber }).prefix(while: { $0.isNumber || $0 == "_" })
            let page = Int(digits.replacingOccurrences(of: "_", with: ""))
            try expectEqual(ShareLink.maxText, page, "extension cap vs src/lib/shareHandoff.js MAX_CHARS")
        }
    }
}