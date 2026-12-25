#!/usr/bin/env bash
# Builds the signed Android App Bundle (AAB) for Lies Buster in Google Cloud
# Shell — a Linux machine in the browser, so no Android Studio and nothing
# installed on the Mac.
#
# Run it once to build. Run it again later for a new version; it reuses the
# upload key it made the first time, which is what keeps Play accepting updates.
#
# What it does:
#   1. installs a JDK, the Android SDK and Gradle (skipped if already there)
#   2. creates an upload key in ~/liesbuster-keys (once only — keep that folder)
#   3. compiles app/src/main + bridge.js into a release bundle
#   4. hands you the .aab through the browser download
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KEY_DIR="$HOME/liesbuster-keys"
SDK_DIR="$HOME/android-sdk"
GRADLE_VERSION="8.13"
GRADLE_DIR="$HOME/gradle-$GRADLE_VERSION"

say() { printf '\n\033[1;33m== %s\033[0m\n' "$1"; }

# unzip unpacks the SDK archive, so it has to exist before anything else runs.
# It is asked for unconditionally: the Java step below installs it too, but that
# step is skipped whenever Java 17 is already on the machine — which is exactly
# the case in a Cloud Shell that has built once before.
if ! command -v unzip >/dev/null 2>&1; then
  say "Installing unzip"
  sudo apt-get update -qq
  sudo apt-get install -y -qq unzip >/dev/null
fi

