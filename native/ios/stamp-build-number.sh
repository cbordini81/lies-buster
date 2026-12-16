#!/bin/bash
#
# N13 — the build number Apple sees, chosen once per build and carried by all
# three bundles.
#
# Xcode has no way to derive one. CURRENT_PROJECT_VERSION is a fixed setting, so
# a project that carries a fixed number ships that same number on every archive
# from Xcode, and Apple refuses the second one at the very last step — "must be
# higher than the previously uploaded version" — after a successful archive and
# export. That reads like a signing or an Apple problem and is neither.
#
# A build phase cannot change a build setting either, so the number is stamped
# into the finished plists. WHERE it is stamped decides whether the build is
# valid, and a build on Apple's own hardware is what settled that:
#
#   The first design stamped both extensions from the app target's own early
#   phase. That phase runs AFTER the extensions have been built and signed, and
#   the embed phase copies a signed .appex into the app without re-signing it.
#   So the finished app carried an extension whose Info.plist no longer matched
#   its seal, and codesign said so exactly: "invalid Info.plist (plist or
#   signature have been modified)". iOS refuses to load an appex it cannot
#   validate, and it refuses in silence — the entry would simply never appear in
#   a share sheet.
#
# So each extension stamps ITSELF, from its own target, where script phases run
# before that target's CodeSign. The signature then covers the stamped plist,
# and the embed copy carries both.
#
# One number for all three bundles, because a stamped app beside a differently
# numbered extension is refused as well. The first extension of the build picks
# it and records it; the second extension and the app read that record; the app
# clears it, so the next build picks a fresh number.
#
#     sh stamp-build-number.sh ext     (inside each extension target)
#     sh stamp-build-number.sh app     (inside the app target)
#
# A surprise at any point leaves the number exactly as it was and lets the build
# continue: the number is not worth failing a build over, and verify-appex.sh
# compares all three afterwards and says so if they disagree.

set -euo pipefail

# Shared by every target of one build (OBJROOT is a project-level setting) and
# outside the repository, so nothing here can be committed by accident.
MARK="${OBJROOT:-${TARGET_TEMP_DIR:-/tmp}}/.liesbuster-build-number"

skip() {
  # The "carry on" path, so it must never be the thing that fails: a redirect
  # into a directory that is not there aborts the script under set -e.
  echo "note: $1, so the build number is left as it is."
  exit 0
}

stamp_plist() {
  plutil -replace CFBundleVersion -string "$2" "$1" || skip "$3 could not be stamped"
}

case "${1:-}" in
  ext)
    # The first extension of the build chooses; the second one reads. A record
    # left behind by a build that never finished is older than an hour, and its
    # number has already been spent, so it is replaced rather than reused.
    if [ -f "$MARK" ] && [ -n "$(find "$MARK" -mmin -60 2>/dev/null)" ]; then
      STAMP="$(cat "$MARK")"
    else
      STAMP="$(date -u +%Y%m%d%H%M%S)"
      mkdir -p "$(dirname "$MARK")" 2>/dev/null || skip "there is no place to record the number"
      printf '%s' "$STAMP" >"$MARK" || skip "the number could not be recorded"
    fi
    PLIST="${TARGET_BUILD_DIR:-}/${INFOPLIST_PATH:-}"
    [ -f "$PLIST" ] || skip "the extension has no processed Info.plist"
    stamp_plist "$PLIST" "$STAMP" "the extension"
    echo "Extension build number ${STAMP}."
    ;;
  app)
    if [ -f "$MARK" ]; then
      STAMP="$(cat "$MARK")"
    else
      STAMP="$(date -u +%Y%m%d%H%M%S)"
    fi
    PLIST="${TARGET_BUILD_DIR:-}/${INFOPLIST_PATH:-}"
    [ -f "$PLIST" ] || skip "the app has no processed Info.plist"
    stamp_plist "$PLIST" "$STAMP" "the app"
    rm -f "$MARK" 2>/dev/null || true
    echo "The app carries build number ${STAMP}."
    ;;
  *)
    echo "usage: stamp-build-number.sh ext|app" >&2
    exit 1
    ;;
esac