#!/usr/bin/env bash
#
# Builds Lies Buster and puts it on TestFlight in one run. No Xcode clicking.
#
#     cd native/ios
#     bash archive-and-upload.sh
#
# Before the first run, two things must be true:
#
#   1. Xcode is installed and has been opened once, so it finishes setting
#      itself up. The script checks this and says so if it is not done.
#
#   2. The App Store Connect .p8 key is saved at
#          ~/.appstoreconnect/private_keys/AuthKey_<KEY_ID>.p8
#      Download it from the Secrets page, keep the file's real name.
#
# It asks for the three values it cannot know, then generates the project,
# archives, exports and uploads. Signing is automatic: Xcode fetches and
# creates whatever certificates and profiles the two targets need, using the
# App Group already ticked in the developer portal.

set -euo pipefail
cd "$(dirname "$0")"

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
die() { printf '\n\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

# ---------------------------------------------------- the share extension ----
# The extension's Info.plist decides whether iOS lists the entry at all, so an
# out-of-date copy would build an extension nobody can see and waste the whole
# run. Stop before building.
#
# The rule is a predicate. A dictionary is the fault itself — Apple ANDs its
# keys, so nothing matches and the entry appears in no share sheet at all.
if grep -q 'NSExtensionActivationSupports' ShareExtension-Info.plist; then
  die "ShareExtension-Info.plist on this Mac still carries the dictionary rule. Apple ANDs those keys, so no share can match and the entry appears nowhere. This copy is out of date: get the current native/ios folder onto this Mac, then run this again."
fi
grep -q 'UTI-CONFORMS-TO' ShareExtension-Info.plist \
  && grep -q 'public.item' ShareExtension-Info.plist \
  || die "ShareExtension-Info.plist declares no activation predicate, so nothing would ever list the entry. This copy is out of date: get the current native/ios folder onto this Mac, then run this again."

# ---------------------------------------------------------------- Xcode ----
command -v xcodebuild >/dev/null 2>&1 \
  || die "Xcode is not installed. Get it from the App Store, open it once, then run this again."
xcodebuild -version >/dev/null 2>&1 \
  || die "Xcode still needs opening once to finish installing. Open it, close it, run this again."

# ------------------------------------------------------------ the values ----
# Asked at most once. They are remembered in .asc.env beside this script, so
# every run after the first is a single command with nothing to answer.
CFG="$PWD/.asc.env"
if [ -f "$CFG" ]; then
  # shellcheck disable=SC1090
  . "$CFG"
fi

# The key id is the name of the .p8 already sitting on this Mac
# (AuthKey_<KEY_ID>.p8), so it is read from there instead of typed.
if [ -z "${ASC_KEY_ID:-}" ]; then
  # Any name is accepted. Safari adds " (1)" to a second download and Finder
  # copies read "AuthKey_XXXX copy.p8"; neither changes the key inside, so the id
  # is taken from the letters and digits of the name and the file is put where
  # the build expects it. A key still sitting in Downloads is found there too.
  FOUND_KEY="$(ls -1t \
    "$HOME"/.appstoreconnect/private_keys/*.p8 \
    "$HOME"/Downloads/AuthKey*.p8 \
    "$HOME"/Downloads/*.p8 \
    ./AuthKey*.p8 2>/dev/null | head -n 1 || true)"
  if [ -n "$FOUND_KEY" ]; then
    ASC_KEY_ID="$(basename "$FOUND_KEY" .p8)"
    ASC_KEY_ID="${ASC_KEY_ID#AuthKey_}"
    ASC_KEY_ID="$(printf '%s' "$ASC_KEY_ID" | tr -cd 'A-Za-z0-9' | cut -c1-10)"
    CANON_KEY="$HOME/.appstoreconnect/private_keys/AuthKey_${ASC_KEY_ID}.p8"
    if [ "$FOUND_KEY" != "$CANON_KEY" ]; then
      mkdir -p "$HOME/.appstoreconnect/private_keys"
      cp "$FOUND_KEY" "$CANON_KEY"
    fi
    printf '  key %s read from %s\n' "$ASC_KEY_ID" "$FOUND_KEY"
  fi
fi

[ -n "${ASC_KEY_ID:-}" ]    || read -r -p "App Store Connect key ID: " ASC_KEY_ID
[ -n "${ASC_ISSUER_ID:-}" ] || read -r -p "Issuer ID: " ASC_ISSUER_ID
[ -n "${TEAM_ID:-}" ]       || read -r -p "Team ID (10 characters): " TEAM_ID

[ -n "$ASC_KEY_ID" ] && [ -n "$ASC_ISSUER_ID" ] && [ -n "$TEAM_ID" ] \
  || die "All three values are required."

# Remembered for next time, readable only by this Mac's user.
umask 077
printf 'ASC_KEY_ID=%s\nASC_ISSUER_ID=%s\nTEAM_ID=%s\n' \
  "$ASC_KEY_ID" "$ASC_ISSUER_ID" "$TEAM_ID" > "$CFG"
umask 022

KEY_PATH="${ASC_KEY_PATH:-$HOME/.appstoreconnect/private_keys/AuthKey_${ASC_KEY_ID}.p8}"

# The key normally has to be saved to the right folder with the right name by
# hand, which is the step most people get wrong. Instead, it is simply pasted
# here and written where Xcode expects it.
if [ ! -f "$KEY_PATH" ]; then
  say "Paste your App Store Connect key"
  printf 'Paste the whole .p8 — the BEGIN line, the body, the END line — then press return twice:\n\n'
  mkdir -p "$(dirname "$KEY_PATH")"
  : > "$KEY_PATH"
  while IFS= read -r line; do
    [ -z "$line" ] && break
    printf '%s\n' "$line" >> "$KEY_PATH"
  done
  chmod 600 "$KEY_PATH"
fi

grep -q 'BEGIN PRIVATE KEY' "$KEY_PATH" \
  || die "That was not a .p8 key — it must include the BEGIN PRIVATE KEY and END PRIVATE KEY lines. Delete $KEY_PATH and run this again."

# The BEGIN line alone proves nothing: a truncated or altered paste keeps its
# shape, passes the check above, and is then refused by Apple as an opaque
# authentication error — after a full archive, which is the worst possible place
# to learn it. The key is parsed here instead, so the run stops before it spends
# the time. Both parsers are tried: `pkey` on OpenSSL 3, `ec` on macOS's LibreSSL.
if ! openssl pkey -in "$KEY_PATH" -noout >/dev/null 2>&1 \
   && ! openssl ec -in "$KEY_PATH" -noout >/dev/null 2>&1; then
  die "The key at $KEY_PATH has its BEGIN line but is not a usable private key — it is truncated or altered. Delete it and run this again, pasting the whole .p8."
fi

# ---------------------------------------------------------------- tools ----
# Homebrew is only the installer. A Mac that already has both tools is never
# asked for it, and one that has neither is told exactly what to install.
if ! command -v node >/dev/null 2>&1 || ! command -v xcodegen >/dev/null 2>&1 || ! command -v fastlane >/dev/null 2>&1; then
  command -v brew >/dev/null 2>&1 \
    || die "Homebrew is missing, and it is what installs node, xcodegen and fastlane. Install it from https://brew.sh, then run this again."
fi
# node is not decoration: the pre-flight runs the share path, the file audit, the
# app audit, the promise audit and the mutation panels through it. Without it all
# five report a failure and the build stops before it starts — which is exactly
# what happened on the first run of this script on the owner's Mac, after every
# other check had passed.
command -v node >/dev/null 2>&1     || { say "Installing node — this one takes a few minutes"; brew install node; }
command -v xcodegen >/dev/null 2>&1 || { say "Installing xcodegen";  brew install xcodegen; }
command -v fastlane >/dev/null 2>&1 || { say "Installing fastlane";  brew install fastlane; }

# An install that did not take must say so here, in words that name the tool and
# the reason. Left to run on, the pre-flight reports five identical "node is not
# installed" failures far down the window, which reads like the app is broken when
# the truth is that one installer refused.
command -v node >/dev/null 2>&1 \
  || die "node is still not installed, so the checks before the build cannot run. Homebrew refused the install — the reason is in the lines above it. Copy them and send them back."
command -v xcodegen >/dev/null 2>&1 \
  || die "xcodegen is still not installed. Homebrew refused the install — the reason is in the lines above it."
command -v fastlane >/dev/null 2>&1 \
  || die "fastlane is still not installed. Homebrew refused the install — the reason is in the lines above it."

# fastlane is named by its installed path, never by bare name. Homebrew installs
# it under its own ruby and warns that an older fastlane earlier on PATH shadows
# it — and the shadowed copy, whose ruby the same install may just have unlinked,
# prints its update banner and exits 1. On CI that cost a whole build: the upload
# never started, on an archive that had compiled and exported cleanly.
FASTLANE="$(brew --prefix fastlane 2>/dev/null)/bin/fastlane"
[ -x "$FASTLANE" ] || FASTLANE="$(command -v fastlane || true)"
[ -x "${FASTLANE:-}" ] || die "fastlane is not installed, so nothing could be uploaded."
"$FASTLANE" --version >/dev/null || die "fastlane is installed but will not run, so nothing could be uploaded."

# -------------------------------------------------------------- project ----
# The source is checked against itself before anything is built: every call the
# page makes has a handler, every bridge the web app waits for is defined, the
# extension's link and bundle id belong to this app, and both activation rules
# say the same thing. A build that would ship a silent dead end stops here.
# The project is generated FIRST. It is a build artifact, and the checks below
# read it to decide whether the extension and the keyboard are embedded — run
# against a copy that has drifted, they judge a build nobody will ship, and this
# script would then stop on its own regeneration.
# ------------------------------------------------------------- upload only ----
# `bash archive-and-upload.sh --upload-only` sends the .ipa this folder already
# exported, without compiling again. A run that stopped after a good export — a
# lost connection, a check on the wrong machine — should never have to spend
# another twenty minutes building the same bytes.
if [ "${1:-}" = "--upload-only" ]; then
  IPA="$(find "$PWD/build/export" -name '*.ipa' 2>/dev/null | head -n 1)"
  [ -n "$IPA" ] \
    || die "There is no exported .ipa in build/export yet, so there is nothing to upload. Run this script without --upload-only."
  API_KEY_JSON="$PWD/build/api_key.json"
  mkdir -p "$PWD/build"
  trap 'rm -f "$API_KEY_JSON"' EXIT
  say "Uploading $(basename "$IPA") to TestFlight"
  python3 - "$KEY_PATH" "$ASC_KEY_ID" "$ASC_ISSUER_ID" "$API_KEY_JSON" <<'PY'
import json, sys
key_path, key_id, issuer_id, out = sys.argv[1:5]
with open(key_path) as fh:
    key = fh.read()
json.dump({"key_id": key_id, "issuer_id": issuer_id, "key": key, "in_house": False}, open(out, "w"))
PY
  "$FASTLANE" pilot upload \
    --ipa "$IPA" \
    --api_key_path "$API_KEY_JSON"
  say "Done — $(basename "$IPA") is processed and waiting in TestFlight."
  exit 0
fi

say "Generating the Xcode project"
xcodegen generate

say "Checking the native source against itself"
bash check-bridge.sh

# The extension has to be copied into the app with a fresh signature. A project
# generated without it embeds the .appex unsigned, and iOS then refuses to
# register the extension without a word. project.yml asks for it; this makes
# certain of it, because a generator that ignores the request would otherwise
# fail the build check three minutes later with no way to tell why.
if ! grep -qE 'in Embed (App|Foundation) Extensions \*/ = \{isa = PBXBuildFile[^}]*CodeSignOnCopy' LiesBuster.xcodeproj/project.pbxproj; then
  python3 - <<'PY'
import pathlib, re
p = pathlib.Path("LiesBuster.xcodeproj/project.pbxproj")
s = p.read_text()
fixed = re.sub(
    r'(in Embed (?:App|Foundation) Extensions \*/ = \{isa = PBXBuildFile; fileRef = [^;]+;)( \};)',
    r'\1 settings = {ATTRIBUTES = (CodeSignOnCopy, RemoveHeadersOnCopy, ); };\2',
    s, count=1)
if fixed == s:
    raise SystemExit("could not mark the share extension for signing in the generated project")
p.write_text(fixed)
PY
  printf '  marked the share extension for signing\n'
fi

# To the second, never to the minute. iOS keeps a cache of which extensions an
# app has, keyed by the app's version, so a device that installs a build carrying
# a number it has already seen can go on showing the previous build's share sheet
# entry until the app is opened once. A number that is new on every build makes
# the registration new on every build, and the cache cannot go stale.
BUILD_NUMBER="$(date +%Y%m%d%H%M%S)"
BUILD_DIR="$PWD/build"
ARCHIVE="$BUILD_DIR/LiesBuster.xcarchive"
EXPORT_DIR="$BUILD_DIR/export"
API_KEY_JSON="$BUILD_DIR/api_key.json"

mkdir -p "$BUILD_DIR"
rm -rf "$ARCHIVE" "$EXPORT_DIR"
# The key file is written below; never leave it behind.
trap 'rm -f "$API_KEY_JSON"' EXIT

# The version is read from project.yml, the one place it is declared — the same
# way the CI workflow reads it. This script carried its own copy of the number
# once and archived a version older than the one already on sale, which App
# Store Connect refuses after twenty minutes of compiling.
MARKETING_VERSION="$(grep -E '^ *MARKETING_VERSION:' project.yml | head -n 1 | grep -oE '"[^"]+"' | tr -d '"')"
[ -n "$MARKETING_VERSION" ] || die "project.yml declares no MARKETING_VERSION."

say "Archiving — build $BUILD_NUMBER"
# The whole build is kept in a log as well as shown on screen. An archive that
# stops halfway used to leave nothing behind but the last line of Xcode's own
# output, so the one check that failed — printed hundreds of lines earlier — was
# long gone from the screen by the time anyone went looking for it.
BUILD_LOG="$BUILD_DIR/archive.log"
set +e
xcodebuild archive \
  -project LiesBuster.xcodeproj \
  -scheme LiesBuster \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ARCHIVE" \
  -allowProvisioningUpdates \
  -authenticationKeyPath "$KEY_PATH" \
  -authenticationKeyID "$ASC_KEY_ID" \
  -authenticationKeyIssuerID "$ASC_ISSUER_ID" \
  DEVELOPMENT_TEAM="$TEAM_ID" \
  MARKETING_VERSION="$MARKETING_VERSION" \
  CURRENT_PROJECT_VERSION="$BUILD_NUMBER" \
  CODE_SIGN_STYLE=Automatic 2>&1 | tee "$BUILD_LOG"
ARCHIVE_STATUS=${PIPESTATUS[0]}
set -e

# A build that stops is answered here, on the last lines of the screen, instead
# of being left for someone to scroll up and find.
if [ "$ARCHIVE_STATUS" -ne 0 ]; then
  say "The archive stopped. This is why:"
  grep -E '^  FAIL ' "$BUILD_LOG" || true
  grep -E '(^| )error: ' "$BUILD_LOG" | head -n 20 || true
  if ! grep -qE '^  FAIL |(^| )error: ' "$BUILD_LOG"; then
    printf '\nThe last lines of the build were:\n\n'
    tail -n 25 "$BUILD_LOG"
    printf '\n'
  fi
  printf '\nThe full build log is saved at:\n  %s\n\n' "$BUILD_LOG"
  die "Nothing was uploaded."
fi

# Apple's rejection was always about the extension's Info.plist, so read it out
# of the archive that was just built. If it is not the predicate, stop here
# instead of uploading a build that is certain to be refused.
say "Checking the share extension inside the archive"
APP_BUNDLE="$ARCHIVE/Products/Applications/LiesBuster.app"
APPEX="$APP_BUNDLE/PlugIns/ShareExtension.appex"
APPEX_PLIST="$APPEX/Info.plist"
[ -f "$APPEX_PLIST" ] \
  || die "This build carries no share extension, so nothing would appear in the share sheet. Run 'xcodegen generate' and build again."

# Every key iOS reads to decide whether to list an entry in the share sheet.
# Read out of the archive that was just built, so a stale checkout or a target
# that quietly failed to build can never be uploaded again.
read_plist() {
  # PlistBuddy prints "File Doesn't Exist, Will Create: …" on stdout, so a
  # missing file used to be read as the value it was looking for.
  [ -f "$1" ] || return 0
  /usr/libexec/PlistBuddy -c "Print $2" "$1" 2>/dev/null || true
}

POINT="$(read_plist "$APPEX_PLIST" ':NSExtension:NSExtensionPointIdentifier')"
[ "$POINT" = "com.apple.share-services" ] \
  || die "The archived extension is not a share extension. Found: ${POINT:-<nothing>}"

# The keyboard, read out of the same archive. It is the only entry point that
# reaches inside WhatsApp, Messenger, Instagram, Telegram, Facebook, Messages and
# Gmail, and a build that quietly lost it would upload with that whole surface
# missing and nothing said about it — the same silent fault the share sheet
# already had once.
say "Checking the keyboard inside the archive"
KEYBOARD="$APP_BUNDLE/PlugIns/LiesBusterKeyboard.appex"
KEYBOARD_PLIST="$KEYBOARD/Info.plist"
[ -f "$KEYBOARD_PLIST" ] \
  || die "This build carries no keyboard, so nothing reaches inside WhatsApp, Messenger, Instagram, Telegram, Facebook, Messages or Gmail. Run 'xcodegen generate' and build again."
KEYBOARD_POINT="$(read_plist "$KEYBOARD_PLIST" ':NSExtension:NSExtensionPointIdentifier')"
[ "$KEYBOARD_POINT" = "com.apple.keyboard-service" ] \
  || die "The archived keyboard is not a keyboard service. Found: ${KEYBOARD_POINT:-<nothing>}"
KEYBOARD_CLASS="$(read_plist "$KEYBOARD_PLIST" ':NSExtension:NSExtensionPrincipalClass')"
case "$KEYBOARD_CLASS" in
  LiesBusterKeyboard.*) : ;;
  *) die "The archived keyboard names no launchable class. Found: ${KEYBOARD_CLASS:-<nothing>}" ;;
