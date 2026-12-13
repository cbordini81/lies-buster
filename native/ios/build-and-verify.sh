#!/bin/sh
# One command. Builds the app the way the App Store does, then opens the built
# bundle and checks the share extension inside it, field by field, against every
# rule iOS enforces before it will list an entry in a share sheet.
#
#     sh build-and-verify.sh
#
# It uploads nothing, needs no App Store Connect key, and asks for nothing. The
# last line is either PASS, with the archive to install, or FAIL, with the one
# thing that is wrong. There is nothing to read between those lines.
#
# Why this exists: a share extension that iOS refuses fails in complete silence.
# The build succeeds, the app installs, the app runs, and the share sheet simply
# does not list it — no error on the Mac, none on the phone, none on upload. That
# is unreadable by hand, so it is read by a machine instead, from the product
# rather than from the source.

set -u
cd "$(dirname "$0")" || exit 1

BUILD_DIR="build"
ARCHIVE="$BUILD_DIR/LiesBuster.xcarchive"
APP="$ARCHIVE/Products/Applications/LiesBuster.app"
APPEX="$APP/PlugIns/ShareExtension.appex"

step() { printf '\n\033[1m%s\033[0m\n' "$1"; }
fail() { printf '\n\033[31mFAILED — %s\033[0m\n\n' "$1"; exit 1; }

# ---------------------------------------------------------------- the tools
step "1 of 3  Checking the tools"
command -v xcodebuild >/dev/null 2>&1 || fail "Xcode is not installed, or its command line tools are not selected."

if ! command -v xcodegen >/dev/null 2>&1; then
  printf '  xcodegen is missing. Installing it with Homebrew…\n'
  command -v brew >/dev/null 2>&1 || fail "Homebrew is not installed, so xcodegen cannot be installed. Install it from brew.sh, then run this again."
  brew install xcodegen || fail "xcodegen could not be installed."
fi
printf '  xcodegen and xcodebuild are present\n'

# ---------------------------------------------------------------- the project
step "2 of 3  Building the project and archiving it"
# The project is described in project.yml; generating it here means the build
# can never run against a stale copy of the target definitions.
xcodegen generate --quiet || fail "The project could not be generated from project.yml."

rm -rf "$ARCHIVE"
xcodebuild \
  -project LiesBuster.xcodeproj \
  -scheme LiesBuster \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ARCHIVE" \
  -allowProvisioningUpdates \
  archive > "$BUILD_DIR-archive.log" 2>&1

if [ ! -d "$APP" ]; then
  printf '\n  The archive did not produce an app. The last lines of the build log:\n\n'
  tail -n 25 "$BUILD_DIR-archive.log"
  fail "the build did not complete. The full log is in native/ios/$BUILD_DIR-archive.log"
fi
printf '  archived %s\n' "$(basename "$APP")"

# ---------------------------------------------------------------- the extension
step "3 of 3  Checking the share extension inside the built app"
if [ ! -d "$APPEX" ]; then
  fail "the app was built without its share extension, so no share sheet could ever list it."
fi

sh ./verify-appex.sh "$APPEX" "$APP" || fail "the share extension inside the built app is not one iOS will load. The line marked FAIL above is the reason."

printf '\n\033[32mPASS — this build has a complete, correctly built share extension.\033[0m\n'
cat <<DONE

  The archive is at:
    native/ios/$ARCHIVE

  To install it on a phone: open it in Xcode (Window → Organizer → Archives),
  or drag LiesBuster.app onto the connected device. The entry "Lies Buster"
  will be in the share sheet of Messages, WhatsApp, Mail and Safari.

  If a phone that already has Lies Buster installed still shows nothing, delete
  the app from that phone and install this build again: iOS keeps the extension
  registration of an older build until the app is replaced.
DONE