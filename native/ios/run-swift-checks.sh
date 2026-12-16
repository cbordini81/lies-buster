#!/bin/bash
# Compiles and RUNS the shipped Swift decisions, on whatever machine is asking:
# a Mac at archive time, Linux in CI, a Linux pre-flight with the toolchain
# installed by install-swift-linux.sh.
#
#   bash native/ios/run-swift-checks.sh
#
# Exit codes, because the caller has to tell these apart:
#   0  every check passed
#   1  a check failed, or the file does not compile
#   2  there is no compiler at all — check-bridge.sh refuses to read that as a
#      pass, and says how to install one
set -uo pipefail
cd "$(dirname "$0")" || exit 2

DEST="${LB_SWIFT_HOME:-${XDG_CACHE_HOME:-$HOME/.cache}/liesbuster-swift}"
CACHE="$DEST/build"

# The compiler: PATH first (Xcode on a Mac), then the Linux cache.
SWIFTC="${SWIFTC:-}"
if [ -z "$SWIFTC" ]; then
  SWIFTC="$(xcrun --find swiftc 2>/dev/null || command -v swiftc || true)"
fi
if [ -z "$SWIFTC" ] && [ -x "$DEST/usr/bin/swiftc" ]; then SWIFTC="$DEST/usr/bin/swiftc"; fi
if [ -z "$SWIFTC" ]; then
  echo "  no Swift compiler — run: bash native/ios/install-swift-linux.sh" >&2
  exit 2
fi
if [ -d "$DEST/lib" ]; then
  export LD_LIBRARY_PATH="$DEST/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

# The two flags that make this work on a runner with several Xcodes installed:
# -sdk names the macOS SDK the selected toolchain should use, -target builds for
# that SDK's own version. Without them, a compiler that is not the one
# xcode-select points at stops with "unable to load standard library" before
# reading a line of the file.
FLAGS=(-O)
if [ "$(uname -s)" = "Darwin" ]; then
  SDK_PATH="$(xcrun --sdk macosx --show-sdk-path 2>/dev/null || true)"
  SDK_VER="$(xcrun --sdk macosx --show-sdk-version 2>/dev/null || true)"
  if [ -n "$SDK_PATH" ] && [ -n "$SDK_VER" ]; then
    FLAGS+=(-sdk "$SDK_PATH" -target "$(uname -m)-apple-macosx$SDK_VER")
  fi
fi

# One build per distinct source. The mutation panel runs the whole pre-flight
# once per injected fault, and recompiling for each would turn a one-minute gate
# into five without proving anything extra. A changed file changes the key, so a
# fault in the Swift is still compiled and still caught.
hash_of() { if command -v sha256sum >/dev/null 2>&1; then sha256sum; else shasum -a 256; fi; }
KEY="$(cat ShareHandoff.swift tests/ShareHandoffTests.swift; "$SWIFTC" --version 2>&1)"
KEY="$(printf '%s' "$KEY" | hash_of | cut -c1-16)"
BIN="$CACHE/$KEY/share-tests"

FAIL=0
if [ ! -x "$BIN" ]; then
  mkdir -p "$CACHE/$KEY"
  if ! "$SWIFTC" "${FLAGS[@]}" ShareHandoff.swift tests/ShareHandoffTests.swift -o "$BIN" 2>"$CACHE/$KEY/build.log"; then
    # The bare invocation, exactly as it was before -sdk/-target existed, so a
    # machine that built this yesterday still builds it today.
    if ! "$SWIFTC" -O ShareHandoff.swift tests/ShareHandoffTests.swift -o "$BIN" 2>>"$CACHE/$KEY/build.log"; then
      cat "$CACHE/$KEY/build.log" >&2
      echo "  FAIL  the Swift decisions do not compile" >&2
      FAIL=$((FAIL + 1))
    fi
  fi
fi

if [ "$FAIL" -eq 0 ]; then
  "$BIN" || FAIL=$((FAIL + 1))
fi

if [ "$FAIL" -gt 0 ]; then
  echo "  $FAIL check(s) failed." >&2
  exit 1
fi