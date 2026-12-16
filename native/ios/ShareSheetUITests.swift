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
final class ShareSheetUITests: XCTestCase {

    // The app's bundle id, handed in by run-share-sheet-test.sh from the built
    // project, so the id is never written down twice in the sources.
    private var appBundleID: String {
        ProcessInfo.processInfo.environment["LIESBUSTER_APP_ID"] ?? "com.liesbuster.app"
    }

    private let displayName = "Lies Buster"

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
        for label in ["Start Browsing", "Continue", "Not Now", "Done", "Close"] {
            let button = safari.buttons[label]
            if button.waitForExistence(timeout: 3) { button.tap() }
        }

        // Waiting on the share button is waiting on the page: Safari shows it
        // once it has something to share.
        let share = safari.buttons["ShareButton"]

        // The page is normally already open: run-share-sheet-test.sh asks the
        // simulator to open it before this test starts, so the address bar is
        // never typed into. Typing is only the fallback — on a fresh simulator
        // that field behaves differently between iOS versions, and an address
        // that never got typed looks exactly like an app whose entry is missing.
        if !share.waitForExistence(timeout: 25) {
            let addressBar = safari.textFields["Address"]
            if addressBar.waitForExistence(timeout: 15) {
                addressBar.tap()
                safari.typeText("example.com")
                let go = safari.buttons["Go"]
                if go.waitForExistence(timeout: 3) { go.tap() } else { safari.typeText("\n") }
            }
        }

        XCTAssertTrue(share.waitForExistence(timeout: 60), "Safari never offered the share button, so no page was loaded to share")
        share.tap()

        let sheet = safari.otherElements["ActivityListView"]
        XCTAssertTrue(sheet.waitForExistence(timeout: 25), "The share sheet never appeared")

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