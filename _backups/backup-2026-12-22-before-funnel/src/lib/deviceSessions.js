// 17-2, from the app's side: the member's own handsets.
//
// The app is a web page, so it cannot read the Keychain itself. The shell puts
// the handset's name on the page as window.__lbDeviceId; that name is what
// makes a phone recognisable after a reinstall. Without it (a browser) there is
// no handset to count, so nothing is registered: a browser fingerprint shifts
// on its own and would fill a member's three slots with phones they never used.

import { base44 } from "@/api/base44Client";

export function handsetName() {
  return typeof window !== "undefined" ? window.__lbDeviceId : undefined;
}

/** True only inside the installed iOS/Android app, where the name is stable. */
export function isHandset() {
  return typeof handsetName() === "string" && !!handsetName();
}

function label() {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua)) return "iPad";
  if (/Android/i.test(ua)) return "Android phone";
  return "This device";
}

async function call(payload) {
  const res = await base44.functions.invoke("device-session", {
    ...payload,
    device_key: handsetName(),
  });
  return res?.data || res;
}

/** Registers this handset, or reports that the member's three are already taken. */
export function registerHandset() {
  return call({ action: "register", label: label() });
}

export function removeHandset(id) {
  return call({ action: "remove", id });
}

/** The member's own handsets, read without registering a new one. */
export function listHandsets() {
  return call({ action: "list" });
}