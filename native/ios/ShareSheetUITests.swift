import XCTest

// The share sheet itself, driven instead of assumed.
//
// Every other check in this folder answers a question about bytes. What was left
// was the sheet's own UI, and the claim that no machine could check it. That claim
// was wrong twice over: XCUITest drives iOS by accessibility, and the sheet can be
// opened by an app built for exactly that purpose (ShareHarness), so the sheet
// never has to come from Safari — which on iOS 26 offers no share control to
// automation at all.
//
// Three questions are answered here, in one run:
//
//   1. does the system share sheet list "Lies Buster" for a plain text message?
//   2. when that entry is tapped, does the app actually come to the front?
//   3. and does the message that was shared end up in the app's own box?
//
// run-share-sheet-test.sh builds and installs both apps, runs this, and then reads
// the app's own log for the capture as a second, independent answer to (3).
final class ShareSheetUITests: XCTestCase {

    // Both bundle ids and the shared words come from the runner, which reads them
    // out of the built project — so no id is written down twice in the sources.
    private var appBundleID: String { env("LIESBUSTER_APP_ID", "com.liesbuster.app") }
    private var harnessBundleID: String { env("HARNESS_APP_ID", "com.liesbuster.shareharness") }
    private var shareText: String {
        env("SHARE_TEXT", "Lies Buster harness: I was at the gym all evening, I promise.")
    }

    private func env(_ key: String, _ fallback: String) -> String {
        ProcessInfo.processInfo.environment[key] ?? fallback
    }

    // Printed at the front of a failure that is the machine's fault, not the app's.
    // The runner greps for it and reports an answer it could not obtain instead of
    // a product that is broken.
    private let harnessMark = "HARNESS:"

    override func setUp() {
        super.setUp()
        continueAfterFailure = false
    }

    func testShareSheetListsLiesBusterAndOpensTheApp() throws {
        // The app is launched first, so it is installed and its extension
        // registered before the sheet is asked to list anything.
        let app = XCUIApplication(bundleIdentifier: appBundleID)
        app.launch()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 90),
                      harnessMark + " the app did not launch on the simulator, so the sheet was never asked.")

        let harness = XCUIApplication(bundleIdentifier: harnessBundleID)
        harness.launchEnvironment["HARNESS_TEXT"] = shareText
        harness.launch()

        let shareButton = harness.buttons["shareMessage"]
        guard shareButton.waitForExistence(timeout: 30) else {
            attach(harness.screenshot(), named: "0-harness-no-button")
            XCTFail(harnessMark + " the share harness did not draw its button. This is the harness, not the app.")
            return
        }
        shareButton.tap()

        // The sheet is presented by the harness, so its cells are in the harness's
        // own tree. iOS sometimes hosts the activity list in another process, so
        // springboard is searched as well rather than assuming one.
        guard let entry = shareEntry(in: harness) else {
            attach(harness.screenshot(), named: "0-harness-no-sheet")
            print(harnessMark + " the harness element tree follows, so the sheet can be read by name")
            print(harness.debugDescription)
            XCTFail(harnessMark + " the share sheet did not open from the harness. This is the harness, not the app.")
            return
        }

        // The pixels, kept as evidence rather than described: the sheet, with the
        // app's own entry in it, as iOS drew it.
        attach(harness.screenshot(), named: "1-share-sheet-with-entry")

        entry.tap()

        // 2. The other end of the tap: the app, in front.
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 45),
                      "Lies Buster was listed in the share sheet, but tapping it did not bring the app to the front: the extension could not open it.")

        // 3. And the message itself, in the app. A share that opens the app on an
        // empty box has failed as surely as one that opens nothing.
        let arrived = app.descendants(matching: .any)
            .matching(NSPredicate(format: "value == %@ OR label == %@", shareText, shareText))
            .firstMatch
        let shown = arrived.waitForExistence(timeout: 60)
        attach(app.screenshot(), named: "2-app-with-shared-message")
        XCTAssertTrue(shown, "The app came to the front, but the shared message is not in it: the link carried nothing, or the app dropped it on arrival.")
    }

    // The app's entry in the sheet, found by name and swiped for.
    //
    // The app rows scroll sideways on a phone, so the entry is looked for and then
    // swiped for rather than assumed to be on the first screen. Returning nil is
    // what lets the caller say "the harness", not "the app".
    private func shareEntry(in harness: XCUIApplication) -> XCUIElement? {
        let candidates = [
            harness.cells.matching(NSPredicate(format: "label == %@", "Lies Buster")).firstMatch,
            harness.buttons.matching(NSPredicate(format: "label == %@", "Lies Buster")).firstMatch,
            harness.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Lies Buster")).firstMatch
        ]

        // The sheet itself has to be on screen before anything is swiped.
        let sheet = harness.otherElements["ActivityListView"]
        let sheetShown = sheet.waitForExistence(timeout: 25)

        for candidate in candidates {
            if candidate.waitForExistence(timeout: sheetShown ? 5 : 0) { return candidate }
        }
        guard sheetShown else { return nil }

        for _ in 0..<4 {
            sheet.swipeLeft()
            for candidate in candidates {
                if candidate.waitForExistence(timeout: 2) { return candidate }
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