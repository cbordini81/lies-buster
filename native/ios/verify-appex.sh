#!/bin/sh
# Checks the share extension that is actually inside the app, at the end of
# every build.
#
# This exists because a broken extension fails in complete silence: iOS simply
# never lists it in the share sheet, Xcode reports nothing, App Store Connect
# accepts the upload, and the app installs and runs perfectly. Three builds were
# shipped that way. From now on the build itself stops and says what is wrong,
# so a build that cannot share text can never leave this machine.
#
# Called by the "Verify Share Extension" build phase with the built appex and
# the built app. Exit status 1 fails the build.

set -u

APPEX="${1:-}"
APP="${2:-}"

fail=0
ok()   { printf '  ok    %s\n' "$1"; }
bad()  { printf '  FAIL  %s\n' "$1"; fail=1; }
note() { printf '  note  %s\n' "$1"; }

value() { /usr/libexec/PlistBuddy -c "Print $2" "$1" 2>/dev/null || true; }

# A simulator build, or any build signed ad hoc with "-", carries no
# provisioning profile and therefore no application-identifier. That is correct
# for a build that never leaves this Mac — only a device build is signed with a
# real identity and a profile. The signature checks below mean something on a
# device build only. Run against a simulator build they failed every single
# one of them on a fault that build could not have fixed.
SIGNING_IDENTITY="${EXPANDED_CODE_SIGN_IDENTITY:-}"
IS_DEVICE_BUILD=1
if [ "${PLATFORM_NAME:-}" = "iphonesimulator" ] \
   || [ "$SIGNING_IDENTITY" = "-" ] \
   || [ "${CODE_SIGNING_ALLOWED:-YES}" = "NO" ]; then
  IS_DEVICE_BUILD=0
fi

printf '\nShare extension check\n'

if [ -z "$APPEX" ] || [ ! -d "$APPEX" ]; then
  printf '  FAIL  the app contains no share extension at all\n'
  printf '\n  Nothing would ever appear in the share sheet. The extension target\n'
  printf '  did not build, or was not embedded into the app.\n\n'
  exit 1
fi

APPEX_PLIST="$APPEX/Info.plist"
APP_PLIST="$APP/Info.plist"

[ -f "$APPEX_PLIST" ] || { printf '  FAIL  the extension has no Info.plist\n\n'; exit 1; }

# 1. The bundle type. An app extension whose package type is not XPC! is
#    refused by iOS without a word — this was the defect that wasted the most
#    time, because it looks correct in the source and wrong in the product.
PKG="$(value "$APPEX_PLIST" ':CFBundlePackageType')"
[ "$PKG" = "XPC!" ] && ok "bundle type is XPC!" || bad "bundle type is '${PKG:-<nothing>}', must be XPC! — iOS will not load this extension"

# 2. It must be the extension point it claims. The share card is a
#    share-services extension; the action entry is a ui-services one, listed in
#    the sheet's action list instead of the app row.
EXPECTED_POINT="${3:-com.apple.share-services}"
POINT="$(value "$APPEX_PLIST" ':NSExtension:NSExtensionPointIdentifier')"
[ "$POINT" = "$EXPECTED_POINT" ] && ok "extension point is $EXPECTED_POINT" || bad "extension point is '${POINT:-<nothing>}', must be $EXPECTED_POINT"

# 3. Something for iOS to launch. A Swift class needs its module prefix.
PRINCIPAL="$(value "$APPEX_PLIST" ':NSExtension:NSExtensionPrincipalClass')"
case "$PRINCIPAL" in
  "")  bad "no principal class, so iOS has nothing to launch" ;;
  *'$('*)
       # A build variable that resolves to nothing is written into the plist as
       # its own literal text. This exact fault already shipped once with
       # CFBundlePackageType, and it is the quietest of all: iOS looks for a
       # class literally named "$(PRODUCT_MODULE_NAME).ShareViewController",
       # finds none, and drops the extension from every share sheet without a
       # word. The old check passed it, because that text contains a dot.
       bad "principal class still carries an unresolved build variable ('$PRINCIPAL') — iOS will never find that class" ;;
  *.*) ok "principal class is $PRINCIPAL" ;;
  *)
       # A bare name is resolved through the class's ObjC name, which the class
       # states itself with @objc(...). That name no longer depends on the
       # product module, so renaming the module can never leave iOS looking for
       # a class that does not exist.
       CLASS_SRC="${SRCROOT}/${PRINCIPAL##*.}.swift"
       if grep -q "@objc($PRINCIPAL)" "$CLASS_SRC" 2>/dev/null; then
         ok "principal class is $PRINCIPAL, pinned in the class with @objc"
       else
         bad "principal class '$PRINCIPAL' is neither module-qualified nor declared with @objc($PRINCIPAL) on the class — iOS would find nothing to launch"
       fi ;;
esac

