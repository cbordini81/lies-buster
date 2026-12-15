#!/bin/bash
# Everything, in one run, on your Mac, with nothing uploaded.
#
#     cd native/ios
#     bash prove.sh
#
# It runs the whole chain and prints one verdict at the end: the source checks,
# the share path executed in Node, the share decisions executed in Swift, the
# full file audit, and then the simulator — Safari, the share sheet, and tapping
# "Lies Buster" in it. No TestFlight, no archive, nothing touched on the phone.
#
# The transcript is also written to build/proof.txt, so it can be pasted back.
set -uo pipefail
cd "$(dirname "$0")" || exit 1

mkdir -p build
LOG="$PWD/build/proof.txt"
: > "$LOG"

# The project is generated before anything reads it. The checks read it to decide
# whether the keyboard and the share extension are embedded, so a copy that is
# older than project.yml would be reported here as a fault of the app — when what
# it is is an artifact that has not been rebuilt. Missing xcodegen is not fatal:
# the simulator stage generates it itself, and a Mac without it says so there.
command -v xcodegen >/dev/null 2>&1 && xcodegen generate >/dev/null 2>&1 || true

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
run() {
  # Every stage is run and recorded, and its own verdict is what counts: a stage
  # that fails is not hidden by the ones after it.
  printf '\n===== %s =====\n' "$1" | tee -a "$LOG"
  shift
  local out status
  out="$(mktemp)"
  "$@" > "$out" 2>&1
  status=$?
  cat "$out" | tee -a "$LOG"
  if [ "$status" -ne 0 ]; then
    FAILED=$((FAILED + 1))
  fi
  # A stage that could not run is NOT a stage that passed. The simulator stage
  # prints "skipped:" when Xcode, xcodegen or a simulator runtime is missing, and
  # it used to exit 0 — so a Mac that never asked iOS anything still ended on
  # "Every stage passed". Counted here, and said out loud in the verdict.
  if grep -qi 'skipped:' "$out"; then
    SKIPPED=$((SKIPPED + 1))
  fi
  rm -f "$out"
  return 0
}

FAILED=0
SKIPPED=0
printf 'Lies Buster — mechanical proof\n%s\n' "$(date)" | tee -a "$LOG"

run "1. Source cross-checks (handlers, bridge, scheme, bundle ids, rule, versions, share path, Swift decisions, parse, file audit)" \
  bash check-bridge.sh

run "2. The share decisions, compiled and executed in Swift" bash -c '
  # A Mac without the Xcode command line tools has no swiftc. That is a stage
  # that could not run, not a stage that failed: reported as a failure, the
  # verdict read "1 stage failed" on a machine where the share code had not been
  # looked at even once — the same misreading this harness exists to prevent.
  if ! command -v swiftc >/dev/null 2>&1; then
    echo "  skipped: swiftc is not installed, so the Swift share decisions were not run."
    echo "           Install the Xcode command line tools (xcode-select --install), then run this again."
    exit 0
  fi
  swiftc -O ShareHandoff.swift tests/ShareHandoffTests.swift -o /tmp/lb-share-tests && /tmp/lb-share-tests'

run "3. The share sheet, asked of iOS in the simulator" bash run-share-sheet-test.sh

say "Verdict"
if [ "$FAILED" -gt 0 ]; then
  printf '\033[31m%d stage(s) failed.\033[0m Nothing was uploaded.\n' "$FAILED" | tee -a "$LOG"
  if [ "$SKIPPED" -gt 0 ]; then
    printf '\033[33m%d stage(s) could not run on this Mac either.\033[0m\n' "$SKIPPED" | tee -a "$LOG"
  fi
  printf 'Transcript: %s\n' "$LOG"
  exit 1
fi
# The sheet itself is the one thing no reading of the code can settle, so a run
# where iOS was never asked is an incomplete proof, not a green one.
if [ "$SKIPPED" -gt 0 ]; then
  printf '\033[33m%d stage(s) could not run on this Mac.\033[0m The proof is INCOMPLETE — see the skipped line above.\n' "$SKIPPED" | tee -a "$LOG"
  printf 'Transcript: %s\n' "$LOG"
  exit 1
fi
printf '\033[32mEvery stage passed, and the simulator answered the share sheet.\033[0m\n' | tee -a "$LOG"
printf 'Transcript: %s\n' "$LOG"