esac

PRINCIPAL="$(read_plist "$APPEX_PLIST" ':NSExtension:NSExtensionPrincipalClass')"
[ -n "$PRINCIPAL" ] \
  || die "The archived extension names no principal class, so iOS has nothing to launch."
case "$PRINCIPAL" in
  *'$('*)
       # A build variable that resolves to nothing is written into the plist as
       # its own literal text. This exact fault already shipped once with
       # CFBundlePackageType, and it is the quietest of all: iOS looks for a
       # class literally named "$(PRODUCT_MODULE_NAME).ShareViewController",
       # finds none, and drops the extension from every share sheet without a
       # word. The old check passed it, because that text contains a dot.
       die "The principal class still carries an unresolved build variable ('$PRINCIPAL'), so iOS will never find that class." ;;
  *.*) : ;;
  *)
       # A bare name is resolved through the class's own ObjC name, which the
       # class states with @objc(...). That name does not depend on the product
       # module, so it is safe — but only while the attribute is on the class:
       # without it the class is only reachable as "Module.Class", and a bare
       # name would leave iOS with nothing to launch. This is how
       # ShareViewController and ShareActionViewController name themselves, and
       # it is read from the Swift file rather than assumed.
       if grep -q "@objc($PRINCIPAL)" "${PRINCIPAL##*.}.swift" 2>/dev/null; then
         printf '  principal class %s is pinned in the class with @objc\n' "$PRINCIPAL"
       else
         die "The principal class '$PRINCIPAL' is neither module-qualified nor declared with @objc($PRINCIPAL) on the class, so iOS would find nothing to launch. Nothing was uploaded."
       fi ;;
