// Detects whether the app is running inside a native mobile webview
// (Base44 ships the published app inside a secure webview on iOS/Android).
// Used to gate payment flows: Apple/Google require digital subscriptions
// to happen on the web, not inside the native app.
//
// Erring towards "native" is the safe direction: a wrong "not native" answer
// shows checkout buttons inside the App Store build (a rejection), while a
// wrong "native" answer only hides the buy buttons from a real browser.
const FORCED_KEY = "lb_native_app";

// Whether this really is the installed store build. A browser — including the
// one a social app opens a link in — has none of these bridges, however its
// user agent is dressed up, so anything that must never be hidden from a
// visitor (the store badges, for instance) is gated on this rather than on the
// conservative answer above.
export function isInstalledApp() {
  if (typeof window === "undefined") return false;
  if (window.Capacitor || window.cordova || window.ReactNativeWebView) return true;
  if (window.LiesBusterStore || window.LiesBusterKeyboard || window.LiesBusterOneTap) return true;
  if (window.base44App?.platform) return true;
  try {
    if (localStorage.getItem(FORCED_KEY) === "1") return true;
  } catch (e) {
    // Blocked storage: no flag, so it is a browser.
  }
  return false;
}

export function isNativeMobileApp() {
  if (typeof window === "undefined" || !navigator) return false;

  // Native shells expose a bridge object.
  if (window.Capacitor || window.cordova || window.ReactNativeWebView) return true;

  // The store build's own purchase bridge is the surest signal there is: no
  // browser has it, and a build that can run a real App Store purchase must
  // follow the store rules whatever its user agent claims.
  if (window.LiesBusterStore) return true;

  // A build compiled for the stores can declare itself, whatever its webview
  // user agent looks like.
  if (import.meta.env?.VITE_NATIVE_APP === "true") return true;

  // The wrapper can also mark itself explicitly (`?native=1`), which sticks for
  // the session so a later route change keeps the store rules in force.
  try {
    const flag = new URLSearchParams(window.location.search).get("native");
    if (flag === "1") localStorage.setItem(FORCED_KEY, "1");
    else if (flag === "0") localStorage.removeItem(FORCED_KEY);
    if (localStorage.getItem(FORCED_KEY) === "1") return true;
  } catch (e) {
    // Private mode / blocked storage — fall through to the user agent.
  }

  const ua = navigator.userAgent || "";
  const isIOS =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // Social and mail apps open links in an embedded browser of their own: on
  // iOS those carry no Safari token, and on Android they carry the WebView
  // marker, so both looked like the store build. Without this list their
  // visitors lost the store badges and the checkout entirely.
  if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|Twitter|Pinterest|LinkedInApp|MicroMessenger|GSA\/|musical_ly|BytedanceWebview|Trill|TikTok/i.test(ua)) {
    return false;
  }

  // Every iOS browser carries its own token (Safari, CriOS, FxiOS, EdgiOS,
  // OPiOS). An iOS webview with none of them is an app's embedded webview.
  if (isIOS && !/Safari|CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return true;

  // Android WebView marker
  if (/Android/.test(ua) && /wv\)/.test(ua)) return true;

  return false;
}