import XCTest

// The share sheet itself, driven instead of assumed.
//
// Every other check in this folder answers a question about bytes: the rule, the
// link, the launch, the receipt. What was left was the sheet's own UI, and the
// claim that no machine could check it. That claim was wrong. XCUITest drives the
// sheet by accessibility, so iOS itself can be asked, on a real iOS runtime, the
// two questions no reading of the source can settle:
//
//   1. does a share sheet list "Lies Buster" for a page shared from Safari?
//   2. when that entry is tapped, does the app actually come to the front?
//
// run-share-sheet-test.sh runs this against a simulator, and
// archive-and-upload.sh calls that script before it uploads: a build whose entry
// is missing from the sheet stops there instead of shipping.
//
// One fault ran here and cost a whole build. Safari on a newer runtime did not
// answer to the one name this test knew for its share control, so the harness
// never got as far as opening the sheet — and the failure it printed ("Safari
// never offered the share button") read exactly like an app missing from the
// sheet, which is the one thing this test exists to tell apart. Two changes:
// the control is now hunted for by identifier, by label, and behind the page
// menu; and when the harness still cannot get to the question, it says so with
// HARNESS: at the front of its own words, so the runner can report an answer it
// could not get instead of a product that is broken.
final class ShareSheetUITests: XCTestCase {

    // The app's bundle id, handed in by run-share-sheet-test.sh from the built
    // project, so the id is never written down twice in the sources.
    private var appBundleID: String {
        ProcessInfo.processInfo.environment["LIESBUSTER_APP_ID"] ?? "com.liesbuster.app"
    }

    private let displayName = "Lies Buster"

    // Printed at the front of every failure that is the machine's fault, not the
    // app's. The runner greps for it and reports a different outcome.
    private let harnessMark = "HARNESS:"

    override func setUp() {
        super.setUp()
        continueAfterFailure = false
    }

    func testShareSheetListsLiesBusterAndOpensTheApp() throws {
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        safari.launch()

        // A fresh simulator opens Safari on one welcome screen or another, and
        // each iOS version names its button differently. Every tap after it would
        // land on the wrong thing, so whatever is offered is got past first.
        for label in ["Start Browsing", "Continue", "Not Now", "Done", "Close", "Allow", "Cancel"] {
            let button = safari.buttons[label]
            if button.waitForExistence(timeout: 3) { button.tap() }
        }

        // A page has to be loaded before Safari offers anything to share.
        // run-share-sheet-test.sh opens one before this test starts, so the
        // address bar is normally never touched; typing is only the fallback,
        // because on a fresh simulator that field behaves differently between
        // iOS versions.
        let page = safari.staticTexts["Example Domain"]
        if !page.waitForExistence(timeout: 30) {
            let addressBar = safari.textFields["Address"]
            if addressBar.waitForExistence(timeout: 10) {
                addressBar.tap()
                safari.typeText("example.com\n")
            }
            _ = page.waitForExistence(timeout: 30)
        }

        guard let share = shareControl(in: safari) else {
            attach(safari.screenshot(), named: "0-harness-safari")
            // The whole tree, in the log. A screenshot alone made this fault
            // unreadable once already: what Safari calls its controls is the one
            // fact needed to find them, and it cannot be guessed from a picture.
            print(harnessMark + " Safari's element tree follows, so the control can be found by name")
            print(safari.debugDescription)
            XCTFail(harnessMark + " Safari offered no share control on this runtime, so the sheet was never opened. This is the harness, not the app.")
            return
        }
        share.tap()

        let sheet = safari.otherElements["ActivityListView"]
        guard sheet.waitForExistence(timeout: 25) else {
            attach(safari.screenshot(), named: "0-harness-no-sheet")
            XCTFail(harnessMark + " tapping Safari's share control opened no sheet. This is the harness, not the app.")
            return
        }

        // The app entries sit in a row that scrolls on a narrow screen, so the
        // entry is looked for and swiped for rather than assumed to be on the
        // first screen.
        let entry = safari.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@", displayName))
            .firstMatch
        var swipes = 0
        while !entry.exists && swipes < 4 {
            sheet.swipeLeft()
            swipes += 1
            _ = entry.waitForExistence(timeout: 2)
        }
        XCTAssertTrue(entry.exists, "The share sheet for a page from Safari does not list " + displayName + ". iOS decides that from the activation rule in the shipped .appex, so the extension is either not embedded, not registered, or its rule does not match this payload.")

        // The pixels, kept as evidence rather than described: the sheet, with the
        // app's own entry in it, as iOS drew it.
        attach(safari.screenshot(), named: "1-share-sheet-with-entry")

        entry.tap()

        let app = XCUIApplication(bundleIdentifier: appBundleID)
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 30), displayName + " was listed in the share sheet, but tapping it did not bring the app to the front: the extension could not open it.")

        // And the other end: the app, in front, with the shared message in it.
        attach(app.screenshot(), named: "2-app-with-shared-message")
    }

    // Safari's share control, found the way the runtime actually names it.
    //
    // The identifier is stable on most versions and is tried first; when it is
    // not there, the label is looked for; and when neither answers, the page
    // menu is opened, because a newer Safari keeps sharing behind it. Returning
    // nil is what makes the caller say "the harness", not "the app".
    private func shareControl(in safari: XCUIApplication) -> XCUIElement? {
        let direct = safari.buttons["ShareButton"]
        if direct.waitForExistence(timeout: 20) { return direct }

        let byName = safari.buttons
            .matching(NSPredicate(format: "label ==[c] 'Share' OR label ==[c] 'Share…' OR identifier ==[c] 'share'"))
            .firstMatch
        if byName.waitForExistence(timeout: 10) { return byName }

        // Newer Safari keeps sharing behind the page menu, and inside that menu
        // behind its own "…". The frame this test saved when it failed shows the
        // menu open with Hide Distracting Items, Translate to English and Show
        // Reader, and the "…" that the share row lives under — so that is the
        // route taken here rather than a guess.
        let menu = safari.buttons
            .matching(NSPredicate(format: "identifier CONTAINS[c] 'menu' OR label ==[c] 'Page Menu'"))
            .firstMatch
        if menu.waitForExistence(timeout: 5) {
            menu.tap()
            let inside = safari.buttons
                .matching(NSPredicate(format: "label ==[c] 'Share' OR identifier ==[c] 'share'"))
                .firstMatch
            if inside.waitForExistence(timeout: 4) { return inside }

            let more = safari.buttons
                .matching(NSPredicate(format: "label ==[c] 'More' OR identifier ==[c] 'more' OR identifier CONTAINS[c] 'ellipsis'"))
                .firstMatch
            if more.waitForExistence(timeout: 4) {
                more.tap()
                let row = safari.buttons
                    .matching(NSPredicate(format: "label ==[c] 'Share' OR label ==[c] 'Share…' OR identifier ==[c] 'share'"))
                    .firstMatch
                if row.waitForExistence(timeout: 6) { return row }
            }
        }
        return nil
    }

    // A screenshot is an XCTAttachment. That is how a UI test keeps the pixels it
    // has just proved and hands them out of the run as an artifact, so the proof
    // can be looked at afterwards instead of being taken on trust.
    private func attach(_ shot: XCUIScreenshot, named name: String) {
        let attachment = XCTAttachment(screenshot: shot)
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}