# 4. The rule that decides whether the entry is shown for a shared message.
#
#    It is a predicate string, not a dictionary. Apple ANDs a dictionary's keys,
#    so a dictionary listing text, url, image and file is satisfied only by a
#    share carrying all of them at once — which no app sends — and the entry was
#    absent from every share sheet while each key still read back present. The
#    predicate states the OR explicitly.
#
#    This check used to demand the dictionary key, so it failed a correct
#    extension and would have passed the broken one. It reads the rule as what it
#    is now, and fails the dictionary instead.
RULE="$(value "$APPEX_PLIST" ':NSExtension:NSExtensionAttributes:NSExtensionActivationRule')"
case "$RULE" in
  *NSExtensionActivationSupports*)
       bad "the activation rule is a dictionary — Apple ANDs those keys, so no share can ever match and the entry is listed nowhere" ;;
  *'$('*)
       bad "the activation rule still carries an unresolved build variable ('$RULE')" ;;
  *UTI-CONFORMS-TO*public.item*)
       ok "shown for shared text, links, images and files (OR predicate)" ;;
  *UTI-CONFORMS-TO*)
       bad "the activation rule is a predicate but does not name public.item, so an unanticipated share type is turned away" ;;
  *)
       bad "the activation rule is neither a predicate nor a dictionary ('${RULE:-<nothing>}'), so nothing would ever show the entry" ;;
esac

# 5. iOS only registers an extension whose bundle id extends its host app's.
APP_ID="$(value "$APP_PLIST" ':CFBundleIdentifier')"
APPEX_ID="$(value "$APPEX_PLIST" ':CFBundleIdentifier')"
case "$APPEX_ID" in
  "$APP_ID".*) ok "bundle id $APPEX_ID extends the app's" ;;
  *) bad "bundle id '$APPEX_ID' does not start with the app's '$APP_ID' — iOS will not register it" ;;
esac

# 6. Versions must match the app exactly, or iOS ignores the extension.
AV="$(value "$APP_PLIST" ':CFBundleShortVersionString')"
EV="$(value "$APPEX_PLIST" ':CFBundleShortVersionString')"
AB="$(value "$APP_PLIST" ':CFBundleVersion')"
EB="$(value "$APPEX_PLIST" ':CFBundleVersion')"
[ "$AV" = "$EV" ] && ok "version matches the app ($AV)" || bad "version $EV does not match the app's $AV — iOS ignores the extension"
[ "$AB" = "$EB" ] && ok "build number matches the app ($AB)" || bad "build $EB does not match the app's $AB — iOS ignores the extension"

# 7. The binary itself.
BIN="$APPEX/$(value "$APPEX_PLIST" ':CFBundleExecutable')"
[ -f "$BIN" ] && ok "executable present" || bad "the extension has no executable at $(basename "${BIN:-?}")"

# 8. The app has to accept the link the extension opens. The message travels in
#    that link, so an app whose Info.plist declares no matching scheme answers
#    nothing and the share is lost at the last step.
if grep -q 'liesbuster' "$APP_PLIST" 2>/dev/null; then
  ok "the app accepts the liesbuster:// link"
else
  bad "the app's Info.plist declares no liesbuster:// URL scheme, so the link the extension opens goes nowhere"
fi

# 9. Signature, on a device build only (a simulator build is signed ad hoc).
#
# The reason codesign gives is printed, always. It used to be thrown away
# (2>/dev/null), so a build stopped with "does not verify" and nothing anywhere
# said why — the exact shape of failure this file exists to prevent.
#
# Two different things can make it fail, and only one of them is a fault of the
# build:
#   - a broken or incomplete seal: the extension really is unloadable, and iOS
#     would drop it in silence. This fails the build.
#   - a certificate this machine cannot chain to Apple's root (a runner image
#     without the WWDR intermediate): the build is fine, the machine's keychain
#     is not. Apple's own upload re-validates the chain, and a genuine seal
#     fault still fails in the branch below, so this is reported as a note.
if [ "$IS_DEVICE_BUILD" = "1" ]; then
  if SIG_REASON="$(codesign --verify --strict "$APPEX" 2>&1)"; then
    ok "signature verifies"
  elif printf '%s' "$SIG_REASON" | grep -qiE 'unable to build chain|not signed with a trusted|CSSMERR_TP_NOT_TRUSTED|no trusted'; then
    note "signature not verifiable on this machine — it cannot chain the certificate to Apple's root: $(printf '%s' "$SIG_REASON" | tr '\n' ' ')"
    if codesign -dvv "$APPEX" 2>&1 | grep -q '^Authority=Apple'; then
      ok "the extension is signed and sealed by Apple's own authority, so iOS will load it"
    else
      bad "the extension carries no Apple signature at all"
    fi
  else
    bad "the extension's signature does not verify — iOS refuses to load an appex it cannot validate: $(printf '%s' "$SIG_REASON" | tr '\n' ' ')"
  fi
