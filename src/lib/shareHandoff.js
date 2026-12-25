// Text handed over from another app: the chip over a selection, the phone's own
// share sheet, the text-selection menu.
//
// The text is placed in the box and the analyser starts the reading itself. The
// act of sending a message here is the tap: asking for a second one left the
// message sitting in a box with nothing happening, which made the one-tap
// reading two taps. The app's ordinary flow — the free analyses, a membership,
// saving to history — takes over from there.
//
// The staged text lives only in memory. It is never put in a URL, in storage or
// in a log, and it is dropped the moment the analyser takes it.
const EVENT = "lb-shared-text";
const MAX_CHARS = 20000;

let pending = "";

export function hasSharedText() {
  return pending.length > 0;
}

// Hands the staged text over once and forgets it.
export function takeSharedText() {
  const text = pending;
  pending = "";
  return text;
}

export function onSharedText(handler) {
  const listener = () => handler();
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

// The shells call this as soon as their page has loaded, and keep calling until
// it answers true, so a share is never lost to a slow first paint.
if (typeof window !== "undefined") {
  window.__lbSharedText = function (text) {
    const value = typeof text === "string" ? text.slice(0, MAX_CHARS) : "";
    // Nothing to hand over: answered true so the shell stops retrying.
    if (!value.trim()) return true;
    pending = value;
    // Proof for the one card that asks for the access: a message that arrived
    // from another app can only have come through the share sheet or the
    // keyboard, so that card never has to ask this person again.
    try { window.localStorage.setItem("lb-brought-in", "1"); } catch (e) {}
    try {
      window.dispatchEvent(new CustomEvent(EVENT));
    } catch (e) {
      // The analyser still finds the text staged when it mounts.
    }
    return true;
  };
}

// What the phone's clipboard holds, offered when the app comes to the front.
//
// This is the way round the one thing Android forbids: no app can put itself
// inside WhatsApp's or Instagram's own long-press menu. "Copy" is already in
// that menu, so the Android shell reads what was copied and the analyser offers
// it as one tap — Copy, open Lies Buster, tap. Nothing is put in the box on its
// own, and nothing is analysed: an address or a password copied earlier must
// never be read as a message by itself.
const CLIP_EVENT = "lb-clipboard-text";

let pendingClip = "";

export function takeClipboardText() {
  const text = pendingClip;
  pendingClip = "";
  return text;
}

export function onClipboardText(handler) {
  const listener = () => handler();
  window.addEventListener(CLIP_EVENT, listener);
  return () => window.removeEventListener(CLIP_EVENT, listener);
}

// The shell calls this and keeps calling until it answers true, exactly like
// the share handoff, so a slow first paint cannot swallow it.
if (typeof window !== "undefined") {
  window.__lbClipboard = function (text) {
    const value = typeof text === "string" ? text.trim().slice(0, MAX_CHARS) : "";
    if (!value) return true;
    pendingClip = value;
    try {
      window.dispatchEvent(new CustomEvent(CLIP_EVENT));
    } catch (e) {
      // The analyser still finds it staged when it mounts.
    }
    return true;
  };
}

// A share can also arrive as a link: /analyze?shared=<the message>. That is the
// only route an iPhone has without a new build — an iOS Shortcut in the share
// sheet opens this address. It is read as this module loads, before the analyser
// mounts, and taken out of the address at once so the message is never left in
// the address bar or in the browser's history.
// The manifest maps all three fields Android sends. A message shared from
// another app arrives in `text`; a link shared from a browser arrives with the
// link in `url` and often only the page title in `title`, and mapping `text`
// alone dropped those silently.
const SHARE_PARAMS = ["shared", "shared_title", "shared_url"];

if (typeof window !== "undefined") {
  try {
    const url = new URL(window.location.href);
    const parts = SHARE_PARAMS
      .map((name) => url.searchParams.get(name))
      .filter((value) => value && value.trim());
    if (parts.length) {
      SHARE_PARAMS.forEach((name) => url.searchParams.delete(name));
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      pending = parts.join("\n").slice(0, MAX_CHARS);
    }
  } catch (e) {
    // A malformed address is simply no share.
  }
}