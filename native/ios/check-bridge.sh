#!/bin/bash
# Source-level cross-checks for the native shell.
#
# Every check here answers one question that a reading of the files cannot:
# does a call have something on the other end of it? The two faults that shipped
# in 4.4 were exactly this shape — a page posting a share message that no handler
# registered, and an activation rule that covered fewer item types than the apps
# people share from actually send. The first is caught here; the second needs a
# build on a phone, which is what liesbuster://diag reports on.
#
# Check 8 goes further than reading: it RUNS the share path (tests/share-flow.test.mjs).
#
# Run by archive-and-upload.sh before archiving, so a build fails here instead of
# reaching a phone and looking broken. Run it by hand any time: bash check-bridge.sh
cd "$(dirname "$0")" || exit 1

FAIL=0
ok()   { printf '  ok   %s\n' "$1"; }
fail() { printf '  FAIL %s\n' "$1"; FAIL=$((FAIL + 1)); }
# A stage this machine cannot run. Never counted as a pass, never counted as a
# failure: it is named, so nobody can mistake a missing compiler for a green
# result, and the same stage still runs on the machine that has the tool.
skip() { printf '  skip %s\n' "$1"; }

echo "Native cross-checks"

# 1. Every message the injected scripts post to must have a registered handler.
#    A postMessage to a name nobody registered is silently dropped by WebKit, so
#    the button looks alive and does nothing.
for name in $(grep -o 'messageHandlers\.[A-Za-z]*' App.swift | sed 's/.*\.//' | sort -u); do
  if grep -q "controller.add(self, name: \"$name\")" App.swift; then
    ok "handler '$name' is registered"
  else
    fail "the page posts to '$name' but nothing registers that handler"
  fi
done

# 2. Every bridge global the web app waits for must actually be defined by the
#    app's injected scripts, or the web feature quietly falls back to nothing.
for global in LiesBusterStore LiesBusterShare; do
  if grep -q "window\.$global =" App.swift; then
    ok "window.$global is defined for the page"
  else
    fail "the web app checks window.$global but the app never defines it"
  fi
done

# 3. The link the extension opens must be a scheme the app declares, or iOS has
#    nowhere to deliver it and the share is lost.
# The link is built in ShareHandoff.swift, which both bundles compile, so the
# scheme is read from the one place that defines it.
SCHEME=$(sed -n 's/.*let base = "\([A-Za-z][A-Za-z0-9+.-]*\):\/\/.*/\1/p' ShareHandoff.swift | head -n 1)
if [ -n "$SCHEME" ] && grep -q "<string>$SCHEME</string>" LiesBuster-Info.plist; then
  ok "the extension opens '$SCHEME://', which the app declares"
else
  fail "the extension opens '${SCHEME:-no scheme}' but the app does not declare it"
fi

# 3b. The extension must have a way to open the app that actually works.
#     Apple's documentation for NSExtensionContext.open states that only a Today
#     widget may ask the system to open its containing app with it. Called from a
#     share extension it returns false, the app never comes forward, the sheet
#     closes and the message is gone — and the call itself looks perfectly
#     correct in the file, which is why this went unnoticed. The responder chain
#     reaches the UIApplication the extension runs inside, and that does open it.
if grep -q 'context\.open(' ShareViewController.swift || grep -q 'extensionContext?\.open' ShareViewController.swift; then
  fail "the extension tries to launch the app with extensionContext.open, which cannot work from a share extension"
elif grep -q 'as? UIApplication' ShareViewController.swift && grep -q 'application\.open(url' ShareViewController.swift; then
  ok "the extension opens the app through the responder chain"
else
  fail "the extension has no working way to launch the app, so a share would end in silence"
fi

# 4. The extension must be the app's own bundle id plus .ShareExtension, or iOS
#    refuses to attach it to the app.
APP_ID=$(grep -o 'PRODUCT_BUNDLE_IDENTIFIER: [^ ]*' project.yml | awk 'NR==1 {print $2}')
EXT_ID=$(grep -o 'PRODUCT_BUNDLE_IDENTIFIER: [^ ]*' project.yml | awk 'NR==2 {print $2}')
if [ -n "$APP_ID" ] && [ "$EXT_ID" = "$APP_ID.ShareExtension" ]; then
  ok "the extension belongs to the app ($EXT_ID)"
