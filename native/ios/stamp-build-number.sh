#!/bin/bash
#
# N13 — the build number Apple sees, stamped fresh on every build.
#
# Xcode has no way to derive one. CURRENT_PROJECT_VERSION is a fixed setting,
# and no build phase can change a build setting: the extensions are built and
# signed before the app's phases ever run. So a project that carries a fixed
# number ships that same number on every archive, and Apple refuses the second
# one at the very last step — "must be higher than the previously uploaded
# version" — after a successful archive and export. That reads like a signing or
# an Apple problem and is neither.
#
# The number is stamped into the finished plists instead, in two steps of one
# build, because a build phase CAN change a built product:
#
#   pre   before the embed phase copies the extensions into the app, stamp both
#         extension products. The embed phase re-signs them afterwards, so the
#         signature covers the stamped plist — nothing is re-signed by hand,
#         which is the trap that once shipped an extension iOS refused to
#         register.
#   post  stamp the app itself with the number the pre step chose, so the app
#         and both extensions carry the same build number.
#
# All three or none. A stamped app beside an unstamped extension is a mismatch
# iOS refuses, so any surprise at all leaves every number exactly as it was:
# the build still succeeds, and it is only the number that stays as before.
#
#     sh stamp-build-number.sh pre     (before the embed phase)
#     sh stamp-build-number.sh post    (after it)

set -euo pipefail

MARK="${TARGET_TEMP_DIR:-/tmp}/liesbuster-build-number"
BUILT="${BUILT_PRODUCTS_DIR:-}"
EXTS="ShareExtension.appex LiesBusterKeyboard.appex"

skip() {
  # The write must never be the thing that fails: this is the "carry on" path,
  # and a redirect into a directory that is not there aborts the script under
  # set -e, turning it into a broken build.
  printf 'skip' >"$MARK" 2>/dev/null || true
  echo "note: $1, so the build number is left as it is."
  exit 0
}

case "${1:-}" in
  pre)
    # Seconds since the epoch would do; the calendar form is readable in a
    # TestFlight build list, and it only ever grows.
    STAMP="$(date -u +%Y%m%d%H%M%S)"
    [ -n "$BUILT" ] || skip "the build has no products directory"
    # The note the second step reads lives in the target's own intermediates
    # directory. Xcode normally makes that before the first phase, but nothing
    # here may depend on it: the directory is made, or the step stands down
    # rather than failing a build that would otherwise succeed.
    mkdir -p "$(dirname "$MARK")" 2>/dev/null || skip "no place to record the number"
    for ext in $EXTS; do
      [ -f "${BUILT}/${ext}/Info.plist" ] || skip "${ext} is not in this build"
    done
    for ext in $EXTS; do
      plutil -replace CFBundleVersion -string "$STAMP" "${BUILT}/${ext}/Info.plist" \
        || skip "${ext} could not be stamped"
    done
    printf '%s' "$STAMP" > "$MARK"
    echo "Build number ${STAMP}, stamped on both extensions."
    ;;
  post)
    [ -s "$MARK" ] || skip "the pre step left no number"
    STAMP="$(cat "$MARK")"
    [ "$STAMP" != "skip" ] || exit 0
    PLIST="${TARGET_BUILD_DIR:-}/${INFOPLIST_PATH:-}"
    [ -f "$PLIST" ] || skip "the app has no processed Info.plist"
    plutil -replace CFBundleVersion -string "$STAMP" "$PLIST" || skip "the app's Info.plist could not be stamped"
    echo "The app carries build number ${STAMP}."
    ;;
  *)
    echo "usage: stamp-build-number.sh pre|post" >&2
    exit 1
    ;;
esac