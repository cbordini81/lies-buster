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

        // A fresh simulator opens Safari on a welcome sheet; every tap after it
        // would land on the wrong thing, so it is got past first.
        let startBrowsing = safari.buttons["Start Browsing"]
        if startBrowsing.waitForExistence(timeout: 5) { startBrowsing.tap() }

        let addressBar = safari.textFields["Address"]
        XCTAssertTrue(addressBar.waitForExistence(timeout: 30), "Safari never offered an address bar")
        addressBar.tap()
        addressBar.typeText("example.com\n")

        // Waiting on the share button is waiting on the page: Safari shows it
        // once it has something to share.
        let share = safari.buttons["ShareButton"]
        XCTAssertTrue(share.waitForExistence(timeout: 40), "Safari never offered the share button, so the page never loaded")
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

        entry.tap()

        let app = XCUIApplication(bundleIdentifier: appBundleID)
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 30), displayName + " was listed in the share sheet, but tapping it did not bring the app to the front: the extension could not open it.")
    }
}