else
  fail "the extension id '$EXT_ID' is not '$APP_ID.ShareExtension'"
fi

# 5. The activation rule must say the same thing in the project and in the
#    extension's plist. project.yml wins when the project is generated, but the
#    plist is what ships if either is edited alone.
# A dictionary is the fault itself. Apple ANDs a dictionary's keys, so a rule
# naming text, a URL, a page, an image and a file is satisfied only by a single
# share carrying all five at once. The entry then appears in NO share sheet, from
# no app, while every key still reads back present and correct — which is exactly
# how this shipped broken for months with a green pre-flight.
if grep -q 'NSExtensionActivationSupports[A-Za-z]*' ShareExtension-Info.plist project.yml; then
  fail "an activation rule is still a dictionary — Apple ANDs those keys, so no share can ever match"
else
  ok "neither activation rule is a dictionary"
fi
# The OR has to be stated, in both places: the plist is what ships, project.yml
# is what regenerates it.
if grep -q 'UTI-CONFORMS-TO' ShareExtension-Info.plist && grep -q 'UTI-CONFORMS-TO' project.yml; then
  ok "both carry the OR predicate over the item types"
else
  fail "the OR predicate is missing from the plist or from project.yml"
fi
if grep -q '"public.item"' ShareExtension-Info.plist; then
  ok "the predicate accepts any type at all (public.item)"
else
  fail "the predicate has no root type, so an unanticipated share drops the entry"
fi
if grep -q 'attributedContentText' ShareExtension-Info.plist; then
  ok "a share whose words are in the item itself is accepted"
else
  fail "the rule ignores attributedContentText, so a forwarded message with no attachment never appears"
fi

# 6. The store products must match between the app and the web code, or a
#    purchase asks for a product the store does not have.
APP_PRODUCTS=$(grep -o 'com\.liesbuster\.premium\.[a-z]*' App.swift | sort -u)
WEB_PRODUCTS=$(grep -o 'com\.liesbuster\.premium\.[a-z]*' ../../src/lib/iap.js | sort -u)
if [ -n "$APP_PRODUCTS" ] && [ "$APP_PRODUCTS" = "$WEB_PRODUCTS" ]; then
  ok "store product ids match the web app"
else
  fail "store product ids differ between App.swift and src/lib/iap.js"
fi

# 7. No version may be written into a plist by hand: a hardcoded 1.0 beside a
#    project at 4.5 is a version mismatch, and a mismatched extension is dropped
#    by iOS without a word.
for plist in LiesBuster-Info.plist ShareExtension-Info.plist; do
  if grep -q '\$(MARKETING_VERSION)' "$plist" && grep -q '\$(CURRENT_PROJECT_VERSION)' "$plist"; then
    ok "$plist takes its version from the build"
  else
    fail "$plist does not take its version from the build"
  fi
done

# 8. The share path itself, executed rather than read. The injected scripts are
#    run against a fake web view, the link the extension builds is encoded as
#    Swift encodes it and parsed as Foundation parses it, the activation rule is
#    evaluated against the payloads real apps send, and the extension's control
#    flow is traced in order. Every fault this feature has shipped read perfectly
#    in the source and failed on the phone, so a build stops here unless the path
#    actually runs.
if ! command -v node >/dev/null 2>&1; then
  fail "node is not installed, so the share path cannot be executed before building — run: brew install node"
