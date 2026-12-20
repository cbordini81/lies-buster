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
  # keyboard-and-dismiss is N14–N16: the keyboard's primary button on a received
  # message, the step nobody was told, and the share sheet's constraint order and
  # its watchdog after a dismissal. Each one read perfectly in the source and
  # failed on the phone, so it is executed here like the rest.
  for suite in tests/entry-routes.test.mjs tests/ios-deep-check.mjs tests/share-coverage.test.mjs tests/project-graph.test.mjs tests/share-flow.test.mjs tests/share-e2e.test.mjs tests/end-to-end-transcript.mjs tests/share-failure-modes.test.mjs tests/selection-chip.test.mjs tests/keyboard-and-dismiss.test.mjs tests/share-harness.test.mjs tests/native-app.test.mjs; do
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
# A compiler, from Xcode on a Mac or from install-swift-linux.sh on Linux.
#
# This stage used to skip on Linux, on the reasoning that Apple's compiler only
# exists on macOS. That reasoning was wrong about the code: ShareHandoff.swift
# and its tests import nothing but Foundation, so a stock Linux toolchain
# compiles and runs them — which is how this stage now runs on every machine, in
# about three seconds. It skipped because no compiler had been installed, and a
# skip that reads like a pass is how a gate stops meaning anything. So: no
# compiler is a FAILURE, with the one command that fixes it, and LB_SKIP_SWIFT=1
# is the only way to stand the stage down — it then says so, loudly, every time.
SWIFTC="$(xcrun --find swiftc 2>/dev/null || command -v swiftc || true)"
SWIFT_DEST="${LB_SWIFT_HOME:-${XDG_CACHE_HOME:-$HOME/.cache}/liesbuster-swift}"
if [ -z "$SWIFTC" ] && [ -x "$SWIFT_DEST/usr/bin/swiftc" ]; then
  SWIFTC="$SWIFT_DEST/usr/bin/swiftc"
fi
# The library path is exported further down, AFTER any fetch. Set here it was
# read before a toolchain installed by this very run had a lib directory, so
# stages 10 and 10b started a compiler that could not load libncurses — which
# surfaces as "every Swift file does not parse" on the one run that had just
# installed the compiler successfully.
SWIFT_SDK_PATH="$(xcrun --sdk macosx --show-sdk-path 2>/dev/null || true)"
SWIFT_SDK_VERSION="$(xcrun --sdk macosx --show-sdk-version 2>/dev/null || true)"

# No compiler: on Linux it is a one-time download, not a decision to hand to a
# person, so this fetches it and carries on. LB_NO_SWIFT_FETCH=1 stops that (an
# offline or air-gapped machine), and then the stage fails with the command that
# would fix it — never a skip.
if [ -z "$SWIFTC" ] && [ "$(uname -s)" = "Linux" ] && [ -z "${LB_NO_SWIFT_FETCH:-}" ]; then
  printf '  .... no Swift compiler — fetching one (one time, about 1 GB)\n'
  if bash install-swift-linux.sh >/tmp/lb-swift-install.log 2>&1 && [ -x "$SWIFT_DEST/usr/bin/swiftc" ]; then
    SWIFTC="$SWIFT_DEST/usr/bin/swiftc"
  else
    tail -3 /tmp/lb-swift-install.log 2>/dev/null
  fi
fi

# The Linux toolchain keeps its own libraries outside the system's, and the
# driver needs them to start at all. Resolved here so a compiler that was just
# fetched is as usable as one that was already installed.
if [ -d "$SWIFT_DEST/lib" ]; then
  export LD_LIBRARY_PATH="$SWIFT_DEST/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

if [ -z "$SWIFTC" ] && [ -n "${LB_SKIP_SWIFT:-}" ]; then
  skip "the Swift decisions were stood down by LB_SKIP_SWIFT=1 — this build did NOT execute them"
elif [ -z "$SWIFTC" ]; then
  fail "no Swift compiler, so the share decisions cannot be executed — run: bash native/ios/install-swift-linux.sh"