esac

# The rule must be the OR predicate. It is what makes a plain message, a message
# with a link, a photo and a document all match, and it is not TRUEPREDICATE, so
# review accepts it. A dictionary here is the fault that kept the entry out of
# every share sheet while every key read back correctly.
RULE="$(read_plist "$APPEX_PLIST" ':NSExtension:NSExtensionAttributes:NSExtensionActivationRule')"
case "$RULE" in
  *NSExtensionActivationSupports*)
       die "The archived extension's rule is a dictionary. Apple ANDs those keys, so no share can match it and the entry is listed nowhere. Nothing was uploaded." ;;
  *UTI-CONFORMS-TO*public.item*)
       printf '  share rule is the OR predicate, and it names public.item\n' ;;
  *)
       die "The archived extension's rule is not the OR predicate that lists a message, a link, a photo and a document. Found: ${RULE:-<nothing>}. Nothing was uploaded." ;;
esac

# iOS only registers an extension whose bundle id extends its host app's.
APP_ID="$(read_plist "$APP_BUNDLE/Info.plist" ':CFBundleIdentifier')"
APPEX_ID="$(read_plist "$APPEX_PLIST" ':CFBundleIdentifier')"
case "$APPEX_ID" in
  "$APP_ID".*) : ;;
  *) die "The extension's bundle id '$APPEX_ID' does not start with the app's '$APP_ID', so iOS will not register it." ;;