else
  SHARE_LOG="$(mktemp)"
  # The transcript runs one real message through every stage in order, so a stage
  # that passes alone but not in sequence is caught here.
  # share-failure-modes names one variable per check: every way a share can fail
  # that the other suites do not already reach.
  for suite in tests/entry-routes.test.mjs tests/ios-deep-check.mjs tests/share-coverage.test.mjs tests/project-graph.test.mjs tests/share-flow.test.mjs tests/share-e2e.test.mjs tests/end-to-end-transcript.mjs tests/share-failure-modes.test.mjs tests/selection-chip.test.mjs; do
    if node "$suite" > "$SHARE_LOG" 2>&1; then
      # A suite marks a check PASS or ok; both are a check that ran.
      RAN="$(grep -cE '(PASS|ok  )' "$SHARE_LOG")"
      # A suite that reports no checks ran nothing, and a suite that runs nothing
      # proves nothing — while still exiting 0. Counting was decoration before:
      # the number was printed and never looked at, so a suite whose reads all
      # came back empty would have passed this gate in silence.
      if [ "$RAN" -eq 0 ]; then
        cat "$SHARE_LOG"
        fail "$suite reports 0 executed checks — it proved nothing"
      else
        ok "$suite passes ($RAN executed checks)"
      fi
    else
      cat "$SHARE_LOG"
      fail "$suite fails — see the failures above"
    fi
  done
  rm -f "$SHARE_LOG"
fi

# 9. The two share decisions, compiled and run in Swift. The rule that decides
#    whether iOS lists the entry, and the link that carries the message, are
#    executed here rather than read. ShareHandoff.swift is the file both bundles
#    compile, so what passes is what ships, and the rule is held against the
#    extension's own plist key by key.
SWIFTC="$(xcrun --find swiftc 2>/dev/null || command -v swiftc || true)"
if [ -z "$SWIFTC" ]; then
  # Apple's compiler exists only on macOS. This script runs in two places: on the
  # build machine (Linux, no compiler, where the share path is proven by the two
  # Node suites above) and on the Mac, invoked by archive-and-upload.sh right
  # before the archive. On the Mac a missing swiftc means a broken toolchain and
  # must stop the build; anywhere else the stage is simply unavailable, and
  # saying so plainly is not the same thing as passing it. It is never silent.
  if [ "$(uname -s)" = "Darwin" ]; then
    fail "no swiftc on this Mac, so the share decisions cannot be executed — install the Xcode command line tools"
  else
    skip "the Swift share decisions run on macOS at archive time; no compiler on $(uname -s)"
  fi
else
  SWIFT_DIR="$(mktemp -d)"
  # The compiler is told which SDK to build against, and the deployment target is
  # taken from that SDK's own version. Left to itself, swiftc builds for whatever
  # version of macOS it happens to be running on — and when the installed Xcode is
  # older than the machine's own macOS, it then asks for a standard library that
  # toolchain does not have: "unable to load standard library for target
  # 'arm64-apple-macosx15.0'". That is a fault of the machine, not of the code, and
  # it stopped a build in which every real check had already passed.
  SWIFT_SDK_VERSION="$(xcrun --sdk macosx --show-sdk-version 2>/dev/null || true)"
  SWIFT_TARGET=""
  if [ -n "$SWIFT_SDK_VERSION" ]; then
    SWIFT_TARGET="-target $(uname -m)-apple-macosx${SWIFT_SDK_VERSION}"
  fi
  # Unquoted on purpose: two arguments when the SDK version was read, and nothing
  # at all when it was not, which leaves the old behaviour in place.
  if "$SWIFTC" -O $SWIFT_TARGET ShareHandoff.swift tests/ShareHandoffTests.swift -o "$SWIFT_DIR/share-tests" 2>"$SWIFT_DIR/build.log" \
     && "$SWIFT_DIR/share-tests" > "$SWIFT_DIR/run.log" 2>&1; then
    ok "share decisions executed in Swift ($(grep -c 'PASS' "$SWIFT_DIR/run.log") checks)"
  else
    cat "$SWIFT_DIR/build.log" "$SWIFT_DIR/run.log" 2>/dev/null
    fail "the Swift share checks fail — see the failures above"
  fi
  rm -rf "$SWIFT_DIR"
fi

