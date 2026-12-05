import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Google Analytics 4 for liesbuster.com.
//
// The tag address lives in index.html, and the queue it drains is set up there
// too, so a page view fired on the first render is kept. The library itself is
// fetched from here, once the first screen is idle: it is around 200 KB, more
// than three times the app's own code, and nothing on the page needs it to
// paint. Everything queued in the meantime is sent the moment it arrives.
const MEASUREMENT_ID = "G-VER2KX49XV";

const isConfigured =
  MEASUREMENT_ID.startsWith("G-") && MEASUREMENT_ID !== "G-XXXXXXXXXX";

const framed = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

// The queue every command goes through until gtag.js takes it over. The head
// normally defines it already; this only keeps the app from throwing if it did
// not.
function ensureQueue() {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }
}

let downloading = false;

function downloadGtag() {
  if (downloading) return;
  downloading = true;
  // One library serves every destination, so it is only ever added once.
  if (
    !document.querySelector(
      `script[src*="googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}"]`
    )
  ) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }
}

export default function GoogleAnalytics() {
  const location = useLocation();

  useEffect(() => {
    if (!isConfigured) return;
    // The builder preview runs in an iframe; only the real app reports.
    if (framed()) return;

    // Configure straight away — that is a queue push, not a request — and let
    // the download wait for the page to settle.
    ensureQueue();
    window.gtag("js", new Date());
    window.gtag("config", MEASUREMENT_ID, { send_page_view: false });

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(downloadGtag, { timeout: 2500 });
      return () => window.cancelIdleCallback?.(id);
    }
    const timer = setTimeout(downloadGtag, 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isConfigured || framed()) return;
    ensureQueue();
    window.gtag("event", "page_view", {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return null;
}