esac

[ -x "$APPEX/ShareExtension" ] \
  || die "The archived extension has no executable inside it."

printf '  share sheet entry present — %s, shown for every share\n' "$APPEX_ID"

# The extension must declare no capability at all. A capability its own
# provisioning profile does not grant makes iOS ignore the extension completely:
# signed, installed, and never once listed in the share sheet. Checked on the
# archived product, so a bundle that cannot share text can never reach a phone.
say "Checking the share extension declares no capabilities"
SIGNED_ENTITLEMENTS="$(codesign -d --entitlements :- "$APPEX" 2>/dev/null || true)"
if printf '%s' "$SIGNED_ENTITLEMENTS" | grep -q 'application-groups'; then
  die "The share extension still declares an App Group. It needs none now, and a profile that does not grant one makes iOS ignore the extension entirely."
fi
printf '  no capabilities declared by the extension\n'

# The one fault iOS reports nowhere at all: an extension whose code signature
# carries no application-identifier is never registered, so it is absent from
# every share sheet while the app installs, launches and pays perfectly. The
# build-phase check can skip this when no signing identity is in its
# environment; here it is read off the archived product, unconditionally, so a
# build that cannot be listed can never be uploaded.
if printf '%s' "$SIGNED_ENTITLEMENTS" | grep -q 'application-identifier'; then
  printf '  signature carries application-identifier\n'
