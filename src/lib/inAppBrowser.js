// The one situation where an average reader is genuinely stuck: they opened the
// app from a link inside Instagram, Facebook, Messenger or TikTok, so the page
// is running in that app's own browser — where the phone's share menu is out of
// reach and a download is usually refused as well. Those browsers hand the page
// to the phone's real browser through their own menu, and on Android that menu
// can be reached directly.

const IN_APP_BROWSERS = [
  { name: "Instagram", match: /Instagram/i },
  { name: "Facebook", match: /FBAN|FBAV|FB_IAB|FBIOS/i },
  { name: "Messenger", match: /Messenger/i },
  { name: "TikTok", match: /musical_ly|BytedanceWebview|TikTok/i },
  { name: "LinkedIn", match: /LinkedInApp/i },
  { name: "X", match: /Twitter/i },
];

// Returns null in a normal browser — the case that needs no help at all.
export function detectInAppBrowser() {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent || "";
  const found = IN_APP_BROWSERS.find((browser) => browser.match.test(ua));
  if (!found) return null;
  return { name: found.name, android: /Android/i.test(ua) };
}

// Android answers an intent URL from inside another app's browser and hands the
// page to Chrome, where sharing works again. iOS offers no such route — Safari
// can only be opened by the reader, from the browser's own menu — so this
// reports whether it could hand over, and the panel says what to do when it
// cannot.
export function openInRealBrowser() {
  if (typeof window === "undefined") return false;
  if (!/Android/i.test(navigator.userAgent)) return false;
  const current = window.location.href;
  const target = current.replace(/^https?:\/\//, "");
  const fallback = encodeURIComponent(current);
  window.location.href = `intent://${target}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
  return true;
}