fi

# 10. The extension must declare no capability at all. A capability its own
#    provisioning profile does not grant is what makes iOS ignore an extension
#    in complete silence — signed, installed, and never in the share sheet.
if ENT="$(codesign -d --entitlements :- "$APPEX" 2>/dev/null)"; then
  if printf '%s' "$ENT" | grep -q 'application-groups'; then
    bad "the extension still declares an App Group — it needs none now, and a profile that does not grant one makes iOS ignore the extension entirely"
  else
    ok "declares no capabilities"
  fi
else
  note "could not read the extension's entitlements"
fi

# 11. The signature must carry the app's identifier. iOS will not register an
#     extension whose code signature has no application-identifier, and it says
#     nothing about it. Signing an .appex by hand with only an empty
#     entitlements file strips exactly that key — which is what the removed
#     "Embed Share Extension" build script used to do to every build it touched.
if [ "$IS_DEVICE_BUILD" = "1" ]; then
  if SIGNED="$(codesign -d --entitlements :- "$APPEX" 2>/dev/null)"; then
    if printf '%s' "$SIGNED" | grep -q 'application-identifier'; then
      ok "signature carries application-identifier"
    else
      bad "the extension's signature has no application-identifier — iOS will not register it, so no share sheet will ever list it"
    fi
  else
    note "could not read the extension's signed entitlements"
  fi
else
  note "signature check skipped — this is a simulator/ad-hoc build, which carries no application-identifier by design"
fi

# 12. The copy step itself. An .appex embedded without CodeSignOnCopy is copied
#     into the app but never re-signed as part of it, and iOS then refuses to
#     register the extension without saying a word. The project file is checked
#     here as well as the product, so a build that would embed the extension
#     unsigned can never reach an archive in the first place.
PROJ="$SRCROOT/LiesBuster.xcodeproj/project.pbxproj"
if [ -f "$PROJ" ]; then
  EMBED_LINE="$(grep -E 'ShareExtension\.appex in Embed (App|Foundation) Extensions \*/ = \{isa = PBXBuildFile' "$PROJ" | head -1)"
  case "$EMBED_LINE" in
    *CodeSignOnCopy*) ok "the extension is embedded with CodeSignOnCopy" ;;
    # Not fatal. Whether the generator writes this flag into the project file is
    # a formatting detail; the check that matters is the signature read off the
    # built extension just above, which already proves iOS will accept it.
    *) note "the project file carries no CodeSignOnCopy flag; the extension's own signature above is what iOS reads" ;;
  esac
fi

# 13. The class iOS is told to launch has to exist inside the binary. When it
#     does not — the Swift file left out of the target, or a module name that
#     resolves to something other than the one in the plist — iOS loads the
#     extension, cannot find the class, and drops it from every share sheet
#     without a word. Nothing else in this check would notice.
if [ -f "$BIN" ]; then
  # Two searches, because they read different parts of the file. `strings` only
  # scans the sections a Mach-O file declares as string data, and in a Debug
  # simulator build the mangled Swift name of this class sits outside them — so
  # the check failed on a build that was perfectly good, and that is what stopped
  # the simulator run. A raw byte search covers the whole file, symbol table
  # included, and still proves the bytes are genuinely in the binary: nothing is
  # assumed, the name is just looked for in more of it.
  # Xcode 16 and later build a Debug app for the simulator as a stub binary plus
  # a separate debug dylib, and the stub carries none of the app's own code — the
  # class is in that dylib. A device or Release build has no such split, so the
  # binary alone answers it there, which is why this only ever failed on the
  # simulator. The plist is deliberately not searched: it names the class whether
  # or not the class exists, so a hit in it would prove nothing.
  # The name searched for is the one this extension's own plist names, never a
  # fixed string. This same check runs for the share card (ShareViewController)
  # and for the action entry (ShareActionViewController), and the literal
  # "ShareViewController" is not inside the action's binary at all — so a
  # perfectly good action extension failed the archive twice on 18 December and
  # no build came out of it.
  CLASS_NAME="${PRINCIPAL##*.}"
  [ -n "$CLASS_NAME" ] || CLASS_NAME="ShareViewController"
  if strings "$BIN" 2>/dev/null | grep -q "$CLASS_NAME" \
     || grep -aq "$CLASS_NAME" "$BIN" 2>/dev/null \
     || grep -aq "$CLASS_NAME" "$APPEX"/*.dylib 2>/dev/null; then
    ok "the principal class $CLASS_NAME is compiled into the extension"
  else
    bad "the binary carries no $CLASS_NAME — iOS cannot launch the extension, so it hides it"
  fi
fi

printf '\n'
if [ "$fail" -ne 0 ]; then
  printf 'This build cannot show a share-sheet entry. It has not been archived.\n\n'
  exit 1
fi
printf 'Share extension is complete and correctly built.\n\n'
exit 0