# 10. Every Swift file parses. The Apple-only ones cannot be type-checked here —
#     they import UIKit and XCTest's UI classes, which no non-Apple toolchain
#     has — but a syntax fault in them would otherwise surface only on a Mac, at
#     archive time, as a failed build. Parsing catches that in a second.
if [ -n "$SWIFTC" ]; then
  PARSE_FAIL=0
  for f in *.swift; do
    if ! "$SWIFTC" -parse "$f" >/dev/null 2>&1; then
      fail "$f does not parse"
      PARSE_FAIL=1
    fi
  done
  [ "$PARSE_FAIL" -eq 0 ] && ok "every Swift file parses ($(ls *.swift | wc -l | tr -d ' ') files)"
fi

# 11. Every path that produces a build stamps a fresh build number, and the CI
#     workflow archives the version project.yml declares.
#
#     Two faults lived here, and neither could be seen until a phone was holding
#     the wrong build. iOS caches which extensions an app has, keyed by the app's
#     version, so a build number that repeats can leave a device showing the
#     previous build's share sheet entry. And the workflow carried its own
#     "4.3" while project.yml said 4.5, so the one build nobody watches archived
#     a version App Store Connect refuses as older than the one already on sale.
for script in archive-and-upload.sh build-and-verify.sh run-in-simulator.sh; do
  # The number may be passed inline or held in BUILD_NUMBER; either is fine.
  # What is not fine is a number that repeats, or one rounded to the minute.
  if ! grep -qE 'CURRENT_PROJECT_VERSION="(\$\(date|\$BUILD_NUMBER)' "$script"; then
    fail "$script builds without a fresh CURRENT_PROJECT_VERSION"
  elif ! grep -q 'date +%Y%m%d%H%M%S' "$script"; then
    fail "$script stamps a build number that is not unique to the second"
  elif grep -q 'date +%Y%m%d%H%M"' "$script"; then
    fail "$script rounds its build number to the minute, so two builds can share one"
  else
    ok "$script stamps a build number unique to the second"
  fi
done
if grep -qE 'CURRENT_PROJECT_VERSION="(\$\(date|\$BUILD_NUMBER)' ios-workflow.yml &&
   grep -q 'date +%Y%m%d%H%M%S' ios-workflow.yml; then
  ok "the CI workflow stamps a build number unique to the second"
else
  fail "the CI workflow builds without a fresh CURRENT_PROJECT_VERSION"
fi
if grep -q 'MARKETING_VERSION="\$(sed -n' ios-workflow.yml; then
  ok "the CI workflow archives the version project.yml declares"
else
  fail "the CI workflow carries its own marketing version, which is how 4.3 shipped beside 4.5"
fi
if grep -q 'bash check-bridge.sh' ios-workflow.yml; then
  ok "the CI workflow runs the pre-flight before it archives"
else
  fail "the CI workflow archives without running the pre-flight, so the Swift is never executed there"
fi
if grep -q 'NSExtensionActivationSupportsText' ios-workflow.yml; then
  fail "the CI workflow still demands the dictionary rule that hides the entry from every share sheet"
else
  ok "the CI workflow checks for the predicate, not the dictionary"
fi

# Every file the builds are made of, parsed and cross-checked: property lists and
# entitlements through plistlib, XML through ElementTree, the shell scripts
# through bash -n, the JavaScript through node --check, the source files brace-
# balanced with their strings and comments removed. A structural fault stops the
# archive here rather than shipping.
if ! command -v node >/dev/null 2>&1; then
  fail "node is not installed, so the file audit cannot run before building — run: brew install node"
else
  AUDIT_LOG="$(mktemp)"
  if node tests/audit-all.mjs > "$AUDIT_LOG" 2>&1; then
    ok "every file parses and every contract holds — $(grep -E 'files, .* assertions' "$AUDIT_LOG" | tail -1)"
  else
    grep -E '^FAIL|✗|files, .* assertions' "$AUDIT_LOG" || cat "$AUDIT_LOG"
    fail "the file audit failed — see the failures above"
  fi
  rm -f "$AUDIT_LOG"
fi

echo
if [ "$FAIL" -gt 0 ]; then
  echo "$FAIL check(s) failed. Nothing was built."
  exit 1
fi
echo "All native checks passed."