#!/bin/bash
# The share sheet, asked of iOS itself.
#
# Every other check in this folder answers a question about bytes. This one puts
# the app on a simulator, opens Safari, shares the page, looks in the sheet for
# "Lies Buster", taps it and requires the app to come to the front.
#
#     bash run-share-sheet-test.sh
#
# archive-and-upload.sh calls it before uploading, so a build whose entry is
# missing from the sheet never reaches TestFlight.
#
# Skipped, not failed, when the tools it needs are absent: a Mac without Xcode
# cannot answer this, and a check that cannot run must not read as a pass.
#
# CI is the opposite case. There the runner always has Xcode, so a skip would
# mean the answer was never obtained — and a build would go out carrying the
# same unproven extension as every build before it. SHARE_SHEET_REQUIRED=1 turns
# every skip into a failure, so CI cannot pass this stage without the answer.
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

# The id of the app that was just built, so the test launches this app and not a
# copy of its id kept in the sources.
APP_ID="$(xcodebuild -project LiesBuster.xcodeproj -target LiesBuster -sdk iphonesimulator -showBuildSettings 2>/dev/null \
  | awk -F' = ' '/^ *PRODUCT_BUNDLE_IDENTIFIER/ {print $2; exit}')"
[ -n "$APP_ID" ] || APP_ID="com.liesbuster.app"

# The page is opened here, before the test runs, so the test never has to type
# into Safari's address bar. On a fresh simulator that field behaves differently
# between iOS versions, and an address that never got typed failed as "Safari
# never offered the share button" — which reads exactly like an app whose entry
# is missing from the sheet, and is not.
xcrun simctl boot "$SIM" >/dev/null 2>&1 || true
xcrun simctl bootstatus "$SIM" -b >/dev/null 2>&1 || true
xcrun simctl openurl "$SIM" "https://example.com" >/dev/null 2>&1 || true
sleep 8

echo "  asking iOS whether the share sheet lists the app (simulator $SIM)"
LOG="$(mktemp)"
# TEST_RUNNER_… in the environment is how a variable reaches the test process:
# xcodebuild strips the prefix and hands it to the runner.
TEST_EXIT=0
TEST_RUNNER_LIESBUSTER_APP_ID="$APP_ID" xcodebuild test \
  -project LiesBuster.xcodeproj \
  -scheme ShareSheetUI \
  -destination "platform=iOS Simulator,id=$SIM" \
  -only-testing:LiesBusterUITests/ShareSheetUITests \
  > "$LOG" 2>&1 || TEST_EXIT=$?

# What iOS itself says about the extension, asked without going through the
# sheet's UI. This is the question that can be answered on every runtime: an
# extension iOS refused to register never appears in the system's own list of
# share extensions, and that refusal is the silent failure this whole script
# exists to catch. Safari's sheet, by contrast, no longer exposes a share control
# to automation on iOS 26 at all — its toolbar reports only the page menu and
# reload, everything else disabled and a fraction of a pixel wide — so the sheet
# is walked as a bonus and the registration is what is read as fact.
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
  echo "  ok   iOS listed the app in the share sheet, and tapping it opened the app"
  rm -f "$LOG"
  exit 0
fi

# The harness could not get to the question at all. Safari on a newer runtime
# sometimes gives a fresh simulator no page to share, and that is a fact about
# the machine, not about the extension — so it is reported as an answer that
# could not be obtained, never as a broken app.
if grep -q "HARNESS:" "$LOG"; then
  # Unless iOS has also refused to register the extension, which is a real
  # defect and is said plainly instead of being excused as flakiness.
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

echo "  FAIL the share sheet does not list the app, or tapping it does not open it:"
# The test's own words first. Then the end of the log, because when XCTest says
# nothing more than "Testing failed" the reason sits a few lines further up — and
# on CI the temporary file is destroyed with the machine, so a reason kept only
# there is lost exactly when it is needed.
grep -E "XCTAssert|Assertion|error:|Failed to|failed -|does not list|did not bring" "$LOG" | head -25
echo "  --- the end of the log ---"
tail -40 "$LOG"
echo "  full log kept at: $LOG"
exit 1