# Reads a finished .aab and answers the only question that matters about it:
# does the code that opens the app actually travel inside it? Python's own zip
# reader is used rather than unzip, so the answer is always about the bundle and
# never about a tool the reading happened to need.
inspect_bundle() {
  python3 - "$1" <<'PY'
import sys, zipfile
path = sys.argv[1]
try:
    z = zipfile.ZipFile(path)
except Exception as e:
    print("  FAIL the bundle could not be opened: %s" % e)
    sys.exit(1)
names = z.namelist()
dex = [n for n in names if n.startswith('base/dex/') and n.endswith('.dex')]
print("  %d entries, %d compiled-code file(s)" % (len(names), len(dex)))
for n in dex:
    print("    %s  %d KB" % (n, len(z.read(n)) // 1024))
if not dex:
    print("  FAIL the bundle carries no compiled code at all")
    sys.exit(1)
blobs = [z.read(n) for n in dex]

# Every class the four jobs of this app depend on, not only the one that opens
# it. A class that was never compiled in is not an error anywhere: the build
# succeeds, the bundle installs, and the job it does is simply missing on the
# phone — an accessibility service that is not in the dex never appears in the
# phone's accessibility list, and a store that is not in the dex opens a screen
# that sells nothing. That is the failure this check exists for, and until now
# it named one class of five: the one whose absence is the only one that would
# have been noticed immediately.
needed = [
    ('MainActivity', 'nothing would open the app'),
    ('SelectionService', 'the one-tap chip would never appear in any app'),
    ('StoreBridge', 'nothing could be bought in the app'),
    ('SealStore', 'a seal could never be redrawn after a scroll'),
    ('VerdictClient', 'the chip could never show a score'),
]
missing = []
for cls, cost in needed:
    hit = next((n for n, b in zip(dex, blobs) if ('com/liesbuster/app/' + cls).encode() in b), None)
    if hit:
        print("  ok   %-16s compiled in (%s)" % (cls, hit))
    else:
        print("  FAIL %-16s is NOT compiled in: %s" % (cls, cost))
        missing.append(cls)

# The manifest is what puts the app in other apps' share sheets and in the
# phone's accessibility list. It is read out of the bundle itself, so this
# answers about the manifest that shipped rather than the one in the source tree
# we hoped was included. A string is stored as UTF-8 in a bundle's manifest and
# as UTF-16 in a built APK's, so both are asked: a check that only knew one
# would report six failures on a manifest that is perfectly correct.
manifest = b''.join(z.read(n) for n in names if n.endswith('AndroidManifest.xml'))
declared = [
    (b'android.intent.action.SEND', 'the share sheet would have no entry'),
    (b'android.intent.action.SEND_MULTIPLE', 'a multi-item share would have no entry'),
    (b'android.intent.action.PROCESS_TEXT', 'the text-selection menu would have no entry'),
    (b'android.accessibilityservice.AccessibilityService', 'the chip service would never be bound'),
    (b'android.permission.BIND_ACCESSIBILITY_SERVICE', 'the chip service could be bound by anything'),
    (b'com.android.vending.BILLING', 'nothing could be bought in the app'),
]
if not manifest:
    print("  FAIL the bundle carries no manifest at all")
    missing.append('AndroidManifest.xml')
else:
    for needle, cost in declared:
        if needle in manifest or needle.decode().encode('utf-16-le') in manifest:
            print("  ok   manifest declares %s" % needle.decode())
        else:
            print("  FAIL manifest does not declare %s: %s" % (needle.decode(), cost))
            missing.append(needle.decode())

if 'base/assets/bridge.js' not in names:
    print("  FAIL the bundle carries no base/assets/bridge.js, so nothing could be bought in the app")
    missing.append('base/assets/bridge.js')
else:
    print("  ok   base/assets/bridge.js is inside the bundle")

# Every miss is printed before the build stops, so one build answers every
# question it can rather than the first one it happened to reach.
if missing:
    print("  %d thing(s) missing from this bundle" % len(missing))
    sys.exit(1)
PY
}

# --------------------------------------------- read a bundle already made ----
# The build ends by reading the bundle it just made. When that read says
# something is wrong, it has to be answerable in five seconds rather than by
# compiling for ten minutes again:
#
#     bash native/android/build-in-cloud.sh --check-only
if [ "${1:-}" = "--check-only" ]; then
  AAB="$HERE/app/build/outputs/bundle/release/app-release.aab"
  if [ ! -f "$AAB" ]; then
    echo "There is no bundle at $AAB yet, so there is nothing to read. Run this script without --check-only to build one." >&2
    exit 1
  fi
  say "Reading the bundle already on disk"
  if ! inspect_bundle "$AAB"; then
    echo "" >&2
    echo "The bundle on disk is not shippable. The reason is printed above." >&2
    exit 1
  fi
  OUT="$HOME/liesbuster-$(date +%Y%m%d-%H%M)-checked.aab"
  cp "$AAB" "$OUT"
  say "Done"
  echo "Bundle: $OUT"
  echo "Size:   $(du -h "$OUT" | cut -f1)"
  echo "SHA256: $(sha256sum "$OUT" | cut -d' ' -f1)"
  if command -v cloudshell >/dev/null 2>&1; then
    cloudshell download "$OUT" || echo "If nothing downloaded, open the Cloud Shell menu (⋮) → Download."
  else
    echo "Download with the Cloud Shell menu (⋮) → Download, choosing:"
    echo "  $OUT"
  fi
  exit 0
fi

# ---------------------------------------------------------------- toolchain
# The Android plugin needs Java 17 or newer, so an older Java counts as none.
NEEDS_JAVA=true
if command -v java >/dev/null 2>&1; then
  JAVA_MAJOR="$(java -version 2>&1 | awk -F'"' '/version/ {split($2, a, "."); print (a[1] == "1" ? a[2] : a[1])}' | head -1)"
  if [ -n "${JAVA_MAJOR:-}" ] && [ "$JAVA_MAJOR" -ge 17 ]; then
    NEEDS_JAVA=false
  fi
fi

if [ "$NEEDS_JAVA" = true ]; then
  say "Installing Java 17"
  sudo apt-get update -qq
  sudo apt-get install -y -qq openjdk-17-jdk-headless unzip >/dev/null
  if [ -d /usr/lib/jvm/java-17-openjdk-amd64 ]; then
    export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
  fi
fi

if [ ! -d "$SDK_DIR/cmdline-tools/latest" ]; then
  say "Installing the Android SDK"
  mkdir -p "$SDK_DIR"
  curl -fsSL https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -o /tmp/cmdline-tools.zip
  # sdkmanager only runs from cmdline-tools/latest, with source.properties beside
  # bin/ — so the whole unpacked folder is moved there, not just its contents.
  rm -rf "$SDK_DIR/cmdline-tools-tmp"
  unzip -oq /tmp/cmdline-tools.zip -d "$SDK_DIR/cmdline-tools-tmp"
  mkdir -p "$SDK_DIR/cmdline-tools"
  rm -rf "$SDK_DIR/cmdline-tools/latest"
  mv "$SDK_DIR/cmdline-tools-tmp/cmdline-tools" "$SDK_DIR/cmdline-tools/latest"
  rm -rf "$SDK_DIR/cmdline-tools-tmp"
fi
export JAVA_HOME="${JAVA_HOME:-$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")}"
export ANDROID_HOME="$SDK_DIR"
export ANDROID_SDK_ROOT="$SDK_DIR"
export PATH="$SDK_DIR/cmdline-tools/latest/bin:$SDK_DIR/platform-tools:$PATH"

