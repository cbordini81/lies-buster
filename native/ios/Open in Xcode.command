#!/bin/bash
#
# Double-click this file in Finder to open the iPhone app in Xcode.
# It creates the Xcode project (which is generated, not stored) and opens it.
# Nothing to type.

cd "$(dirname "$0")" || exit 1

say() { osascript -e "display alert \"Lies Buster\" message \"$1\" as critical" >/dev/null 2>&1; }

if ! command -v xcodegen >/dev/null 2>&1; then
  say "One thing is missing: xcodegen. Open Terminal once and run: brew install xcodegen"
  exit 1
fi

if ! xcodegen generate; then
  say "The project could not be created. Send Base the text in this window."
  exit 1
fi

open LiesBuster.xcodeproj