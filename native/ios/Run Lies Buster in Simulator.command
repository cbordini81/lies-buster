#!/bin/bash
#
# Double-click this file. That is the whole job.
#
# It creates the Xcode project, builds Lies Buster, starts the iPhone
# simulator and opens the app inside it. Nothing to type, nothing to install:
# if xcodegen is missing it fetches it by itself.

cd "$(dirname "$0")" || exit 1

LOG="$PWD/simulator-run.log"
exec > >(tee "$LOG") 2>&1

say() { osascript -e "display alert \"Lies Buster\" message \"$1\"" >/dev/null 2>&1; }
fail() { say "$1"; open -a TextEdit "$LOG"; exit 1; }

echo "== Lies Buster: build and open in the iPhone simulator =="

# 1. Xcode must be installed and opened at least once.
xcodebuild -version >/dev/null 2>&1 \
  || fail "Xcode is not installed, or has never been opened. Get it from the App Store, open it once, close it, then double-click this file again."

# 2. xcodegen, fetched if it is not already there.
XCODEGEN="$(command -v xcodegen || true)"
if [ -z "$XCODEGEN" ]; then
  echo "Getting the project tool..."
  URL=$(curl -sL https://api.github.com/repos/yonaskolb/XcodeGen/releases/latest \
        | grep -o 'https://[^"]*xcodegen\.zip' | head -1)
  [ -n "$URL" ] || fail "Could not reach the internet to get the project tool. Check the connection and double-click again."
  TMP=$(mktemp -d)
  curl -sL "$URL" -o "$TMP/xcodegen.zip" || fail "The project tool could not be downloaded. Try again."
  unzip -q "$TMP/xcodegen.zip" -d "$TMP" || fail "The project tool could not be unpacked. Try again."
  XCODEGEN=$(find "$TMP" -type f -name xcodegen -perm -u+x | head -1)
  [ -n "$XCODEGEN" ] || fail "The project tool did not arrive as expected. Send Base the text in this window."
  chmod +x "$XCODEGEN" 2>/dev/null
fi

# 3. The project itself.
echo "Creating the Xcode project..."
"$XCODEGEN" generate || fail "The Xcode project could not be created. Send Base the text in this window."

# 4. An iPhone to run it on.
UDID=$(xcrun simctl list devices available \
       | grep -E '^[[:space:]]+iPhone' \
       | head -1 \
       | sed -E 's/.*\(([0-9A-Fa-f-]{36})\).*/\1/')
[ -n "$UDID" ] || fail "No iPhone simulator is installed. In Xcode: Settings -> Components, download one iOS simulator, then double-click this file again."

# 5. Build it.
echo "Building Lies Buster (this takes a few minutes the first time)..."
xcodebuild -project LiesBuster.xcodeproj \
           -scheme LiesBuster \
           -configuration Debug \
           -destination "id=$UDID" \
           -derivedDataPath "$PWD/build" \
           CODE_SIGNING_ALLOWED=NO \
           build || fail "The build failed. Send Base the text in this window."

# 6. Start the phone and put the app on it.
echo "Starting the simulator..."
xcrun simctl boot "$UDID" 2>/dev/null || true
open -a Simulator
xcrun simctl bootstatus "$UDID" -b >/dev/null 2>&1

APP="$PWD/build/Build/Products/Debug-iphonesimulator/LiesBuster.app"
[ -d "$APP" ] || fail "The app was built but could not be found to install. Send Base the text in this window."

xcrun simctl install "$UDID" "$APP" || fail "The app could not be installed on the simulator. Send Base the text in this window."
xcrun simctl launch "$UDID" com.base6aafd5c24c489833c29eef62.app >/dev/null 2>&1 || true

echo "Done."
say "Lies Buster is running in the simulator. Open Safari there, tap Share, then Lies Buster."