if [ ! -d "$SDK_DIR/platforms/android-36" ]; then
  say "Accepting SDK licences and installing platform 36"
  yes | sdkmanager --licenses >/dev/null 2>&1 || true
  sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0" "build-tools;35.0.0" >/dev/null
fi

if [ ! -x "$GRADLE_DIR/bin/gradle" ]; then
  say "Installing Gradle $GRADLE_VERSION"
  curl -fsSL "https://services.gradle.org/distributions/gradle-$GRADLE_VERSION-bin.zip" -o /tmp/gradle.zip
  unzip -oq /tmp/gradle.zip -d "$HOME"
fi
export PATH="$GRADLE_DIR/bin:$PATH"

# --------------------------------------------------------------- upload key
# Play ties every future upload to this key. It lives in $HOME, which Cloud
# Shell keeps between sessions. The password is never printed: console output
# can be captured, shared or scrolled past a shoulder, so it is read back from
# its own file instead, which is the only place it is needed.
mkdir -p "$KEY_DIR"
# The key must never be created outside the home directory: that is the folder
# Cloud Shell keeps between sessions, and it is not part of the repository.
case "$KEY_DIR" in
  "$HOME"/*) ;;
  *)
    echo "ERROR: the upload key must live inside your Cloud Shell home directory." >&2
    exit 1
    ;;
esac
chmod 700 "$KEY_DIR"
KEYSTORE="$KEY_DIR/upload.jks"
PASSWORD_FILE="$KEY_DIR/password.txt"

if [ ! -f "$KEYSTORE" ]; then
  say "Creating the upload key"
  PASSWORD="$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-20)"
  keytool -genkeypair \
    -keystore "$KEYSTORE" \
    -alias upload \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$PASSWORD" -keypass "$PASSWORD" -storetype PKCS12 \
    -dname "CN=Lies Buster, O=Lies Buster, L=Brisbane, C=AU" >/dev/null 2>&1
  printf '%s' "$PASSWORD" > "$PASSWORD_FILE"
  chmod 600 "$KEYSTORE" "$PASSWORD_FILE"
  echo "Upload key created. Its password is saved in $PASSWORD_FILE, readable only by you."
  echo "Keep that folder: the password is never shown again, and every future version needs it."
fi

# The fingerprint Play already holds for this app's upload key. A bundle signed
# with any other key is refused at upload ("signed with the wrong key"), so the
# key in use is printed and checked on every build: a Cloud Shell home that did
# not keep the folder makes this script create a fresh key, and that key is not
# the one Play knows.
#
# This is the key in ~/liesbuster-keys as it stands after the upload key reset
# was completed in Play Console: the reset registered this keystore's
# certificate, so this is the key Play will accept from now on. It replaces the
# app's original upload key (E7:C2:…:4F:A6), which this folder no longer holds.
EXPECTED_SHA1="7E:31:B3:18:32:9B:DD:29:F5:A1:CB:76:71:96:99:C4:63:88:71:89"
KEY_SHA1="$(keytool -list -v -keystore "$KEYSTORE" -alias upload -storepass "$(cat "$PASSWORD_FILE")" 2>/dev/null \
  | awk -F'SHA1: ' '/SHA1:/ {print $2; exit}' | tr -d '[:space:]')"
echo "Upload key SHA1: ${KEY_SHA1:-unknown}"
if [ -n "$KEY_SHA1" ] && [ "$KEY_SHA1" != "$EXPECTED_SHA1" ]; then
  echo
  echo "WARNING: this is not the upload key Play has for Lies Buster." >&2
  echo "  Play expects: $EXPECTED_SHA1" >&2
  echo "  This key is:  $KEY_SHA1" >&2
  echo "  Play will refuse this bundle. Either put the original ~/liesbuster-keys" >&2
  echo "  folder back, or reset the upload key in Play Console →" >&2
  echo "  App integrity → Upload key certificate → Request upload key reset." >&2
  # The certificate Play's reset form asks for, written out here so it never has
  # to be produced by hand from a keystore whose password is in another file.
  # A certificate is public information: printing it is safe.
  CERT_FILE="$KEY_DIR/upload_certificate.pem"
  if keytool -export -rfc -keystore "$KEYSTORE" -alias upload \
       -storepass "$(cat "$PASSWORD_FILE")" -file "$CERT_FILE" >/dev/null 2>&1; then
    echo
    echo "  The certificate for the key you have now is saved at:" >&2
    echo "    $CERT_FILE" >&2
    echo "  Paste it into the reset form (it starts with -----BEGIN CERTIFICATE-----)." >&2
  fi
  echo
fi

export LB_KEYSTORE="$KEYSTORE"
export LB_STORE_PASSWORD="$(cat "$PASSWORD_FILE")"
export LB_KEY_ALIAS="upload"
export LB_KEY_PASSWORD="$LB_STORE_PASSWORD"

# ------------------------------------------------------------------- build
# Every upload to Play needs a version code higher than the last one, so the
# count is kept beside the key and stepped up on each run.
VERSION_FILE="$KEY_DIR/version.txt"
LAST_CODE=0
if [ -f "$VERSION_FILE" ]; then
  LAST_CODE="$(cat "$VERSION_FILE" 2>/dev/null || echo 0)"
fi
case "$LAST_CODE" in
  ''|*[!0-9]*) LAST_CODE=0 ;;
esac
# Play refuses any version code it already holds, and this counter lives in
# $HOME, which a fresh Cloud Shell session does not always keep. The clock is
# the one counter that cannot go backwards: seconds since 1970, still under
# Play's 2,100,000,000 ceiling until 2036, and always above whatever is already
# on the track even if this folder was wiped. So a rebuilt app can never be
# turned away for carrying a code Play has seen before.
CLOCK_CODE="$(date +%s)"
if [ "$CLOCK_CODE" -gt "$LAST_CODE" ]; then
  NEXT_CODE="$CLOCK_CODE"
else
  NEXT_CODE=$((LAST_CODE + 1))
fi
printf '%s' "$NEXT_CODE" > "$VERSION_FILE"
export LB_VERSION_NAME="1.0.$NEXT_CODE"
export LB_VERSION_CODE="$NEXT_CODE"
echo "Version: $LB_VERSION_NAME (code $NEXT_CODE)"

# --------------------------------------------------------------- pre-flight
# The same mechanical audit the iOS archive runs, on the same files: every
# source parsed, and every cross-file contract held — the manifest's share
# filters, the store product ids both shells sell, the bridge the page expects,
# the version rules above. Nothing is compiled until it is green, so a bundle
# that would crash on launch or be refused at upload is never produced.
if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: node is not installed, so the audit cannot run before building." >&2
  echo "       Run: sudo apt-get install -y nodejs" >&2
  exit 1
fi
say "Running the pre-flight audit"
if ! node "$HERE/../ios/tests/audit-all.mjs"; then
  echo
  echo "ERROR: the audit failed — nothing was built." >&2
  exit 1
fi

say "Building the release bundle"
# assets/ is not in the repository (bridge.js lives one level up, shared with
# the iOS shell), so it is created here before it is copied into.
mkdir -p "$HERE/app/src/main/assets"
cp "$HERE/../bridge.js" "$HERE/app/src/main/assets/bridge.js"
cd "$HERE"
gradle --no-daemon clean bundleRelease -q

AAB="$HERE/app/build/outputs/bundle/release/app-release.aab"

# A bundle whose activity was never compiled still installs, then closes the
# instant it is launched — exactly the "crashes on launch" a store tester
# reports. The bundle itself is read here, so a broken one is never shipped, and
# the reading prints what it found rather than a verdict about a tool.
say "Reading the bundle that was built"
if ! inspect_bundle "$AAB"; then
  echo "" >&2
  echo "ERROR: the bundle is not shippable — the reason is printed above." >&2
  exit 1
fi

OUT="$HOME/liesbuster-$(date +%Y%m%d-%H%M).aab"
cp "$AAB" "$OUT"

# --------------------------------------------------------------- test APK ----
# The same code, packaged to install straight on a phone: no Play review, no
# track, no rollout. It answers the one question an upload cannot — does the app
# open, and does a shared message reach the box — before another bundle is spent
# on a track. Signed with a throwaway debug key, so the Play copy must be
# uninstalled first (Android refuses a second app with the same name).
say "Building the installable test APK"
APK_OUT=""
# The debug build keeps one signing identity on this machine, so the APK it makes
# installs over the last one instead of being refused as a different app. That key
# is this machine's own, made in the home directory, never taken from the
# repository: a keystore committed beside its password lets anyone who can read
# the repository sign a build the phone accepts as an update.
if TEST_ENV="$("$HERE/ensure-test-key.sh")"; then
  . "$TEST_ENV"
else
  echo "WARNING: this machine's test key could not be prepared; the test APK will carry Gradle's own debug key." >&2
fi
if gradle --no-daemon assembleDebug -q; then
  APK_SRC="$HERE/app/build/outputs/apk/debug/app-debug.apk"
  if [ -f "$APK_SRC" ]; then
    APK_OUT="$HOME/liesbuster-$(date +%Y%m%d-%H%M)-test.apk"
    cp "$APK_SRC" "$APK_OUT"
  fi
else
  echo "WARNING: the test APK did not build. The release bundle above is unaffected." >&2
fi

say "Done"
echo "Bundle: $OUT"
echo "Size:   $(du -h "$OUT" | cut -f1)"
echo "SHA256: $(sha256sum "$OUT" | cut -d' ' -f1)"
echo
echo "Upload key (keep this — needed for every future version):"
echo "  keystore: $KEYSTORE"
echo "  password: saved in $PASSWORD_FILE (readable only by you, never printed)"
echo

if [ -n "$APK_OUT" ]; then
  echo "Test APK (install this first, on the phone):"
  echo "  $APK_OUT"
  echo "  Uninstall the Play copy of Lies Buster before installing it — Android"
  echo "  refuses two apps with the same name and a different signature."
  echo
fi

if command -v cloudshell >/dev/null 2>&1; then
  echo "Starting the downloads to your computer…"
  [ -n "$APK_OUT" ] && { cloudshell download "$APK_OUT" || echo "If the APK did not download, use the Cloud Shell menu (⋮) → Download."; }
  cloudshell download "$OUT" || echo "If nothing downloaded, open the Cloud Shell menu (⋮) → Download."
else
  echo "Download with the Cloud Shell menu (⋮) → Download, choosing:"
  [ -n "$APK_OUT" ] && echo "  $APK_OUT  (install on the phone first)"
  echo "  $OUT  (the Play bundle)"
fi