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

async function send({ kind, path, title }) {
  try {
    const params = new URLSearchParams(window.location.search);
    await base44.functions.invoke("track-visit", {
      key: visitorKey(),
      session: sessionKey(),
      newSession: kind === "page_view" ? isNewSession() : false,
      kind,
      path: screenPath(path),
      title: title || document.title,
      referrer: document.referrer || "",
      source: params.get("utm_source") || "",
      medium: params.get("utm_medium") || "",
      campaign: params.get("utm_campaign") || "",
      // The browser identifies itself here: the runtime strips the header.
      ua: navigator.userAgent,
      preview: inBuilder(),
    });
  } catch (e) {
    // A visit that cannot be recorded must never disturb the page.
  }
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