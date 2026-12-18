#!/bin/bash
# Lies Buster — double-click this file.
#
# It builds the app and puts it on TestFlight. Nothing to type.
# The first time, right-click it and choose Open instead of double-clicking,
# so macOS lets it run.

cd "$(dirname "$0")" || exit 1

clear
echo "Building Lies Buster. This takes about twenty minutes."
echo "Leave this window open — it closes itself when the build is on TestFlight."
echo

bash native/ios/archive-and-upload.sh

echo
echo "That is the end of the build. Press return to close this window."
read
