#!/bin/bash
# The share sheet, asked of iOS itself.
#
# Every other check in this folder answers a question about bytes. This one puts
# the app and a tiny share host on a simulator, opens the system share sheet, looks
# in it for "Lies Buster", taps it, requires the app to come to the front, and
# requires the shared message to be in the app's box.
#
# The sheet is opened by ShareHarness, not by Safari. On iOS 26 Safari's toolbar
# exposes no share control to automation at all — only the page menu and reload are
# reachable, everything else disabled and a fraction of a pixel wide — so a test
# going through Safari never reaches the sheet, and the failure it printed read
# exactly like an app missing from every share sheet. The harness presents the same
# UIActivityViewController UIKit presents everywhere, so the sheet is real, and it
# is reachable on any runtime.
#
#     bash run-share-sheet-test.sh
#
# archive-and-upload.sh calls it before uploading, so a build whose entry is
# missing from the sheet never reaches TestFlight.
#
# Three outcomes, kept apart on purpose:
#   0  iOS listed the app, tapping it opened it, and the message arrived
#   1  the app: the entry was missing, the tap opened nothing, or the message was lost
#   2  the machine: the harness itself could not run, so the question was never asked
#
# Skipped, not failed, when the tools it needs are absent: a Mac without Xcode
# cannot answer this, and a check that cannot run must not read as a pass.
#
# CI is the opposite case. There the runner always has Xcode, so a skip would mean
# the answer was never obtained — and a build would go out carrying the same
# unproven extension as every build before it. SHARE_SHEET_REQUIRED=1 turns every
# skip into a failure, so CI cannot pass this stage without the answer.
set -uo pipefail
cd "$(dirname "$0")" || exit 1

cannot_run() {
  if [ "${SHARE_SHEET_REQUIRED:-0}" = "1" ]; then
    echo "  FAIL this stage could not run, and on CI that is not a pass: $1"
    exit 1
  fi
  echo "  skipped: $1"
  exit 0
}

command -v xcodebuild >/dev/null 2>&1 || cannot_run "xcodebuild is not installed on this Mac."
command -v xcodegen >/dev/null 2>&1 || cannot_run "xcodegen is not installed, so the project cannot be generated."

SIM="$(xcrun simctl list devices available 2>/dev/null | grep -m1 'iPhone' | sed -n 's/.*(\([0-9A-F-]\{36\}\)).*/\1/p')"
if [ -z "$SIM" ]; then
  cannot_run "no simulator runtime is installed on this Mac, so iOS could not be asked."
fi

xcodegen generate >/dev/null 2>&1 || { echo "  the Xcode project could not be generated."; exit 1; }

# The ids of the bundles that were just generated, so the test launches what was
# built and not a copy of an id kept in the sources.
bundle_id() {
  xcodebuild -project LiesBuster.xcodeproj -target "$1" -sdk iphonesimulator -showBuildSettings 2>/dev/null \
    | awk -F' = ' '/^ *PRODUCT_BUNDLE_IDENTIFIER/ {print $2; exit}'
}
APP_ID="$(bundle_id LiesBuster)"; [ -n "$APP_ID" ] || APP_ID="com.liesbuster.app"
HARNESS_ID="$(bundle_id ShareHarness)"; [ -n "$HARNESS_ID" ] || HARNESS_ID="com.liesbuster.shareharness"

# The words the sheet carries, and the words the app must end up holding. Plain
# ASCII, so the character count this script checks in the app's log is the same
# number Swift reports.
SHARE_TEXT="Lies Buster harness: I will be there at eight, I promise."

xcrun simctl boot "$SIM" >/dev/null 2>&1 || true
xcrun simctl bootstatus "$SIM" -b >/dev/null 2>&1 || true

echo "  building the app, the share host and the test"
BUILD_LOG="$(mktemp)"
BUILD_EXIT=0
xcodebuild build-for-testing \
  -project LiesBuster.xcodeproj \
  -scheme ShareSheetUI \
  -destination "platform=iOS Simulator,id=$SIM" \
  -derivedDataPath build/sim \
  > "$BUILD_LOG" 2>&1 || BUILD_EXIT=$?
if [ "$BUILD_EXIT" != "0" ]; then
  echo "  FAIL the app, the share host or the test did not build:"
  grep -E "error:|BUILD FAILED" "$BUILD_LOG" | head -20
  tail -20 "$BUILD_LOG"
  echo "  full log kept at: $BUILD_LOG"
  exit 1
fi

