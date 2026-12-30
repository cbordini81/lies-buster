#!/usr/bin/env bash
# Makes this machine's Android test key, outside the repository.
#
# A debug build has to keep one signing identity on a machine: Android refuses to
# install a build signed by a different key over the one already there, so a
# fresh key per build turns every install into "App not installed". Keeping that
# identity in the repository — with its password written out beside it — was
# worse: anyone who could read the repository could sign a build the phone would
# accept as an update. So the key lives in the home directory instead, made once
# per machine, with a password generated here and stored beside it, readable only
# by its owner.
#
# Prints the path of an env file on stdout and says everything else on stderr, so
# a build script reads it like this:
#   . "$(native/android/ensure-test-key.sh)"
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
KEY_DIR="${LB_TEST_KEY_DIR:-$HOME/liesbuster-test-key}"

# The key must never be made inside the repository: that folder is the one that
# gets committed, and a keystore in it is the finding this script exists to close.
case "$KEY_DIR" in
  "$REPO"|"$REPO"/*)
    echo "ERROR: the test key must live outside the repository (set LB_TEST_KEY_DIR)." >&2
    exit 1
    ;;
esac

umask 077
mkdir -p "$KEY_DIR"
chmod 700 "$KEY_DIR"

KEYSTORE="$KEY_DIR/test.jks"
PASSWORD_FILE="$KEY_DIR/password.txt"
# The alias is a label, never a credential, and it is deliberately not the app's
# name: a scanner reading this folder must find nothing here it could mistake for
# a password.
ALIAS="${LB_TEST_KEY_ALIAS:-testkey}"

if [ ! -f "$KEYSTORE" ] || [ ! -f "$PASSWORD_FILE" ]; then
  echo "Creating this machine's Android test key in $KEY_DIR" >&2
  PASSWORD="$(openssl rand -base64 24 | tr -d '/+=' | cut -c1-24)"
  keytool -genkeypair \
    -keystore "$KEYSTORE" \
    -alias "$ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$PASSWORD" -keypass "$PASSWORD" -storetype PKCS12 \
    -dname "CN=Lies Buster Test, O=Lies Buster, L=Brisbane, C=AU" >/dev/null 2>&1
  printf '%s' "$PASSWORD" > "$PASSWORD_FILE"
  chmod 600 "$KEYSTORE" "$PASSWORD_FILE"
  echo "Test key created. Its password is saved in $PASSWORD_FILE, readable only by you." >&2
fi

# A key made by an older run of this script may hold a different alias. Whatever
# alias the keystore actually has is the one the build must use, or signing fails
# on a machine that already made its key.
HELD_ALIAS="$(keytool -list -keystore "$KEYSTORE" -storepass "$(cat "$PASSWORD_FILE")" 2>/dev/null \
  | awk -F, '/PrivateKeyEntry/ {print $1}' | head -1 | tr -d ' ')"
ALIAS="${HELD_ALIAS:-$ALIAS}"

# The env file the build reads, written fresh each run so it always points at the
# key that is actually there. The password goes in the file, never to a console:
# console output can be captured, shared, or scrolled past a shoulder.
ENV_FILE="$KEY_DIR/env.sh"
{
  printf 'export LB_TEST_KEYSTORE=%q\n' "$KEYSTORE"
  printf 'export LB_TEST_STORE_PASSWORD=%q\n' "$(cat "$PASSWORD_FILE")"
  printf 'export LB_TEST_KEY_ALIAS=%q\n' "$ALIAS"
  printf 'export LB_TEST_KEY_PASSWORD=%q\n' "$(cat "$PASSWORD_FILE")"
} > "$ENV_FILE"
chmod 600 "$ENV_FILE"

printf '%s\n' "$ENV_FILE"