else
  SWIFT_LOG="$(mktemp)"
  if bash run-swift-checks.sh > "$SWIFT_LOG" 2>&1; then
    ok "share decisions executed in Swift ($(grep -c 'PASS' "$SWIFT_LOG") checks)"
  else
    cat "$SWIFT_LOG"
    fail "the Swift share checks fail — see the failures above"
  fi
  rm -f "$SWIFT_LOG"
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

  # 10b. The watchdog's own guard, compiled and run.
  #
  # N16 was a guard that asked one question where it needed three, so a sheet
  # already dismissing itself could have its button rewritten. The line is lifted
  # OUT of the shipped file and compiled as written, so what runs is the shipped
  # characters rather than a second copy of them: change the guard in
  # ShareViewController.swift and this compiles the change.
  GUARD_LINE="$(sed -n 's/^\( *guard let self = self, self\.isOpening.*\)$/\1/p' ShareViewController.swift | head -n 1)"
  if [ -z "$GUARD_LINE" ]; then
    fail "the watchdog's three-part guard (N16) is not in ShareViewController.swift"
  else
    HARNESS_DIR="$(mktemp -d)"
    cat > "$HARNESS_DIR/probe.swift" <<PROBE
import Foundation

// The only surface the guard touches, declared so the shipped line compiles
// unchanged. Everything the guard asks about is a real property of this probe.
final class Probe {
    var isOpening = true
    var onScreen = true
    var finished = false
    var isOnScreen: Bool { onScreen }
    var hasFinished: Bool { finished }
    var spoke = false
    func tick() {
        { [weak self] in
            $GUARD_LINE
            self.spoke = true
        }()
    }
}

// The five states a share can be in when the five-second timer fires, and what
// each one must do. The last two are the faults N16 fixed.
let states: [(String, Bool, Bool, Bool, Bool)] = [
    ("still opening, on screen", true, true, false, true),
    ("handed over", true, true, true, false),
    ("dismissed by the host", true, false, false, false),
    ("nothing in flight", false, true, false, false),
    ("cancelled and dismissed", false, false, true, false),
]

var wrong = 0
for (name, opening, onScreen, finished, expected) in states {
    let p = Probe()
    p.isOpening = opening
    p.onScreen = onScreen
    p.finished = finished
    p.tick()
    let good = p.spoke == expected
    if !good { wrong += 1 }
    print("  " + (good ? "PASS" : "FAIL") + "  " + name + ": speaks=" + String(p.spoke) + " expected=" + String(expected))
}
print(wrong == 0 ? "the shipped guard behaves in all " + String(states.count) + " states"
                 : String(wrong) + " state(s) wrong")
exit(wrong == 0 ? 0 : 1)
PROBE
    # The same two flags check 9 uses, for the same reason: a toolchain that is
    # not the one xcode-select points at finds no standard library and stops
    # before reading the line. And a machine whose toolchain cannot build for its
    # own SDK is named as a skip, never counted as a pass.
    PROBE_FLAGS=""
    if [ -n "${SWIFT_SDK_PATH:-}" ] && [ -n "${SWIFT_SDK_VERSION:-}" ]; then
      PROBE_FLAGS="-sdk $SWIFT_SDK_PATH -target $(uname -m)-apple-macosx$SWIFT_SDK_VERSION"
    fi
    if "$SWIFTC" $PROBE_FLAGS "$HARNESS_DIR/probe.swift" -o "$HARNESS_DIR/probe" >"$HARNESS_DIR/build.log" 2>&1 &&
       "$HARNESS_DIR/probe" >"$HARNESS_DIR/run.log" 2>&1; then
      ok "the shipped watchdog guard compiles and behaves — $(grep -c PASS "$HARNESS_DIR/run.log") of $(grep -cE 'PASS|FAIL' "$HARNESS_DIR/run.log") states"
    elif grep -q 'unable to load standard library' "$HARNESS_DIR/build.log"; then
      skip "this machine's Swift toolchain cannot load its own standard library, so the shipped guard cannot be executed here — the archive still compiles it"
    else
      cat "$HARNESS_DIR/build.log" "$HARNESS_DIR/run.log" 2>/dev/null
      fail "the shipped watchdog guard does not behave (N16)"
    fi
    rm -rf "$HARNESS_DIR"
  fi
else
  skip "the shipped watchdog guard was not executed — no Swift compiler (stage 9 reports it)"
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
# The local Mac script had the same fault in its own copy: its "4.7" sat beside
# project.yml's, so bumping the version would have archived the old number and
# been refused at upload — after the whole build.
if grep -qE 'MARKETING_VERSION="[0-9]' archive-and-upload.sh; then
  fail "archive-and-upload.sh carries its own marketing version instead of reading project.yml"
elif grep -q 'MARKETING_VERSION:.*project.yml' archive-and-upload.sh; then
  ok "archive-and-upload.sh archives the version project.yml declares"
else
  fail "archive-and-upload.sh does not read the marketing version from project.yml"
fi

