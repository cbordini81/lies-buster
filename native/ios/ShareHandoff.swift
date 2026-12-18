import Foundation
// A Linux toolchain keeps URLRequest and URLSession here rather than in
// Foundation, and this file is compiled on Linux on every push so the reading
// the sheet makes is executed rather than described. Apple platforms never take
// this branch.
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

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

/// The item types a share can carry.
enum ShareItem: String, CaseIterable {
    case text, url, page, image, file
}

/// Whether iOS lists "Lies Buster" in a share sheet.
///
/// The rule used to be a dictionary, and that is the fault this app kept
/// shipping. Apple ANDs a dictionary's keys, so a dictionary naming text, a URL,
/// a page, an image and a file is satisfied only by a single share carrying all
/// five at once — which no app sends. The entry therefore appeared in no share
/// sheet, from no app, while every check that read the keys back passed: the
/// keys were all there and only their meaning was wrong.
///
/// It is a predicate now, and it states the OR. Anything carrying an attachment
/// matches, because this app can read text out of a message, a link, a page, an
/// image's caption and a file alike — and because a rule that tries to be
/// selective is a rule that leaves the entry out of the one share sheet somebody
/// needed.
enum ShareRule {
    /// The key the rule is declared under.
    static let plistKey = "NSExtensionActivationRule"

    /// The types the predicate names. `public.data` is what every other type
    /// conforms to, and `public.item` is the root of them all, so between them
    /// they catch a type nobody anticipated.
    static let types = ["public.text", "public.url", "public.image", "public.data", "public.item"]

    /// The exact string the shipped plist must carry. A test compares the two,
    /// so the file and the code cannot drift apart in silence.
    ///
    /// The last clause is the one no attachment covers: a share that carries its
    /// words in the item's own content text, with nothing attached — how a
    /// forwarded WhatsApp message sometimes arrives. The extension reads that
    /// text, so the rule has to list the entry for it.
    static let predicate = "SUBQUERY(extensionItems, $item, SUBQUERY($item.attachments, $attachment, "
        + "ANY $attachment.registeredTypeIdentifiers UTI-CONFORMS-TO \"public.text\" "
        + "OR ANY $attachment.registeredTypeIdentifiers UTI-CONFORMS-TO \"public.url\" "
        + "OR ANY $attachment.registeredTypeIdentifiers UTI-CONFORMS-TO \"public.image\" "
        + "OR ANY $attachment.registeredTypeIdentifiers UTI-CONFORMS-TO \"public.data\" "
        + "OR ANY $attachment.registeredTypeIdentifiers UTI-CONFORMS-TO \"public.item\")"
        + ".@count > 0 OR $item.attributedContentText.string != nil).@count > 0"

