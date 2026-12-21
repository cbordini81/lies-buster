import { base44 } from "@/api/base44Client";

// Who is visiting, kept in the browser itself: a random id for this browser (so
// every visit from it reads together) and one for the current visit, which ends
// after half an hour without a screen. Nothing about a person is kept here —
// only these two random strings.
const VISITOR_KEY = "lb_visitor_id";
const SESSION_KEY = "lb_visit_session";
const LAST_SEEN = "lb_visit_last";
const SESSION_GAP = 30 * 60 * 1000;

function read(store, name) {
  try {
    return store.getItem(name);
  } catch (e) {
    return null;
  }
}

function write(store, name, value) {
  try {
    store.setItem(name, value);
  } catch (e) {
    // private mode: the visit simply isn't kept
  }
}

function randomKey() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Whether this browser has been to the app before. The id is written on the
// first visit and kept, so its presence is the answer — and the first-run
// notices read it while the first screen is being built, before anything has
// been written, so a new visitor is never taken for a returning one.
export function hasVisitedBefore() {
  return !!read(localStorage, VISITOR_KEY);
}

function visitorKey() {
  let key = read(localStorage, VISITOR_KEY);
  if (!key) {
    key = randomKey();
    write(localStorage, VISITOR_KEY, key);
  }
  return key;
}

function sessionKey() {
  let key = read(sessionStorage, SESSION_KEY);
  if (!key) {
    key = randomKey();
    write(sessionStorage, SESSION_KEY, key);
  }
  return key;
}

function isNewSession() {
  const last = Number(read(localStorage, LAST_SEEN) || 0);
  write(localStorage, LAST_SEEN, String(Date.now()));
  return !last || Date.now() - last > SESSION_GAP;
}

// The screen alone, without the ad's query string, so the trail reads as pages
// instead of one long address. The campaign itself is kept in its own fields.
function screenPath(path) {
  const raw = String(path || window.location.pathname || "/");
  return raw.split("?")[0].split("#")[0] || "/";
}

// The builder's own windows — the framed preview and the commit/preview
// deployments — are not live visits, however they are opened.
function inBuilder() {
  try {
    if (window.self !== window.top) return true;
    return /^(preview|commit|preview-sandbox)--/.test(window.location.hostname);
  } catch (e) {
    return true;
  }
}

// Where a visit came from. The ad's own utm tags win; failing those, the click
// id the network appends (Google and YouTube ads send gclid, Meta sends fbclid,
// TikTok sends ttclid); failing that, the site that sent them. Without this a
// YouTube or Reddit click fell into "(none)" and could not be told apart from a
// direct visit.
function attribution() {
  const params = new URLSearchParams(window.location.search);
  const campaign = params.get("utm_campaign") || "";
  const utm = params.get("utm_source") || "";
  if (utm) return { source: utm, medium: params.get("utm_medium") || "", campaign };

  if (params.get("gclid") || params.get("gbraid") || params.get("wbraid")) {
    return { source: "google ads", medium: "cpc", campaign };
  }
  if (params.get("fbclid")) return { source: "facebook ads", medium: "paid", campaign };
  if (params.get("ttclid")) return { source: "tiktok", medium: "paid", campaign };

  let refHost = "";
  try {
    refHost = new URL(document.referrer).hostname.replace(/^www\./, "");
  } catch (e) {
    refHost = "";
  }
  const known = [
    ["youtube.com", "youtube"],
    ["reddit.com", "reddit"],
    ["google.", "google"],
    ["instagram.com", "instagram"],
    ["facebook.com", "facebook"],
    ["tiktok.com", "tiktok"],
    ["bing.com", "bing"],
    ["chatgpt.com", "chatgpt"],
    ["perplexity.ai", "perplexity"],
  ];
  const match = known.find(([needle]) => refHost.includes(needle));
  return { source: match ? match[1] : refHost, medium: "", campaign };
}

async function send({ kind, path, title }) {
  try {
    const att = attribution();
    await base44.functions.invoke("track-visit", {
      key: visitorKey(),
      session: sessionKey(),
      newSession: kind === "page_view" ? isNewSession() : false,
      kind,
      path: screenPath(path),
      title: title || document.title,
      referrer: document.referrer || "",
      source: att.source,
      medium: att.medium,
      campaign: att.campaign,
      // The browser identifies itself here: the runtime strips the header.
      ua: navigator.userAgent,
      preview: inBuilder(),
    });
  } catch (e) {
    // A visit that cannot be recorded must never disturb the page.
  }
}

