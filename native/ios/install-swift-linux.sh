#!/bin/bash
# Puts a Swift toolchain where the pre-flight looks for one, on Linux.
#
# The share decisions and the watchdog guard are compiled and EXECUTED, not read
# (check-bridge.sh, stages 9 and 10b). On a Mac that costs nothing: Xcode ships
# the compiler. On Linux there is none by default, so the stage used to print
# "skip" there — which meant those assertions ran only at archive time, on the
# one machine that already had Xcode. That was never a property of the code:
# nothing under test imports more than Foundation, so a stock Linux toolchain
# compiles and runs it. It simply had to be installed.
#
# No root and no system packages: the official tarball is unpacked into a cache
# directory, and the one library the images lack (libncurses, which the Swift
# driver links) is satisfied with a symlink to the libtinfo that is already
# there — the same code under its other name.
#
#   bash native/ios/install-swift-linux.sh
set -euo pipefail

# Named SWIFT_VER, not VERSION: /etc/os-release is sourced below and defines its
# own VERSION="13 (trixie)". That overwrote this one, and the download URL was
# built with a space and a bracket in it — curl rejected it, so the toolchain
# never installed and the two stages that actually execute the share decisions
# reported "no compiler" on every Linux run.
SWIFT_VER="${SWIFT_VERSION:-6.4.4}"
DEST="${LB_SWIFT_HOME:-${XDG_CACHE_HOME:-$HOME/.cache}/liesbuster-swift}"

say() { printf '  %s\n' "$1"; }
# Does this compiler actually start? The driver needs libncurses on Linux, so a
# file that exists is not the same thing as a toolchain that works.
works() { LD_LIBRARY_PATH="$DEST/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" "$1" --version >/dev/null 2>&1; }

if command -v swiftc >/dev/null 2>&1 && swiftc --version >/dev/null 2>&1; then
  say "a compiler is already on PATH: $(command -v swiftc)"
  exit 0
fi
if [ -x "$DEST/usr/bin/swiftc" ] && works "$DEST/usr/bin/swiftc"; then
  say "toolchain already installed: $DEST/usr/bin/swiftc"
  exit 0
fi

if [ "$(uname -s)" != "Linux" ]; then
  echo "  this installer is for Linux — macOS gets swiftc from Xcode" >&2
  exit 1
fi

# Which official build runs here, chosen by the distribution the tarball was
# made for. The fallback is the Ubuntu LTS build, which runs on any glibc 2.39
# or newer — every current Debian, Ubuntu and Amazon image qualifies.
ID=""; VER=""
if [ -r /etc/os-release ]; then
  # shellcheck disable=SC1091
  . /etc/os-release
  ID="${ID:-}"; VER="${VERSION_ID:-}"
fi
case "$ID $VER" in
  "debian 13"*)    SLUG=debian13 ;;
  "debian 12"*)    SLUG=debian12 ;;
  "ubuntu 26.04"*) SLUG=ubuntu2604 ;;
  "ubuntu 24.04"*) SLUG=ubuntu2404 ;;
  "ubuntu 22.04"*) SLUG=ubuntu2204 ;;
  amzn*2023*)      SLUG=amazonlinux2023 ;;
  fedora*)         SLUG=fedora41 ;;
  *)               SLUG=ubuntu2404 ;;
esac
ARCH=""
if [ "$(uname -m)" = "aarch64" ]; then ARCH="-aarch64"; fi
TARBALL="swift-$SWIFT_VER-RELEASE-$SLUG$ARCH.tar.gz"
URL="https://download.swift.org/swift-$SWIFT_VER-release/$SLUG/swift-$SWIFT_VER-RELEASE/$TARBALL"

say "installing Swift $SWIFT_VER ($SLUG$ARCH) into $DEST"
mkdir -p "$DEST/dl"
if [ ! -s "$DEST/dl/$TARBALL" ]; then
  curl -fL --retry 2 -o "$DEST/dl/$TARBALL" "$URL" || {
    echo "  download failed: $URL" >&2
    exit 1
  }
fi
tar xzf "$DEST/dl/$TARBALL" -C "$DEST/dl"
rm -rf "$DEST/usr"
mv "$DEST/dl/swift-$SWIFT_VER-RELEASE-$SLUG$ARCH/usr" "$DEST/usr"
rm -rf "$DEST/dl"

# Debian and Ubuntu split ncurses into libncurses and libtinfo, and the images
# this runs in ship only the second. The driver then stops with
# "libncurses.so.6: cannot open shared object file" before reading a line of our
# code, so the terminal functions it calls are pointed at libtinfo, which holds
# them under the other name.
mkdir -p "$DEST/lib"
if ! works "$DEST/usr/bin/swiftc"; then
  TINFO="$(ldconfig -p 2>/dev/null | awk '/libtinfo\.so\.6 /{print $NF; exit}')"
  if [ -n "$TINFO" ]; then
    ln -sf "$TINFO" "$DEST/lib/libncurses.so.6"
    ln -sf "$TINFO" "$DEST/lib/libtinfo.so.6"
  fi
fi

if works "$DEST/usr/bin/swiftc"; then
  say "installed: $DEST/usr/bin/swiftc"
  say "$(LD_LIBRARY_PATH="$DEST/lib" "$DEST/usr/bin/swiftc" --version | head -1)"
  exit 0
fi

# Unpacked but not runnable. Name the exact libraries so the fix is a paste, not
# a search: this is the one thing the installer cannot do without root.
echo "  the toolchain is unpacked but cannot start. Missing libraries:" >&2
LD_LIBRARY_PATH="$DEST/lib" ldd "$DEST/usr/bin/swift-frontend" 2>/dev/null | grep 'not found' >&2 || true
echo "  on Debian/Ubuntu: apt-get install -y libncurses6 libxml2 libicu76" >&2
exit 1