    /// A share of anything at all is accepted. Nothing is turned away: turning a
    /// share away is the failure, not the safe default.
    static func accepts(_ items: [ShareItem]) -> Bool {
        !items.isEmpty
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
                // One UTF-8 byte, three characters of link. This case was
                // missing, and everything it should have covered fell into the
                // four-byte branch below: a space, a comma, a full stop, an
                // apostrophe and a newline were each counted as TWELVE
                // characters of link instead of three. Ordinary prose was
                // therefore estimated at roughly twice its real length, hit the
                // ceiling at about a third of the message it should have carried,
                // and a perfectly shareable email was refused and copied instead
                // of opened. Letters and digits were the only characters the
                // estimate had ever been right about — and they were the only
                // ones the tests used.
                case 0..<0x80: total += 3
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

/// What the share screens say, in the person's own language.
///
/// The app is written in three languages and these two screens were the last
/// English left in it. The words live here because this file is already
/// compiled into every bundle that hands a share over, so there is no resource
/// folder to add to three targets and nothing to keep in step with the project
/// file. The English string is the key, so a line added in one language and not
/// another still says something true.
enum ShareText {
    /// The person's own language, narrowed to the three the app speaks.
    static let language: String = {
        let tag = Locale.preferredLanguages.first ?? "en"
        let base = tag.split(separator: "-").first.map(String.init)?.lowercased() ?? "en"
        return tables[base] == nil ? "en" : base
    }()

    private static let tables: [String: [String: String]] = [
        "it": [
            "Read this with Lies Buster": "Leggi questo con Lies Buster",
            "Reading the shared text…": "Sto leggendo il testo condiviso…",
            "Open in Lies Buster": "Apri in Lies Buster",
            "Cancel": "Annulla",
            "This item has no text to read.": "Questo elemento non ha testo da leggere.",
            "Lies Buster reads messages, not pictures or files.": "Lies Buster legge messaggi, non immagini o file.",
            "Opening Lies Buster…": "Apro Lies Buster…",
            "Opening…": "Apro…",
            "Lies Buster did not come forward.": "Lies Buster non si è aperto.",
            "Lies Buster could not be opened.": "Non sono riuscito ad aprire Lies Buster.",
            " Tap Try again.": " Tocca Riprova.",
            "Try again": "Riprova",
            "This message is too long to open in one tap.": "Questo messaggio è troppo lungo per aprirlo con un tocco.",
            "Copy message": "Copia messaggio",
            "Copied. Tap Paste in Lies Buster.": "Copiato. Tocca Incolla in Lies Buster.",
            "Long message copied. Tap Paste in Lies Buster.": "Messaggio lungo copiato. Tocca Incolla in Lies Buster.",
            "Reading the message…": "Sto leggendo il messaggio…",
            "Reads as deceptive": "Sembra menzognero",
            "Some strain": "Qualche incrinatura",
            "Reads as straightforward": "Sembra schietto",
            "Send the receipt": "Invia la ricevuta",
        ],
        "es": [
            "Read this with Lies Buster": "Lee esto con Lies Buster",
            "Reading the shared text…": "Leyendo el texto compartido…",
            "Open in Lies Buster": "Abrir en Lies Buster",
            "Cancel": "Cancelar",
            "This item has no text to read.": "Este elemento no tiene texto que leer.",
            "Lies Buster reads messages, not pictures or files.": "Lies Buster lee mensajes, no imágenes ni archivos.",
            "Opening Lies Buster…": "Abriendo Lies Buster…",
            "Opening…": "Abriendo…",
            "Lies Buster did not come forward.": "Lies Buster no se abrió.",
            "Lies Buster could not be opened.": "No se pudo abrir Lies Buster.",
            " Tap Try again.": " Toca Reintentar.",
            "Try again": "Reintentar",
            "This message is too long to open in one tap.": "Este mensaje es demasiado largo para abrirlo con un toque.",
            "Copy message": "Copiar mensaje",
            "Copied. Tap Paste in Lies Buster.": "Copiado. Toca Pegar en Lies Buster.",
            "Long message copied. Tap Paste in Lies Buster.": "Mensaje largo copiado. Toca Pegar en Lies Buster.",
            "Reading the message…": "Leyendo el mensaje…",
            "Reads as deceptive": "Parece engañoso",
            "Some strain": "Algo de tensión",
            "Reads as straightforward": "Parece sincero",
            "Send the receipt": "Enviar el recibo",
        ],
    ]

    static func t(_ english: String) -> String {
        tables[language]?[english] ?? english
    }
}

// ── The reading, shown in the sheet ──────────────────────────────────────────
//
// Everything below this line exists for one idea: the answer arrives where the
// message is. Share a message to Lies Buster and the sheet itself shows the
// score, the checks it tripped, and the message with those phrases lit in gold.
// No app launch, no second tap, no leaving the conversation.
//
// It is the teaser endpoint that answers, and only the teaser: the same
// deterministic engine the app runs, with nothing written, no model called and
// nothing returned but the shape of the reading. The full reading, the history,
// the expert opinion and the allowance all still live in the app, behind the
// button on this sheet.
//
// None of this imports UIKit, so a Linux toolchain compiles and runs it — which
// is what tests/ShareHandoffTests.swift does on every push, and what makes "the
// sheet reads the message" a test rather than a hope.

/// One phrase the reading named, and where it sits in the message.
///
/// `at` and `len` are UTF-16 offsets, because that is what the endpoint counts
/// in: a message of emoji must not shift the highlight onto the wrong words.
struct ShareMark: Equatable {
    let at: Int
    let len: Int
    let label: String
}

/// The reading the sheet shows.
struct ShareVerdict: Equatable {
    let deceit: Int
    let band: String
    let triggered: Int
    let total: Int
    let checks: [String]
    let summary: String
    let marks: [ShareMark]

    /// The answer the teaser sends, or nil for anything else — an error, a rate
    /// limit, a page that is not JSON. Nil is not a failure to report: it is the
    /// sheet falling back to handing the message to the app, which is what it
    /// did before there was a reading at all.
    static func from(json: Any) -> ShareVerdict? {
        guard let root = json as? [String: Any],
              let teaser = root["teaser"] as? [String: Any] else { return nil }
        let checks = (teaser["checks"] as? [Any])?.compactMap { $0 as? String } ?? []
        let rawMarks = teaser["marks"] as? [Any] ?? []
        let marks: [ShareMark] = rawMarks.compactMap { entry in
            guard let mark = entry as? [String: Any] else { return nil }
            return ShareMark(
                at: number(mark["at"]),
                len: number(mark["len"]),
                label: (mark["label"] as? String) ?? ""
            )
        }
        return ShareVerdict(
            deceit: number(teaser["deceit"]),
            band: (teaser["band"] as? String) ?? "low",
            triggered: number(teaser["triggered"]),
            total: number(teaser["total"]),
            checks: checks,
            summary: (teaser["summary"] as? String) ?? "",
            marks: marks
        )
    }

    /// JSON numbers arrive as NSNumber; nothing here may be assumed to be an Int
    /// already, because a decimal score is exactly what the engine returns.
    private static func number(_ value: Any?) -> Int {
        if let value = value as? NSNumber { return value.intValue }
        if let value = value as? Double { return Int(value) }
        if let value = value as? Int { return value }
        return 0
    }

    /// The band in words, in the person's language. Never the key.
    var bandLabel: String {
        switch band {
        case "high": return ShareText.t("Reads as deceptive")
        case "moderate": return ShareText.t("Some strain")
        default: return ShareText.t("Reads as straightforward")
        }
    }

    /// The message cut into plain and lit runs, in order.
    ///
    /// This is the whole point of the reading being shown here: the answer is
    /// read on the message, not beside it. Every mark is clamped to the text and
    /// an overlapping one is dropped, because a range outside a string crashes
    /// the renderer instead of skipping a highlight — and a mark past the end is
    /// what a message cut to the ceiling produces every time.
    func segments(in text: String) -> [(text: String, lit: Bool)] {
        let units = Array(text.utf16)
        var cuts: [(Int, Int)] = []
        for mark in marks {
            // Clamped by hand rather than with max/min, so this file needs
            // nothing but Foundation to compile on a bare Linux toolchain.
            var start = mark.at
            var end = mark.at + mark.len
            if start < 0 { start = 0 }
            if start > units.count { start = units.count }
            if end < start { end = start }
            if end > units.count { end = units.count }
            if end <= start { continue }
            if cuts.contains(where: { start < $0.1 && $0.0 < end }) { continue }
            cuts.append((start, end))
        }
        cuts.sort { $0.0 < $1.0 }
        var out: [(text: String, lit: Bool)] = []
        var cursor = 0
        for cut in cuts {
            let start = cut.0
            let end = cut.1
            if start > cursor {
                out.append((String(decoding: units[cursor..<start], as: UTF16.self), false))
            }
            out.append((String(decoding: units[start..<end], as: UTF16.self), true))
            cursor = end
        }
        if cursor < units.count {
            out.append((String(decoding: units[cursor...], as: UTF16.self), false))
        }
        return out
    }
}

/// The request the sheet makes, and the ceiling on what it sends.
enum ShareReading {
    /// The published app's own teaser. A share extension cannot reach the app's
    /// SDK, so the address is stated here — the published host, not a preview,
    /// because the phone in someone's hand is not the builder.
    static let endpoint = "https://realistic-verify-truth-pulse.base44.app/functions/share-teaser"

    /// What one share may send. The endpoint slices to the same number, and the
    /// sheet highlights inside the same slice, so an offset can never point at
    /// words the sheet is not showing.
    static let maxChars = 3000

    static func language() -> String { ShareText.language }

    /// The message as the endpoint will read it: cut in UTF-16 units, the unit
    /// its own slice uses, so the offsets it returns land on the right words.
    static func payloadText(_ text: String) -> String {
        String(decoding: Array(text.utf16).prefix(maxChars), as: UTF16.self)
    }

    static func body(_ text: String) -> Data? {
        let payload: [String: Any] = ["text": payloadText(text), "lang": language()]
        return try? JSONSerialization.data(withJSONObject: payload)
    }

    static func request(_ text: String) -> URLRequest? {
        guard let url = URL(string: endpoint), let body = body(text) else { return nil }
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = body
        // Long enough for a slow connection, short enough that the sheet is never
        // a spinner: past it the share is handed to the app as it always was.
        request.timeoutInterval = 8
        return request
    }
}