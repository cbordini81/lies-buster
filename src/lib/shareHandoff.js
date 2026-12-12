// Text handed over from the phone's own share sheet.
//
// A share never starts an analysis: the text is placed in the box, the person
// reads it and taps Analyze, and the app's ordinary flow — the two free
// analyses, a membership, saving to history — takes over from there.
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
    try {
      window.dispatchEvent(new CustomEvent(EVENT));
    } catch (e) {
      // The analyser still finds the text staged when it mounts.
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