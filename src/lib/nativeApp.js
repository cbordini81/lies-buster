// Detects whether the app is running inside a native mobile webview
// (Base44 ships the published app inside a secure webview on iOS/Android).
// Used to gate payment flows: Apple/Google require digital subscriptions
// to happen on the web, not inside the native app.
export function isNativeMobileApp() {
  if (typeof window === "undefined" || !navigator) return false;
  const ua = navigator.userAgent || "";
  // Capacitor / Cordova native shells expose a global
  if (window.Capacitor || window.cordova) return true;
  // iOS WKWebView: iOS device + AppleWebKit, but no "Safari" token
  // (Mobile Safari, Chrome iOS and Firefox iOS all include "Safari").
  const isIOS = /iPhone|iPad|iPod/.test(ua);
  if (isIOS && /AppleWebKit/.test(ua) && !/Safari/.test(ua)) return true;
  // Android WebView marker
  if (/Android/.test(ua) && /wv\)/.test(ua)) return true;
  return false;
}