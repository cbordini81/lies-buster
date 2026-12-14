#!/usr/bin/env bash
#
# Builds Lies Buster for the iPhone Simulator, proves the share extension is
# inside the app, installs it and launches it. No Xcode window, no destination
# menu, nothing to click.
#
#     bash native/ios/run-in-simulator.sh
#
# Then, in the Simulator: open Safari, load any page, tap Share, and look for
# "Lies Buster" in the row of app icons under the page preview.
#
# Needs xcodegen once:  brew install xcodegen

set -euo pipefail
cd "$(dirname "$0")"

# Filled in below from the app that was just built, never typed here: a bundle id
# written into a script goes stale the moment the app's changes.

# ---- 1. The project itself -------------------------------------------------
echo "==> Preparing the Xcode project"
if command -v xcodegen >/dev/null 2>&1; then
  xcodegen generate
else
  echo "    xcodegen not installed, using the project already in this folder"
  if [ ! -d LiesBuster.xcodeproj ]; then
    echo "No LiesBuster.xcodeproj here. Install xcodegen:  brew install xcodegen"
    exit 1
  fi
fi

# ---- 2. A simulator to run on ----------------------------------------------
if [ -n "${SIM_DEVICE:-}" ]; then
  LINE=$(xcrun simctl list devices available | grep -E "^ *${SIM_DEVICE} \(" | head -1 || true)
else
  LINE=$(xcrun simctl list devices available | grep -E "^ *iPhone" | head -1 || true)
fi

if [ -z "$LINE" ]; then
  echo "No matching iPhone simulator found. Available devices:"
  xcrun simctl list devices available | grep -E "^ *iPhone" || true
  echo "Then run again with:  SIM_DEVICE=\"iPhone 16\" bash native/ios/run-in-simulator.sh"
  exit 1
fi

UDID=$(echo "$LINE" | sed -E 's/.*\(([0-9A-Fa-f-]{36})\).*/\1/')
DEVICE_NAME=$(echo "$LINE" | sed -E 's/^ *//; s/ \([0-9A-Fa-f-]{36}\).*//')

echo "==> Using $DEVICE_NAME ($UDID)"
xcrun simctl boot "$UDID" 2>/dev/null || true
open -a Simulator

# ---- 3. Build --------------------------------------------------------------
# The destination is the simulator by id, so the "build only device" error that
# comes from Xcode's destination menu cannot happen here.
echo "==> Building (this takes a minute)"
xcodebuild \
  -project LiesBuster.xcodeproj \
  -scheme LiesBuster \
  -configuration Debug \
  -destination "id=$UDID" \
  -derivedDataPath "$(pwd)/build" \
  CURRENT_PROJECT_VERSION="$(date +%Y%m%d%H%M%S)" \
  build

APP="$(pwd)/build/Build/Products/Debug-iphonesimulator/LiesBuster.app"

# The id iOS launches by, taken from the built bundle itself.
BUNDLE_ID="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist" 2>/dev/null || true)"
[ -n "$BUNDLE_ID" ] || { echo "FAILED: the built app declares no bundle id."; exit 1; }

# ---- 4. The thing that has been going wrong --------------------------------
echo "==> Making sure the share extension is inside the app"
# Xcode's own copy phase has been producing apps with no PlugIns folder at all,
# so the copy is done here too: whatever Xcode did, the bundle that gets
# installed has the extension inside it.
if [ ! -d "$APP/PlugIns/ShareExtension.appex" ]; then
  APPEX=$(find "$(pwd)/build/Build/Products/Debug-iphonesimulator" -maxdepth 1 -name "ShareExtension.appex" -type d | head -1)
  if [ -z "$APPEX" ]; then
    echo "FAILED: ShareExtension.appex was never built."
    exit 1
  fi
  mkdir -p "$APP/PlugIns"
  rm -rf "$APP/PlugIns/ShareExtension.appex"
  cp -R "$APPEX" "$APP/PlugIns/"
  echo "    copied in by this script (Xcode had left it out)"
fi
test -d "$APP/PlugIns/ShareExtension.appex" || {
  echo "FAILED: ShareExtension.appex is not inside LiesBuster.app/PlugIns."
  ls -la "$APP" || true
  exit 1
}
echo "    OK: $APP/PlugIns/ShareExtension.appex"

# ---- 5. Install and open ---------------------------------------------------
echo "==> Installing and launching"
xcrun simctl install "$UDID" "$APP"
xcrun simctl launch "$UDID" "$BUNDLE_ID" >/dev/null \
  || { echo "FAILED: iOS would not launch $BUNDLE_ID, so the app cannot be tried here."; exit 1; }

echo
echo "Done. Lies Buster is running in the simulator with its share extension inside."
echo "To test it: open Safari in the simulator, load any page, tap the Share"
echo "button, and look for 'Lies Buster' among the app icons."