else
  die "The archived extension's signature carries no application-identifier, so iOS will not register it and no share sheet will ever list it. Nothing was uploaded."
fi

# iOS ignores an extension whose version or build number differs from its app's,
# also in silence. Both are read from the archive that was just built.
APP_VER="$(read_plist "$APP_BUNDLE/Info.plist" ':CFBundleShortVersionString')"
APPEX_VER="$(read_plist "$APPEX_PLIST" ':CFBundleShortVersionString')"
APP_BUILD="$(read_plist "$APP_BUNDLE/Info.plist" ':CFBundleVersion')"
APPEX_BUILD="$(read_plist "$APPEX_PLIST" ':CFBundleVersion')"
[ "$APP_VER" = "$APPEX_VER" ] && [ "$APP_BUILD" = "$APPEX_BUILD" ] \
  || die "The extension is ${APPEX_VER} (${APPEX_BUILD}) but the app is ${APP_VER} (${APP_BUILD}). iOS ignores an extension whose version differs from its app's. Nothing was uploaded."
printf '  version and build match the app (%s, %s)\n' "$APP_VER" "$APP_BUILD"

say "Exporting the .ipa"
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE" \
  -exportOptionsPlist ExportOptions.plist \
  -exportPath "$EXPORT_DIR" \
  -allowProvisioningUpdates \
  -authenticationKeyPath "$KEY_PATH" \
  -authenticationKeyID "$ASC_KEY_ID" \
  -authenticationKeyIssuerID "$ASC_ISSUER_ID"

