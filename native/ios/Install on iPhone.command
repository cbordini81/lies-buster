#!/bin/bash
#
# Double-click this file with the iPhone plugged in by cable.
#
# It creates the Xcode project, builds the app, checks that the share extension
# is really inside that build, installs it straight onto the phone and opens it
# once. Nothing is uploaded and nothing waits for review, so the "Lies Buster"
# entry appears in the share sheet within minutes of running this.
#
# Nothing to type except the Team ID, which is asked once:
#   developer.apple.com → Account → Membership → Team ID (10 characters)

set -uo pipefail
cd "$(dirname "$0")" || exit 1

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
pause() { printf '\nPress return to close this window.\n'; read -r _; }
die() { printf '\n\033[31m%s\033[0m\n' "$*" >&2; pause; exit 1; }

command -v xcodebuild >/dev/null 2>&1 \
  || die "Xcode is not installed. Get it from the App Store, open it once, then double-click this file again."
xcodebuild -version >/dev/null 2>&1 \
  || die "Xcode still needs opening once to finish installing. Open it, close it, then double-click this file again."

if ! command -v xcodegen >/dev/null 2>&1; then
  command -v brew >/dev/null 2>&1 \
    || die "Homebrew is missing. Install it from https://brew.sh, then double-click this file again."
  say "Installing xcodegen (one time only)"
  brew install xcodegen || die "xcodegen could not be installed."
fi

TEAM_ID="${TEAM_ID:-}"
if [ -z "$TEAM_ID" ]; then
  printf 'Your Apple Developer Team ID (10 characters): '
  read -r TEAM_ID
fi
[ -n "$TEAM_ID" ] || die "The Team ID is needed to sign the app."

say "Creating the Xcode project"
xcodegen generate || die "The project could not be created."

say "Building for your iPhone — this takes a few minutes"
xcodebuild -project LiesBuster.xcodeproj -scheme LiesBuster -configuration Debug \
  -destination 'generic/platform=iOS' -derivedDataPath build/device \
  -allowProvisioningUpdates DEVELOPMENT_TEAM="$TEAM_ID" build \
  || die "The build failed. The reason is in the text above this line."

APP="$(find build/device/Build/Products/Debug-iphoneos -maxdepth 1 -name '*.app' | head -n 1)"
[ -n "$APP" ] || die "The build produced no app."

# The whole point of this script: never install a build without the entry.
[ -d "$APP/PlugIns/ShareExtension.appex" ] \
  || die "This build has no share extension inside it, so nothing would appear in the share sheet. Send Base the text above."
say "The share extension is inside this build."

# The one failure that looks like a broken app: a build whose App Group was
# never enabled signs fine and installs fine, then hands over nothing. Both
# halves are checked here, before the install, so it can never be silent.
say "Checking the App Group both halves share"
for TARGET in "$APP" "$APP/PlugIns/ShareExtension.appex"; do
  codesign -d --entitlements :- "$TARGET" 2>/dev/null | grep -q 'group.com.liesbuster.app' \
    || die "The App Group is missing from $(basename "$TARGET"). Open developer.apple.com, Identifiers, open BOTH App IDs (the app and its ShareExtension), tick App Groups and choose group.com.liesbuster.app, then double-click this file again."
done
say "Both halves share the App Group."

BUNDLE_ID="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist")"

if ! xcrun devicectl help >/dev/null 2>&1; then
  say "This Xcode is too old to install from a script"
  printf 'Open the project once and press Run with your iPhone chosen:\n  open LiesBuster.xcodeproj\n'
  pause
  exit 0
fi

say "Looking for your iPhone"
DEVICES_JSON="$(mktemp)"
xcrun devicectl list devices --json-output "$DEVICES_JSON" >/dev/null 2>&1 || true
UDID="$(python3 - "$DEVICES_JSON" <<'PY'
import json, sys
try:
    data = json.load(open(sys.argv[1]))
except Exception:
    sys.exit(0)
found = []
for device in data.get("result", {}).get("devices", []):
    props = device.get("hardwareProperties", {})
    conn = device.get("connectionProperties", {})
    if conn.get("pairingState") not in (None, "paired"):
        continue
    if props.get("platform") not in (None, "iOS"):
        continue
    udid = props.get("udid") or device.get("identifier")
    if udid:
        found.append(udid)
if len(found) == 1:
    print(found[0])
PY
)"
rm -f "$DEVICES_JSON"

if [ -n "$UDID" ]; then
  say "Found one iPhone — installing on it"
else
  say "Phones connected to this Mac"
  xcrun devicectl list devices
  printf '\nCopy the identifier of your iPhone from the list above and paste it here: '
  read -r UDID
fi
[ -n "$UDID" ] || die "No phone chosen."

say "Installing on your iPhone"
xcrun devicectl device install app --device "$UDID" "$APP" \
  || die "The install failed. Check the iPhone is unlocked, plugged in, and that this Mac was trusted on it."

say "Opening it once"
xcrun devicectl device process launch --device "$UDID" "$BUNDLE_ID" >/dev/null 2>&1 || true

say "Done — now restart the iPhone"
cat <<'TXT'
iOS caches the share sheet, so a brand new entry often only shows up after the
phone restarts. Restart it once (hold the side button, slide to power off).

After that:
  Messages / WhatsApp / Mail  →  long-press the message  →  Share  →  Lies Buster
  Safari / Chrome             →  Share  →  Lies Buster
  Android                     →  share sheet, and the text-selection menu

The message lands in the box on the analyser. It is never analysed on its own:
the person reads it and taps Analyze, so the free allowance and a membership are
decided in exactly one place.
TXT
pause