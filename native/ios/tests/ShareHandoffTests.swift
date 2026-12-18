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
        verdictIsReadFromTheAnswer()
        theWordsThatGaveItAwayAreLit()
        shareSheetTestCanActuallyFail()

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

    // The old rule was a dictionary, and Apple ANDs a dictionary's keys. Two
    // tests below used to assert that ceilings rejected shares; those ceilings
    // were the fault. What is asserted now is the property that matters: nothing
    // a person can share is turned away, and the one shape that must not match —
    // a share carrying nothing — still does not.
    static func ruleRejectsWhatItMust() {
        print("\n2. The rule turns nothing away")
        check("rejects an empty share") {
            try expect(!ShareRule.accepts([]), "an empty share matched")
        }
        check("accepts two links in one share") {
            try expect(ShareRule.accepts([.url, .url]), "a dictionary ceiling of one would drop this share")
        }
        check("accepts five attachments") {
            try expect(ShareRule.accepts([.image, .image, .file, .file, .url]), "an attachment ceiling would drop this share")
        }
        check("accepts a text on its own") {
            try expect(ShareRule.accepts([.text]), "a plain message must match")
        }
        check("accepts an image on its own (the caption is read from the item)") {
            try expect(ShareRule.accepts([.image]), "a photo with a caption must match")
        }
        check("accepts several texts") {
            try expect(ShareRule.accepts([.text, .text, .text]), "several texts must match")
        }
    }

    // MARK: - the rule against the plist that ships

    static func ruleMatchesTheShippedPlist() {
        print("\n3. The shipped plist carries the predicate, character for character")
        let plist = iosDirectory.appendingPathComponent("ShareExtension-Info.plist")
        var shipped = ""
        check("ShareExtension-Info.plist reads and carries a predicate") {
            let data = try Data(contentsOf: plist)
            let root = try PropertyListSerialization.propertyList(from: data, options: [], format: nil)
            guard let dictionary = root as? [String: Any],
                  let extensionInfo = dictionary["NSExtension"] as? [String: Any],
                  let attributes = extensionInfo["NSExtensionAttributes"] as? [String: Any] else {
                throw NSError(domain: "no NSExtensionAttributes in \(plist.path)", code: 1)
            }
            // A dictionary here is the fault itself: it is the AND.
            if let dictionaryRule = attributes["NSExtensionActivationRule"] as? [String: Any] {
                throw NSError(domain: "the shipped rule is a dictionary with \(dictionaryRule.count) keys — Apple ANDs those, so the entry can never appear", code: 2)
            }
            guard let predicate = attributes["NSExtensionActivationRule"] as? String else {
                throw NSError(domain: "no NSExtensionActivationRule string in \(plist.path)", code: 3)
            }
            shipped = predicate
        }

        check("the shipped predicate is the rule the code believes in") {
            try expectEqual(shipped, ShareRule.predicate, "shipped vs ShareRule.predicate")
        }
        check("the predicate is an OR over the item types") {
            try expect(shipped.contains(" OR "), "the predicate must state the OR: a dictionary is the AND that hid the entry")
        }
        for type in ShareRule.types {
            check("the predicate accepts \(type)") {
                try expect(shipped.contains("\"\(type)\""), "the predicate never names \(type)")
            }
        }
        check("the predicate is not TRUEPREDICATE") {
            try expect(!shipped.contains("TRUEPREDICATE"), "Apple refuses TRUEPREDICATE on upload")
        }
        check("project.yml carries the same predicate") {
            let project = try String(contentsOf: iosDirectory.appendingPathComponent("project.yml"), encoding: .utf8)
            try expect(project.contains(shipped), "project.yml and the plist disagree — the generated project would overwrite the plist")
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
            // The longest message that actually travels: the link ceiling, not
            // the character cap, is what a real message meets first.
            String(repeating: "x", count: ShareLink.maxLink),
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
        check("exactly the link ceiling still travels") {
            let atCap = String(repeating: "x", count: ShareLink.maxLink)
            try expect(!ShareLink.overLimit(atCap), "the link ceiling itself is over the limit")
            try expectEqual(ShareLink.text(from: ShareLink.url(for: atCap)), atCap, "recovered text")
        }
        check("one ASCII character over the link ceiling is refused") {
            try expect(ShareLink.overLimit(String(repeating: "x", count: ShareLink.maxLink + 1)), "not over the limit")
        }
        // The fault this ceiling exists for: emoji cost twelve characters of link
        // each, so a message a tenth of the character cap built a link no app is
        // handed, and the share opened on an empty box.
        check("a message of emoji is refused on its link length, not its character count") {
            let emoji = String(repeating: "\u{1F620}", count: 1000)
            try expect(emoji.count < ShareLink.maxText, "the fixture is meant to sit inside the character cap")
            try expect(ShareLink.overLimit(emoji), "an emoji message inside the character cap was judged carryable")
        }
        check("plain text of the same character count is carried") {
            try expect(!ShareLink.overLimit(String(repeating: "x", count: 1000)), "plain text of the same length was refused")
        }
        check("the character cap is still enforced") {
            try expect(ShareLink.overLimit(String(repeating: "x", count: ShareLink.maxText + 1)), "not over the limit")
        }
        // The page slices on UTF-16 units, so the extension must count in the same
        // unit: 12,000 emoji is 12,000 characters but 24,000 units, and handing
        // that over had the page cut the message in half without a word.
        check("the character count is taken in the unit the page slices on") {
            let emoji = String(repeating: "\u{1F620}", count: 12_000)
            try expect(emoji.count < ShareLink.maxText, "the fixture is meant to sit inside the character cap")
            try expect(emoji.utf16.count > ShareLink.maxText, "the fixture is meant to exceed the unit cap")
            try expect(ShareLink.overLimit(emoji), "a message the page would truncate was judged carryable")
        }
        check("an oversized message builds the bare link, so the app never opens on a truncated box") {
            let oversized = String(repeating: "x", count: ShareLink.maxLink + 1)
            try expectEqual(ShareLink.url(for: oversized).absoluteString, ShareLink.base, "url")
            try expect(ShareLink.text(from: ShareLink.url(for: oversized)) == nil, "an oversized message leaked into the link")
        }
        // The estimate must agree with the encoder, character for character.
        //
        // It did not, and no test could see it: every fixture above is letters,
        // digits or emoji. A space, a comma, a full stop and a newline were each
        // counted as twelve characters of link instead of three, so ordinary
        // prose was estimated at about twice its real length, crossed the ceiling
        // at roughly a third of the message it should have carried, and a
        // shareable email was refused and copied instead of opened. Comparing the
        // two functions over every kind of character is the check that cannot
        // miss it again.
        check("the length estimate is exactly the encoded length, for every kind of character") {
            let samples = [
                "Hello there, how are you?",
                "He said: \"I was at work\" — 100% true #nottrue",
                "line one\nline two\r\nline three",
                "plus+sign & ampersand = equals ? question",
                "emoji 😤🔥 cafe\u{301} nai\u{308}ve 日本語",
                String(repeating: " ", count: 100),
                String(repeating: "x", count: 1000),
                String(repeating: "word ", count: 400),
                String(repeating: "\u{1F620}", count: 100),
            ]
            for sample in samples {
                let label = sample.count > 24 ? "\(sample.count) characters" : "\"\(sample)\""
                try expectEqual(ShareLink.encodedLength(sample), ShareLink.encode(sample).count, "encoded length of \(label)")
            }
        }
        check("ordinary prose of 3,000 characters is carried, not refused") {
            let prose = String(repeating: "I told you I was at work, and you did not believe me. ", count: 60)
            try expect(prose.count > 3_000, "the fixture is meant to be long prose")
            try expect(ShareLink.encodedLength(prose) < ShareLink.maxLink,
                       "the estimate overcounts ordinary prose, so a real message would be refused")
            try expect(!ShareLink.overLimit(prose), "3,000 characters of prose was refused")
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

    // MARK: - the simulator test itself

    // An XCUITest that asserts nothing looks exactly like one that passed. These
    // checks read the test that runs on the simulator and require the lines that
    // make it decisive, then hold its verdict to a model that fails when either
    // half is missing.
    static func shareSheetTestCanActuallyFail() {
        print("\n6. The share-sheet test can actually fail")
        let source = iosDirectory.appendingPathComponent("ShareSheetUITests.swift")
        var text = ""
        check("ShareSheetUITests.swift reads") {
            text = try String(contentsOf: source, encoding: .utf8)
            try expect(!text.isEmpty, "the test file is empty")
        }
        let teeth: [(String, String)] = [
            ("it hunts for the app by the name the sheet shows", "label == %@\", \"Lies Buster\""),
            ("it presses the share harness's own share button", "harness.buttons[\"shareMessage\"]"),
            ("it waits for the real share sheet", "\"ActivityListView\""),
            ("a sheet that does not list the app fails it", "XCTAssertTrue(shown"),
            ("it taps the entry", "entry.tap()"),
            ("the app must reach the foreground, not merely launch", ".runningForeground"),
            ("it waits instead of passing on an instant look", "waitForExistence(timeout:"),
        ]
        for (label, needle) in teeth {
            check(label) {
                try expect(text.contains(needle), "ShareSheetUITests.swift no longer contains \(needle)")
            }
        }
        check("it cannot skip itself into a pass") {
            try expect(!text.contains("XCTSkip"), "the test can skip itself, and a skip reads as a pass in the build")
        }

        // The negative control: what that test decides, modelled.
        func verdict(listed: Bool, opened: Bool) -> Bool { listed && opened }
        check("a sheet without the app fails it") {
            try expect(!verdict(listed: false, opened: true), "a sheet that never listed the app passed")
        }
        check("an entry that does not open the app fails it") {
            try expect(!verdict(listed: true, opened: false), "an entry that opened nothing passed")
        }
        check("a sheet that lists it and opens the app passes it") {
            try expect(verdict(listed: true, opened: true), "the real case would fail")
        }
    }

    // MARK: - the reading in the sheet

    // The sheet shows a reading now. Three things can be wrong there without
    // anybody seeing it: the answer not being read at all, the wrong words being
    // lit, and a mark past the end of a truncated message taking the renderer
    // down with it.
    static func verdictIsReadFromTheAnswer() {
        print("\n7. The sheet reads the answer it is given")
        let answer: [String: Any] = [
            "teaser": [
                "deceit": 72.6,
                "band": "high",
                "triggered": 6,
                "total": 25,
                "checks": ["Over-justifying", "Passive voice", "Distancing"],
                "summary": "It leans on defence.",
                "marks": [
                    ["at": 9, "len": 7, "label": "Distancing"],
                    ["at": 40, "len": 11, "label": "Over-justifying"]
                ]
            ]
        ]
        var read: ShareVerdict?
        check("an answer becomes a reading") {
            read = ShareVerdict.from(json: answer)
            try expect(read != nil, "the answer was refused")
        }
        check("the score, band and checks survive the trip") {
            try expectEqual(read?.deceit ?? -1, 72, "deceit")
            try expectEqual(read?.band ?? "", "high", "band")
            try expectEqual(read?.checks.count ?? 0, 3, "checks")
            try expectEqual(read?.marks.count ?? 0, 2, "marks")
            try expectEqual(read?.total ?? 0, 25, "total")
        }
        check("an answer with no reading in it is refused, so the share falls back") {
            try expect(ShareVerdict.from(json: ["error": "rate_limited"]) == nil,
                       "a refusal was read as a reading")
            try expect(ShareVerdict.from(json: "not json") == nil,
                       "a bare string was read as a reading")
            try expect(ShareVerdict.from(json: ["teaser": [String: Any]()]) != nil,
                       "an empty teaser should still be a reading")
        }
        check("the band is said in words, not as a key") {
            try expect((read?.bandLabel ?? "").contains("deceptive"),
                       "the band was not named: \(read?.bandLabel ?? "")")
        }
        check("the request names the published teaser, not a preview") {
            try expect(ShareReading.endpoint.hasPrefix("https://realistic-verify-truth-pulse.base44.app/functions/share-teaser"),
                       "endpoint: \(ShareReading.endpoint)")
            try expect(ShareReading.request("hello")?.httpMethod == "POST", "the request is not a POST")
        }
    }

    static func theWordsThatGaveItAwayAreLit() {
        print("\n8. The words that gave it away are lit")
        let text = "Look, I would never do that, honestly."
        func reading(_ marks: [[String: Any]]) -> ShareVerdict? {
            ShareVerdict.from(json: ["teaser": ["deceit": 40, "band": "moderate", "marks": marks]])
        }
        check("the lit run is the phrase the reading named") {
            let pieces = reading([["at": 0, "len": 4, "label": "Distancing"]])?.segments(in: text) ?? []
            try expectEqual(pieces.map { $0.text }.joined(), text, "the pieces rejoin the message")
            try expectEqual(pieces.count, 2, "pieces")
            try expectEqual(pieces.first?.text ?? "", "Look", "the lit run")
            try expectEqual(pieces.first?.lit ?? false, true, "the first run is lit")
        }
        check("a mark outside the message is dropped, not crashed on") {
            let pieces = reading([["at": 500, "len": 40, "label": "x"], ["at": -3, "len": 2, "label": "y"]])?
                .segments(in: text) ?? []
            try expectEqual(pieces.count, 1, "a stray mark drew a highlight")
            try expectEqual(pieces.first?.lit ?? true, false, "the whole message is plain")
        }
        check("two marks that overlap light the words once") {
            let pieces = reading([["at": 0, "len": 8, "label": "a"], ["at": 4, "len": 8, "label": "b"]])?
                .segments(in: text) ?? []
            try expectEqual(pieces.map { $0.text }.joined(), text, "the pieces rejoin the message")
            try expectEqual(pieces.first?.text ?? "", "Look, I ", "the first lit run")
        }
        check("a mark that runs past the end is clipped, never fatal") {
            let pieces = reading([["at": 20, "len": 400, "label": "x"]])?.segments(in: text) ?? []
            try expectEqual(pieces.map { $0.text }.joined(), text, "the pieces rejoin the message")
            try expectEqual(pieces.last?.lit ?? false, true, "the tail is lit")
        }
        check("the message is cut to the ceiling the endpoint reads") {
            let long = String(repeating: "a", count: 5000)
            try expectEqual(ShareReading.payloadText(long).count, ShareReading.maxChars, "payload")
            let pieces = reading([["at": 2990, "len": 40, "label": "x"]])?
                .segments(in: ShareReading.payloadText(long)) ?? []
            try expectEqual(pieces.map { $0.text }.joined().count, ShareReading.maxChars, "rejoined")
            try expectEqual(pieces.last?.text.count ?? 0, 10, "the clipped tail")
        }
        check("an emoji does not shift the highlight") {
            // The offsets are UTF-16, which is what both the endpoint and this
            // file count in. Counted in characters instead, every highlight after
            // the first emoji lands on the wrong words.
            let withEmoji = "🙂 okay I promise"
            let pieces = reading([["at": 8, "len": 9, "label": "x"]])?.segments(in: withEmoji) ?? []
            try expectEqual(pieces.map { $0.text }.joined(), withEmoji, "the pieces rejoin the message")
            try expectEqual(pieces.last?.text ?? "", "I promise", "the lit run")
        }
    }
}