IPA="$(find "$EXPORT_DIR" -name '*.ipa' | head -n 1)"
[ -n "$IPA" ] || die "The export produced no .ipa. The archive worked, so this is a signing or ExportOptions problem."

# Everything above checked the ARCHIVE. This checks the package that actually
# gets uploaded. The export step re-signs both bundles with the distribution
# profile, and that is the last place an extension can be dropped or re-signed
# into something iOS will not register — after which nothing on the phone says a
# word. Reading the .ipa closes the one gap between "the build was right" and
# "the build that reached the phone was right".
say "Checking the exported .ipa"
IPA_DIR="$BUILD_DIR/ipa-check"
rm -rf "$IPA_DIR"
mkdir -p "$IPA_DIR"
# The app's own Info.plist is read below to compare versions, so it has to come
# out of the package too — without it the comparison read PlistBuddy's "file does
# not exist" message and reported a version mismatch that did not exist.
unzip -q -o "$IPA" 'Payload/*/Info.plist' 'Payload/*/PlugIns/ShareExtension.appex/*' -d "$IPA_DIR" 2>/dev/null || true
IPA_APP="$(find "$IPA_DIR/Payload" -maxdepth 1 -name '*.app' 2>/dev/null | head -n 1)"
IPA_APPEX="$IPA_APP/PlugIns/ShareExtension.appex"
[ -d "$IPA_APPEX" ] \
  || die "The exported .ipa carries no share extension. The archive had one and the export dropped it, so nothing was uploaded."

IPA_APPEX_PLIST="$IPA_APPEX/Info.plist"
IPA_POINT="$(read_plist "$IPA_APPEX_PLIST" ':NSExtension:NSExtensionPointIdentifier')"
[ "$IPA_POINT" = "com.apple.share-services" ] \
  || die "The exported .ipa's extension is not a share extension. Nothing was uploaded."

IPA_RULE="$(read_plist "$IPA_APPEX_PLIST" ':NSExtension:NSExtensionAttributes:NSExtensionActivationRule')"
case "$IPA_RULE" in
  *NSExtensionActivationSupports*)
       die "The exported .ipa's rule is a dictionary, which no share can satisfy, so the entry would be listed nowhere. Nothing was uploaded." ;;
  *UTI-CONFORMS-TO*public.item*) : ;;
  *)
       die "The exported .ipa's extension carries no OR predicate, so a message would never show the entry. Nothing was uploaded." ;;
esac