# The Xcode project is a build artifact, and it had drifted: project.yml grew the
# keyboard target while the committed project still described two, so Xcode
# opened on that copy archived an app with no keyboard — and the check that looks
# for one failed twenty minutes later, on a build that was already wrong.
if [ -f LiesBuster.xcodeproj/project.pbxproj ]; then
  MISSING_TARGETS=""
  for declared in $(awk '/^targets:/{f=1;next} f&&/^[^ ]/{f=0} f&&/^  [A-Za-z][A-Za-z0-9_]*:/{gsub(/[: ]/,"");print}' project.yml); do
    # The share host is exempt on purpose. It exists only for the simulator run,
    # which regenerates the project before it builds, and it sits in no archiving
    # scheme — so a committed project without it can never archive the wrong app,
    # which is the drift this check exists to catch.
    if [ "$declared" = "ShareHarness" ]; then continue; fi
    grep -q "name = $declared;" LiesBuster.xcodeproj/project.pbxproj || MISSING_TARGETS="$MISSING_TARGETS $declared"
  done
  if [ -n "$MISSING_TARGETS" ]; then
    fail "the committed Xcode project has no$MISSING_TARGETS target, so it is out of date with project.yml. Run 'xcodegen generate' and commit the result."
  else
    ok "the Xcode project carries every target project.yml declares"
  fi
fi
if grep -q 'bash check-bridge.sh' ios-workflow.yml; then
  ok "the CI workflow runs the pre-flight before it archives"
else
  fail "the CI workflow archives without running the pre-flight, so the Swift is never executed there"
fi

# 11b. A gate that cannot stop the build is not a gate.
#
# The Mac archive path calls this script and then carries on to archive. Without
# `set -e`, a failed check prints "Nothing was built" and the archive proceeds
# anyway — every check above becomes a comment. It is one line, and it is the
# line that decides whether anything else here means anything.
if grep -q '^set -euo pipefail' archive-and-upload.sh && grep -q 'bash check-bridge.sh' archive-and-upload.sh; then
  ok "the archive stops when the pre-flight fails (set -euo pipefail)"
else
  fail "archive-and-upload.sh runs the pre-flight without set -e, so a failed check would not stop the archive"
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

# The frame itself, as its own gate: how it launches, what it does with a link,
# what it does when iOS kills the page, the offline screen, the launch image and
# the keyboard bundle's own identity. These were the parts of the shell no suite
# had ever looked at, and six real faults were found in them (N3–N7, N9 in
# native/KNOWN-ISSUES.md). It fails the archive rather than shipping them again.
if command -v node >/dev/null 2>&1; then
  FRAME_LOG="$(mktemp)"
  if node tests/frame-fixes.test.mjs > "$FRAME_LOG" 2>&1; then
    ok "the frame holds — $(grep -E '^  [0-9]+ checks' "$FRAME_LOG" | tail -1 | sed 's/^ *//')"
  else
    grep -E '^FAIL|^  FAILED' "$FRAME_LOG" || cat "$FRAME_LOG"
    fail "a frame check failed — the archive would ship it (see native/KNOWN-ISSUES.md)"
  fi
  rm -f "$FRAME_LOG"
fi

# 8c. The whole app, audited here and not only in CI.
#
# This script grew up around the share path, so it read the Swift and the
# extension and never once looked at the web app they wrap. The app audit parses
# every frontend file, every backend function, every entity and every workflow;
# the copy audit checks that every string the code asks for exists and every link
# lands on a route. Both were green when run by hand, and the Mac archive path —
# archive-and-upload.sh, which calls this script and nothing else — never invoked
# either of them. A build could be archived with a broken import, a page reachable
# from nowhere or an entity open to the world while this script printed "All
# native checks passed". They run here now, and an audit that reports nothing is
# a failure, not a pass.
if ! command -v node >/dev/null 2>&1; then
  fail "node is not installed, so the app cannot be audited before building"
elif [ ! -d ../../node_modules ]; then
  # The whole-app audit parses every frontend file with @babel/parser and checks
  # each package import against node_modules. On a fresh download of this
  # repository neither exists, so the audit cannot run at all and used to report
  # the app broken — "Cannot find module '@babel/parser'" — over a build that had
  # nothing wrong with it. It is the WEB app's audit, not the shell's: every
  # native check above and below still runs, and the archive still reads the
  # finished .ipa. Named here, never silent, and one command away.
  skip "the whole-app audit needs the web app's packages — run: npm install (in the folder above native/)"
