#!/bin/bash
#
# Builds Lies Buster and opens it in the iPhone simulator.
#
# Run it from Terminal with:
#     cd native/ios && bash run.command
#
# It must be launched with `bash`, because a file written by the tools that
# build this project carries no run permission — double-clicking it would give
# "you do not have appropriate access privileges". Running it through bash
# sidesteps that entirely.

set -u
cd "$(dirname "$0")" || exit 1

LOG="$PWD/simulator-run.log"
exec > >(tee "$LOG") 2>&1

say() { osascript -e "display alert \"Lies Buster\" message \"$1\"" >/dev/null 2>&1; }
fail() { echo; echo "STOPPED: $1"; say "$1"; open -a TextEdit "$LOG"; exit 1; }

echo "== Lies Buster -> iPhone simulator =="

# 1. Xcode must be installed and opened at least once.
xcodebuild -version >/dev/null 2>&1 \
  || fail "Xcode is not installed, or has never been opened. Get it from the App Store, open it once, close it, then run this again."

# 2. xcodegen, fetched if it is not already there.
XCODEGEN="$(command -v xcodegen || true)"
if [ -z "$XCODEGEN" ]; then
  echo "Getting the project tool..."
  URL=$(curl -sL https://api.github.com/repos/yonaskolb/XcodeGen/releases/latest \
        | grep -o 'https://[^"]*xcodegen\.zip' | head -1)
  [ -n "$URL" ] || fail "Could not download the project tool. Check the internet connection and run this again."
  TMP=$(mktemp -d)
  curl -sL "$URL" -o "$TMP/xcodegen.zip" || fail "The project tool could not be downloaded."
  unzip -q "$TMP/xcodegen.zip" -d "$TMP" || fail "The project tool could not be unpacked."
  XCODEGEN=$(find "$TMP" -type f -name xcodegen | head -1)
  [ -n "$XCODEGEN" ] || fail "The project tool did not arrive as expected."
  # macOS blocks a program that arrived from the internet until that mark is
  # removed. Without this the tool silently refuses to start.
  xattr -dr com.apple.quarantine "$TMP" 2>/dev/null
  chmod +x "$XCODEGEN"
fi

# 3. The project itself.
echo "Creating the Xcode project..."
"$XCODEGEN" generate || fail "The Xcode project could not be created."

# 4. An iPhone to run it on.
UDID=$(xcrun simctl list devices available \
       | grep -E '^[[:space:]]+iPhone' \
       | head -1 \
       | sed -E 's/.*\(([0-9A-Fa-f-]{36})\).*/\1/')
[ -n "$UDID" ] || fail "No iPhone simulator is installed. In Xcode: Settings -> Components, download one iOS simulator, then run this again."

# 5. Build it. The simulator signs the app itself, which the share extension
#    needs in order to write into the group the app reads: turning signing off
#    produced an app the simulator would not install.
echo "Building Lies Buster (a few minutes the first time)..."
xcodebuild -project LiesBuster.xcodeproj \
           -scheme LiesBuster \
           -configuration Debug \
           -destination "id=$UDID" \
           -derivedDataPath "$PWD/build" \
           build || fail "The build failed."

# 6. Start the phone and put the app on it.
echo "Starting the simulator..."
xcrun simctl boot "$UDID" 2>/dev/null || true
open -a Simulator
xcrun simctl bootstatus "$UDID" -b >/dev/null 2>&1

APP="$PWD/build/Build/Products/Debug-iphonesimulator/LiesBuster.app"
[ -d "$APP" ] || fail "The app was built but could not be found to install."

# The whole point of the run: the share sheet entry lives inside the app as a
# bundle of its own. If it is not here, the app would install and open exactly
# as normal while never appearing in a share sheet, which is impossible to tell
# apart from a broken share sheet. Say so instead of launching a useless build.
[ -d "$APP/PlugIns/ShareExtension.appex" ] \
  || fail "The app was built without its share extension, so it would never appear in a share sheet. Run 'xcodegen generate' in native/ios and run this again."
echo "Share extension is inside the app."

xcrun simctl install "$UDID" "$APP" || fail "The app could not be installed on the simulator."
xcrun simctl launch "$UDID" com.base6aafd5c24c489833c29eef62.app >/dev/null 2>&1 || true

echo "Done."
say "Lies Buster is running in the simulator. Open Safari there, tap Share, then Lies Buster."