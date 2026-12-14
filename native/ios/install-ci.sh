#!/bin/bash
# Puts the iOS build workflow where GitHub looks for it.
#
# WHY THIS SCRIPT EXISTS
# The Base44 editor refuses to create or edit anything under .github/workflows/:
# the GitHub app that syncs this app to a repository is not granted the
# `workflows` permission, so the file cannot be written from the builder at all.
# That is why the workflow has been sitting in native/ios/ instead of running.
#
# This copies it into place on a machine that has the repository checked out.
# It writes ONE file and commits nothing: review the diff, then commit and push
# yourself.
#
#   bash native/ios/install-ci.sh
#
# Run it from the repository root (the folder that contains .git and native/).

set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
SOURCE="$HERE/ios-workflow.yml"
TARGET_DIR="$REPO/.github/workflows"
TARGET="$TARGET_DIR/ios.yml"

if [ ! -d "$REPO/.git" ]; then
  echo "This is not a git checkout: $REPO has no .git folder." >&2
  echo "Clone the repository first, then run this script from inside it." >&2
  exit 1
fi

if [ ! -f "$SOURCE" ]; then
  echo "The workflow is missing: $SOURCE" >&2
  exit 1
fi

mkdir -p "$TARGET_DIR"
cp "$SOURCE" "$TARGET"

echo "Wrote $TARGET"
echo
echo "Next, in the repository:"
echo "  git add .github/workflows/ios.yml"
echo "  git commit -m \"Add the iOS build workflow\""
echo "  git push"
echo
echo "Then open the repository's Actions tab and press \"iOS build\" > Run workflow."
echo "The build needs these repository secrets (Settings > Secrets and variables > Actions):"
echo "  APPLE_ID, APPLE_APP_PASSWORD, APPLE_TEAM_ID, APPLE_ASC_KEY, APPLE_ASC_KEY_ID, APPLE_P8_KEY"
echo
echo "The workflow runs the same pre-flight the archive does (check-bridge.sh),"
echo "so a fault stops it in the first minute instead of at the upload."