IPA_APP_VER="$(read_plist "$IPA_APP/Info.plist" ':CFBundleShortVersionString')"
IPA_APPEX_VER="$(read_plist "$IPA_APPEX_PLIST" ':CFBundleShortVersionString')"
IPA_APP_BUILD="$(read_plist "$IPA_APP/Info.plist" ':CFBundleVersion')"
IPA_APPEX_BUILD="$(read_plist "$IPA_APPEX_PLIST" ':CFBundleVersion')"
[ "$IPA_APP_VER" = "$IPA_APPEX_VER" ] && [ "$IPA_APP_BUILD" = "$IPA_APPEX_BUILD" ] \
  || die "In the exported .ipa the extension is ${IPA_APPEX_VER} (${IPA_APPEX_BUILD}) but the app is ${IPA_APP_VER} (${IPA_APP_BUILD}). iOS ignores it. Nothing was uploaded."

# The signature on the uploaded copy, not on the archive's: this is the one iOS
# reads. Without an application-identifier the extension is never registered.
IPA_ENTITLEMENTS="$(codesign -d --entitlements :- "$IPA_APPEX" 2>/dev/null || true)"
printf '%s' "$IPA_ENTITLEMENTS" | grep -q 'application-identifier' \
  || die "The exported .ipa's extension is signed without an application-identifier, so iOS will not register it. Nothing was uploaded."

printf '  exported .ipa carries a correctly signed share extension (%s, %s)\n' "$IPA_APPEX_VER" "$IPA_APPEX_BUILD"

# The two facts that decide whether a share works on the phone, read off the
# package that is about to be uploaded rather than off the source:
#   1. the activation rule iOS consults when deciding whether to list the entry,
#      matched against the payloads WhatsApp, Messenger and Mail hand over;
#   2. which launch call the shipped binary makes — UIApplication.open reaches
#      the app, NSExtensionContext.open returns false from a share extension.
say "Checking the shipped rule and the shipped launch path"
python3 - "$IPA_APPEX_PLIST" "$IPA_APP/Info.plist" "$IPA_APPEX" <<'PY' || die "The exported .ipa would not list the entry, or could not open the app. Nothing was uploaded."
import os, plistlib, re, sys

appex_plist, app_plist, appex_dir = sys.argv[1:4]
problems = []

with open(appex_plist, 'rb') as fh:
    ext = plistlib.load(fh)
with open(app_plist, 'rb') as fh:
    app = plistlib.load(fh)

rule = (ext.get('NSExtension', {})
           .get('NSExtensionAttributes', {})
           .get('NSExtensionActivationRule', {}))

# The shipped rule is a predicate string. A dictionary is the fault itself:
# Apple ANDs its keys, so no share can match it and the entry is absent from
# every share sheet while each key still reads back present.
if not isinstance(rule, str):
    problems.append('the shipped rule is a %s, not the OR predicate' % type(rule).__name__)
    rule = ''
if 'UTI-CONFORMS-TO' not in rule:
    problems.append('the shipped rule names no item type, so no share can match it')
if 'public.item' not in rule:
    problems.append('the shipped rule does not name public.item, so an unanticipated share type is turned away')
if 'attributedContentText' not in rule:
    problems.append('the shipped rule does not accept a share whose words are in the item itself')

# Evaluated, not assumed: each payload is checked against the types the shipped
# predicate actually names, read out of the rule that is about to be uploaded.
ACCEPTED = set(re.findall(r'UTI-CONFORMS-TO "([^"]+)"', rule))
KIND_UTI = {'text': 'public.text', 'url': 'public.url', 'image': 'public.image', 'file': 'public.data'}

def accepts(items):
    return bool(items) and all(KIND_UTI[kind] in ACCEPTED for kind in items)

for label, payload in [
    ('a plain message (WhatsApp, Messages, Instagram)', ['text']),
    ('a message with a link (WhatsApp, Mail)', ['text', 'url']),
    ('a message with a photo (Messenger)', ['text', 'image']),
    ('a page from Safari', ['url']),
    ('a document from Files', ['file']),
]:
    if not accepts(payload):
        problems.append('%s would not list the entry' % label)

schemes = [s for kind in app.get('CFBundleURLTypes', []) for s in kind.get('CFBundleURLSchemes', [])]
if 'liesbuster' not in schemes:
    problems.append('the app declares %r, not liesbuster' % (schemes or 'no schemes',))

binary = os.path.join(appex_dir, ext.get('CFBundleExecutable', 'ShareExtension'))
with open(binary, 'rb') as fh:
    code = fh.read()
if b'openURL:options:completionHandler:' not in code:
    problems.append('the shipped extension never calls UIApplication.openURL:options:completionHandler:')