# The app is installed first, and on its own: the extension exists on the
# simulator only once the app carrying it is installed, and a sheet asked before
# that lists nothing.
PRODUCTS="build/sim/Build/Products/Debug-iphonesimulator"
xcrun simctl install "$SIM" "$PRODUCTS/LiesBuster.app" \
  || { echo "  FAIL the app could not be installed on the simulator."; exit 1; }
xcrun simctl install "$SIM" "$PRODUCTS/ShareHarness.app" \
  || { echo "  FAIL the share host could not be installed on the simulator."; exit 1; }

echo "  asking iOS whether the share sheet lists the app (simulator $SIM)"
LOG="$(mktemp)"
# TEST_RUNNER_… in the environment is how a variable reaches the test process:
# xcodebuild strips the prefix and hands it to the runner.
TEST_EXIT=0
TEST_RUNNER_LIESBUSTER_APP_ID="$APP_ID" \
TEST_RUNNER_HARNESS_APP_ID="$HARNESS_ID" \
TEST_RUNNER_SHARE_TEXT="$SHARE_TEXT" \
xcodebuild test-without-building \
  -project LiesBuster.xcodeproj \
  -scheme ShareSheetUI \
  -destination "platform=iOS Simulator,id=$SIM" \
  -derivedDataPath build/sim \
  -only-testing:LiesBusterUITests/ShareSheetUITests \
  > "$LOG" 2>&1 || TEST_EXIT=$?

# What iOS itself says about the extension, asked without going through any UI.
# An extension iOS refused to register never appears in the system's own list of
# share extensions, and that refusal is the silent failure this script exists to
# catch.
echo "  asking iOS which share extensions it registered"
REG_SHARE="$(xcrun simctl spawn "$SIM" pluginkit -m -p com.apple.share-services 2>&1 || true)"
REG="$(xcrun simctl spawn "$SIM" pluginkit -m -A -D 2>&1 || true)"
REGISTERED=0
if printf '%s' "$REG" | grep -q "ShareExtension"; then REGISTERED=1; fi
if [ -n "$REG_SHARE" ]; then
  printf '%s\n' "$REG_SHARE" | head -12
else
  echo "  (pluginkit answered nothing on this runtime)"
fi
if [ "$REGISTERED" = "1" ]; then
  echo "  ok   iOS registered the share extension with the system"
fi

if [ "$TEST_EXIT" = "0" ]; then
  # The second, independent answer to "did the message arrive": the app's own log,
  # which records how many characters it captured. The sheet opened and the tap
  # worked — this says the message came with them.
  CAPTURED="$(xcrun simctl spawn "$SIM" log show --last 10m --style compact 2>/dev/null \
    | grep -c "share captured, ${#SHARE_TEXT} characters" || true)"
  if [ "${CAPTURED:-0}" -gt 0 ]; then
    echo "  ok   iOS listed the app in the share sheet, tapping it opened the app, and the message arrived"
    rm -f "$LOG" "$BUILD_LOG"
    exit 0
  fi
  echo "  FAIL the sheet listed the app and tapping it opened the app, but the app never logged the message:"
  xcrun simctl spawn "$SIM" log show --last 10m --style compact 2>/dev/null | grep "LiesBuster" | tail -10
  echo "  --- the end of the test log ---"
  tail -30 "$LOG"
  echo "  full log kept at: $LOG"
  exit 1
fi

# The harness could not get to the question at all. That is a fact about the
# machine, not about the extension — so it is reported as an answer that could not
# be obtained, never as a broken app.
if grep -q "HARNESS:" "$LOG"; then
  # Unless iOS has also refused to register the extension, which is a real defect
  # and is said plainly instead of being excused as flakiness.
  if [ -n "$REG" ] && [ "$REGISTERED" = "0" ]; then
    echo "  FAIL iOS did not register the share extension: it is not in the system's list of share extensions, so no sheet will ever show it."
    exit 1
  fi
  echo "  could not obtain the answer — the harness failed, not the app:"
  grep -E "HARNESS:" "$LOG" | head -3
  echo "  --- the end of the log ---"
  tail -20 "$LOG"
  rm -f "$LOG"
  exit 2
fi

echo "  FAIL the share sheet does not list the app, tapping it does not open it, or the message is not in it:"
# The test's own words first. Then the end of the log, because when XCTest says
# nothing more than "Testing failed" the reason sits a few lines further up — and
# on CI the temporary file is destroyed with the machine, so a reason kept only
# there is lost exactly when it is needed.
grep -E "XCTAssert|Assertion|error:|Failed to|failed -|does not list|did not bring|not in it" "$LOG" | head -25
echo "  --- the end of the log ---"
tail -40 "$LOG"
echo "  full log kept at: $LOG"
exit 1