else
  APP_LOG="$(mktemp)"
  if node ../../scripts/audit-app.mjs > "$APP_LOG" 2>&1; then
    APP_N="$(sed -n 's/.*, \([0-9][0-9]*\) assertions.*/\1/p' "$APP_LOG" | tail -1)"
    if [ -z "$APP_N" ] || [ "$APP_N" -eq 0 ] || ! grep -q 'The whole app passes' "$APP_LOG"; then
      cat "$APP_LOG"
      fail "the app audit ran but proved nothing — it reported ${APP_N:-no} assertions"
    else
      ok "the whole app passes its audit ($APP_N assertions across $(grep -c '^PASS' "$APP_LOG") sections)"
    fi
  else
    grep -E '^FAIL|✗|sections,' "$APP_LOG" || cat "$APP_LOG"
    fail "the app audit fails — see the failures above"
  fi
  rm -f "$APP_LOG"

  COPY_LOG="$(mktemp)"
  if node ../../scripts/audit-copy-and-links.mjs > "$COPY_LOG" 2>&1; then
    COPY_N="$(sed -n 's/^ *\([0-9][0-9]*\) source files read.*/\1/p' "$COPY_LOG" | tail -1)"
    if [ -z "$COPY_N" ] || [ "$COPY_N" -eq 0 ] || ! grep -q 'every link lands on a route' "$COPY_LOG"; then
      cat "$COPY_LOG"
      fail "the copy audit ran but read ${COPY_N:-no} files — it proved nothing"
    else
      ok "every string the code asks for exists and every link lands ($(grep -E '^ +[0-9]+ t\(' "$COPY_LOG" | tail -1 | sed 's/^ *//'))"
    fi
  else
    grep -E '✗|problem' "$COPY_LOG" || cat "$COPY_LOG"
    fail "the copy and link audit fails — see the failures above"
  fi
  rm -f "$COPY_LOG"
fi

# 8d. No string may offer a platform something that platform cannot do.
#
# The shell loads the same web bundle the website does, so every string in src/
# can reach an iPhone. This feature has already shipped copy telling an iPhone to
# long-press a message and tap a chip only Android has, and it read perfectly in
# the source. The audit names every line that does it without an Android gate.
# Run from the repository root, because it resolves src/ from where it starts.
if ! command -v node >/dev/null 2>&1; then
  fail "node is not installed, so the promise audit cannot run before building — run: brew install node"
else
  PROMISE_LOG="$(mktemp)"
  if ( cd ../.. && node scripts/audit-ios-promises.mjs ) > "$PROMISE_LOG" 2>&1; then
    ok "no string offers a platform a feature it does not have"
  else
    grep -E 'FAIL|promise something' "$PROMISE_LOG" || cat "$PROMISE_LOG"
    fail "a string offers a feature its platform does not have — see the lines above"
  fi
  rm -f "$PROMISE_LOG"
fi