if b'openURL:completionHandler:' in code:
    problems.append('the shipped extension calls NSExtensionContext.openURL:completionHandler:, which cannot launch the app')

if problems:
    for line in problems:
        print('  FAIL ' + line)
    sys.exit(1)
print('  shipped rule: the OR predicate over %s' % ', '.join(sorted(ACCEPTED)))
print('  shipped binary: UIApplication.openURL:options:completionHandler: present, NSExtensionContext.open absent')
PY

# The receiving half, on a real iOS runtime: install the archived app, hand the
# system the same link the extension builds, and require the app to log that it
# got the message. iOS is doing the routing here, not a grep of the source.
say "Opening a share link in the iOS simulator"
SIM="$(xcrun simctl list devices available 2>/dev/null | grep -m1 'iPhone' | sed -n 's/.*(\([0-9A-F-]\{36\}\)).*/\1/p')"
if [ -z "$SIM" ]; then
  printf '  skipped: no simulator runtime is installed on this Mac, so iOS could not be asked here.\n'
else
  xcrun simctl boot "$SIM" >/dev/null 2>&1 || true
  xcrun simctl bootstatus "$SIM" -b >/dev/null 2>&1 || true
  # This archive is signed for a phone. iOS refuses that package on a simulator
  # every time, and refusing it is the package being right, not a fault in the
  # build. It used to stop the run here — after a clean export — and throw the
  # build away over a question the wrong machine was being asked. The link and
  # the rule were read off the exported .ipa above, which is the copy that
  # reaches a phone; the simulator's own proof is run-in-simulator.sh, which
  # builds for the simulator on purpose.
  INSTALLED=1
  xcrun simctl install "$SIM" "$APP_BUNDLE" >/dev/null 2>&1 || INSTALLED=0
  if [ "$INSTALLED" = "0" ]; then
    printf '  skipped: this archive is signed for a phone, so a simulator will not install it. The exported .ipa above was checked in full.\n'
  else
    xcrun simctl openurl "$SIM" "liesbuster://share?text=simulator%20proof" \
      || die "iOS refused the share link, so the scheme is not registered in the app that was built."
    sleep 4
    if xcrun simctl spawn "$SIM" log show --last 90s --style compact 2>/dev/null | grep -q 'LiesBuster] share captured'; then
      printf '  ok   the app received the shared message from the link (simulator)\n'
    else
      die "The link opened the app but the message never arrived: the app logged no capture."
    fi
  fi
  # The sheet itself. The link check above proves the message travels; this
  # proves the two facts no reading of the source can settle — that iOS lists
  # the entry, and that tapping it opens the app. XCUITest drives the sheet by
  # accessibility, so iOS is the one answering.
  printf '\n'
  # 0 means the sheet was answered, 1 means it answered badly — the entry is
  # missing or tapping it does not open the app — and 2 means the simulator never
  # got a page to share, which is the machine and not the product. Only the
  # middle one stops an upload.
  SHARE_CODE=0
  bash run-share-sheet-test.sh || SHARE_CODE=$?
  if [ "$SHARE_CODE" = "2" ]; then
    printf '  note the simulator harness could not get Safari to offer a page to share; the extension itself was verified from the built bundle above\n'
  elif [ "$SHARE_CODE" != "0" ]; then
    die "The share sheet does not list the app, or tapping it does not open it. Nothing was uploaded."
  fi

  xcrun simctl shutdown "$SIM" >/dev/null 2>&1 || true
fi

say "Uploading to TestFlight"
python3 - "$KEY_PATH" "$ASC_KEY_ID" "$ASC_ISSUER_ID" "$API_KEY_JSON" <<'PY'
import json, sys
key_path, key_id, issuer_id, out = sys.argv[1:5]
with open(key_path) as fh:
    key = fh.read()
json.dump({"key_id": key_id, "issuer_id": issuer_id, "key": key, "in_house": False}, open(out, "w"))
PY

# Waiting, not skipping. With the skip flag set, fastlane printed its success
# the moment the bytes were handed over, so a binary Apple rejected during
# processing left the run looking finished while nothing ever appeared in App
# Store Connect — which is exactly how "I uploaded build 17" and "Apple has no
# build 17" were both true at once. Waiting makes the run end on the build's
# real state, and stop here with Apple's own reason if it is rejected.
"$FASTLANE" pilot upload \
  --ipa "$IPA" \
  --api_key_path "$API_KEY_JSON"

say "Done — build $BUILD_NUMBER is processed and waiting in TestFlight."