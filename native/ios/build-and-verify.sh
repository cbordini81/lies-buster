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

# ---------------------------------------------------------------- the team
# Generating the project rewrites it from project.yml, and project.yml carries no
# signing team — so a team chosen once by hand in Xcode is wiped by the very next
# run. Without a team the archive stops at "Signing for 'LiesBuster' requires a
# development team", which reads like a share-extension fault and is not one.
# The team is therefore resolved here and handed to the build every time: from
# the upload script's saved file if it exists, else from the signing identity on
# this Mac, else asked for once.
TEAM="${DEVELOPMENT_TEAM:-}"
if [ -z "$TEAM" ] && [ -f .asc.env ]; then
  TEAM="$(. ./.asc.env 2>/dev/null; printf '%s' "${TEAM_ID:-}")"
fi
if [ -z "$TEAM" ]; then
  TEAM="$(security find-identity -v -p codesigning 2>/dev/null \
    | grep -o '([A-Z0-9]\{10\})' | head -n 1 | tr -d '()')"
fi
if [ -z "$TEAM" ]; then
  printf '  No signing team was found on this Mac.\n'
  printf '  Sign in to Xcode once (Xcode -> Settings -> Accounts), or type the team id.\n'
  printf '  Team ID: '
  read -r TEAM
fi
[ -n "$TEAM" ] || fail "no signing team, so the archive cannot be signed."
printf '  signing team %s\n' "$TEAM"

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
  DEVELOPMENT_TEAM="$TEAM" \
  MARKETING_VERSION="$(sed -n 's/^ *MARKETING_VERSION: "\([^"]*\)".*/\1/p' project.yml | head -n 1)" \
  CURRENT_PROJECT_VERSION="$(date +%Y%m%d%H%M%S)" \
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

  This archive proves the build is correct. It is signed for the store rather
  than for one device, so it is not installable by dragging it onto a phone.

  To get it onto the phone, use the upload script that is already set up:
    sh archive-and-upload.sh
  and install the build from TestFlight. Delete Lies Buster from the phone
  first: iOS keeps an older build's extension registration until the app is
  replaced, so updating in place can still show the old, broken state.
DONE