# 8e. Nothing may sit on disk that no build ever runs.
#
# A suite or an audit that is never invoked is worse than none at all: it reads
# like coverage and proves nothing. Each file must be named by one of the three
# things that actually run tests — this script, the CI workflow, or the runner
# that walks every suite — or be a module imported by a suite that is. The same
# rule holds for the audits under scripts/.
ORPHANS=0
for f in tests/*.mjs; do
  base="$(basename "$f")"
  grep -qF "$base" check-bridge.sh && continue
  grep -qF "$base" tests/mechanical-check.mjs && continue
  grep -rqF "$base" ios-workflow.yml ../../.github/workflows/ 2>/dev/null && continue
  grep -lF "from './$base'" tests/*.mjs >/dev/null 2>&1 && continue
  fail "tests/$base is on disk but no build runs it — it proves nothing"
  ORPHANS=$((ORPHANS + 1))
done
for f in ../../scripts/audit-*.mjs; do
  base="$(basename "$f")"
  grep -qF "$base" check-bridge.sh && continue
  fail "scripts/$base is never run before a build"
  ORPHANS=$((ORPHANS + 1))
done
if [ "$ORPHANS" -eq 0 ]; then
  ok "every suite and every audit on disk is run by a build"
fi

# Two checks sharing one label make the log ambiguous: a reader cannot tell which
# of them the line came from, and a later edit can silently overwrite one.
DUPES="$(grep -o 'ok "[^"]*"' check-bridge.sh | sort | uniq -d)"
if [ -n "$DUPES" ]; then
  fail "two checks share one label, so the log cannot say which passed: $DUPES"
else
  ok "every check label is unique"
fi

# 12. The upload must name fastlane by its installed path, and the retry must
#     fire for a job that was dropped before it ever started.
#
#     Read off the live runs, not guessed. Run 25 archived, exported and then
#     failed at the upload: Homebrew had installed fastlane under its own ruby
#     and warned that an older fastlane in ruby 3.3's gem bin comes first on
#     PATH; the shadowed copy ran, printed its update banner and exited 1, so
#     the upload never began. Runs 23, 24 and 26 never ran a single step — they
#     were cancelled while queued — and the rescue job tested cancelled(), which
#     does not report that case, so it was skipped and nothing retried.
for f in ios-workflow.yml ../../.github/workflows/ios.yml archive-and-upload.sh; do
  [ -f "$f" ] || continue
  if grep -qE '^[[:space:]]*fastlane pilot' "$f"; then
    fail "$f calls 'fastlane' by bare name, which an older copy on PATH shadows"
  elif grep -q 'brew --prefix fastlane' "$f"; then
    ok "$f names fastlane by its installed path"
  else
    fail "$f never resolves fastlane by path before uploading"
  fi
  # A file-wide grep is not enough. This workflow resolves fastlane twice — once
  # in the archive job, once in the upload job — so one resolution anywhere in
  # the file satisfied the check above even after the other job's line was gone.
  # That job then invoked a name PATH decides, which is the run-25 fault again in
  # half the file, and the pre-flight stayed green through it. Each call site is
  # held to its own resolution here.
  if grep -qF '"$FL_BIN/fastlane"' "$f" && ! grep -qF 'FL_BIN="$(brew --prefix fastlane' "$f"; then
    fail "$f invokes \$FL_BIN/fastlane but never resolves FL_BIN from brew's own prefix"
  elif grep -qF '"$FL"' "$f" && ! grep -qF 'FL="$(brew --prefix fastlane' "$f"; then
    fail "$f invokes \$FL but never resolves FL from brew's own prefix"
  else
    ok "$f resolves each fastlane call site by path, not by name"
  fi
done
for f in ios-workflow.yml ../../.github/workflows/ios.yml; do
  [ -f "$f" ] || continue
  if grep -q "if: cancelled() && inputs.runner" "$f"; then
    fail "$f retries only on cancelled(), which skips a job dropped while queued"
  elif grep -q "needs.testflight.result != 'success'" "$f"; then
    ok "$f retries whenever the build did not succeed"
  else
    fail "$f has no retry that survives a job cancelled while queued"
  fi
done

# 8b. The gates must be able to fail. Every check above is a reading of the
#     source, and a reading that asserts the wrong thing — or nothing at all,
#     because its search came back empty — still prints "ok". This takes the real
#     tree, puts one fault this app has actually shipped into it at a time, and
#     requires a gate to go red. Two holes were found the first time it ran: a
#     fastlane call site whose path resolution could be deleted while the file
#     still passed, and a page left imported but mounted by no route. Both are
#     closed above and in scripts/audit-app.mjs, and both are re-proved here.
#     LB_MUTATION_AUDIT stops the mirrored pre-flight from running this again.
if [ -z "$LB_MUTATION_AUDIT" ]; then
  if ! command -v node >/dev/null 2>&1; then
    fail "node is not installed, so the gates cannot be proved able to fail"
  else
    # Two panels, because the app and the shell fail for different reasons and
    # a fault in one must never be able to hide a fault in the other.
    for panel in tests/mutation-audit.mjs tests/mutation-audit-app.mjs; do
      # The app panel mirrors audit-app.mjs, which cannot run without
      # node_modules: its control would be red for that reason alone and it would
      # report a hole in the gates that is not there.
      if [ "$panel" = "tests/mutation-audit-app.mjs" ] && [ ! -d ../../node_modules ]; then
        skip "$panel needs the web app's packages — run: npm install"
        continue
      fi
      MUT_LOG="$(mktemp)"
      if node "$panel" > "$MUT_LOG" 2>&1; then
        ok "$panel: the gates catch every injected fault — $(grep -E 'faults injected' "$MUT_LOG" | tail -1 | sed 's/^ *//')"
      else
        grep -E 'MISSED|NOT CAUGHT|BROKEN|CONTROL|faults injected|survived' "$MUT_LOG" || cat "$MUT_LOG"
        fail "a real fault passed every gate — the suite has a hole, see native/ios/$panel"
      fi
      rm -f "$MUT_LOG"
    done
  fi
fi

echo
if [ "$FAIL" -gt 0 ]; then
  echo "$FAIL check(s) failed. Nothing was built."
  exit 1
fi
echo "All native checks passed."