// Two independent 32-bit hashes, so two devices that look alike are far less
// likely to land on the same key.
function hashParts(parts) {
  const fnv = (seed) => {
    let h = seed;
    for (let i = 0; i < parts.length; i++) {
      h ^= parts.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  };
  return fnv(0x811c9dc5) + fnv(0x9e3779b1);
}

// The name the app's own shell keeps for this handset, when it has one. iOS
// holds it in the Keychain, where deleting the app does not reach, so a
// reinstall comes back as the same device and cannot earn three more free
// analyses. It is hashed like every other device key, so the server sees the
// same shape and nothing identifying ever leaves the phone.
function nativeDeviceId() {
  try {
    const id = window.__lbDeviceId;
    // Lowercased before it is hashed: the hash is case-sensitive, and one
    // capital letter in the same id would count as a different phone.
    return typeof id === "string" && /^[a-z0-9-]{8,64}$/i.test(id) ? id.toLowerCase() : "";
  } catch (e) {
    return "";
  }
}

// The device the free analyses are counted against. The shell's own name when
// there is one, because that is the only one a reinstall cannot change; the
// fingerprint below otherwise.
export function deviceKey() {
  const named = nativeDeviceId();
  // hashParts reads a string, so the shell's name goes in as one, namespaced so
  // it can never collide with a fingerprint.
  if (named) return hashParts(`shell:${named}`);
  return fingerprint();
}

// The device this browser runs on, as far as the page can see it: the same
// phone reports the same handful of facts after the app is deleted and
// installed again, so a fresh install cannot earn a fresh free allowance. Only
// a short hash of those facts is sent — nothing about the person is kept.
//
// It is built from the phone, never from the browser wearing it. The browser's
// own name and version, and the strip of screen it keeps for itself, are left
// out on purpose: the same phone in Safari and in the app's own web view
// reported two different browsers and so counted as two devices, and the same
// phone before and after a reinstall reported a different one again. What is
// kept is the device itself — its family, the system it runs, the screen, the
// language it speaks and the time zone it sits in.
function fingerprint() {
  try {
    const ua = navigator.userAgent || "";
    const family = /iPad/.test(ua) ? "iPad"
      : /iPhone|iPod/.test(ua) ? "iPhone"
        : /Android/.test(ua) ? "Android"
          : /Macintosh/.test(ua) ? "Mac"
            : /Windows/.test(ua) ? "Windows" : "other";
    const ios = /OS (\d+[_.]\d+)/.exec(ua);
    const android = /Android (\d+)/.exec(ua);
    const model = /;\s*([^;)]+?)\s+Build\//.exec(ua);
    const system = ios ? ios[1] : android ? android[1] : "";
    // A phone reports the same screen whichever way up it is held, so the two
    // sides are put in one order before they are compared.
    const w = Math.min(screen.width || 0, screen.height || 0);
    const h = Math.max(screen.width || 0, screen.height || 0);
    return hashParts([
      family,
      system,
      model ? model[1] : "",
      `${w}x${h}`,
      String(screen.colorDepth || 0),
      String(window.devicePixelRatio || 1),
      Intl.DateTimeFormat().resolvedOptions().timeZone || "",
      navigator.language || "",
      String(navigator.maxTouchPoints || 0),
      String(navigator.hardwareConcurrency || 0),
    ].join("|"));
  } catch (e) {
    return "";
  }
}

// How this device was recognised before the shell could name it: the same
// fingerprint as above. It still travels with every analysis, because the free
// ones a phone has already spent were filed under it, and the shell's name
// arriving must not hand that phone three more.
export function deviceKeyLegacy() {
  return fingerprint();
}

// The id this browser is known by, so what it types can be attached to the
// visit it belongs to.
export function visitorId() {
  try {
    return visitorKey();
  } catch (e) {
    return "";
  }
}

export function trackPageView(path, title) {
  return send({ kind: "page_view", path, title });
}

export function trackEvent(kind) {
  return send({ kind, path: window.location.pathname });
}