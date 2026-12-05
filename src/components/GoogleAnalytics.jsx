import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Google Analytics 4 for liesbuster.com.
//
// The tag is also written into index.html's head, exactly as Google supplies
// it. The published page strips script tags out of that head, so the tag is
// loaded here instead, from the app's own bundle: this is what actually puts
// gtag.js on the page and what makes the property record visits. Each screen is
// reported once, here, so the automatic first page view is switched off.
const MEASUREMENT_ID = "G-VER2KX49XV";

const isConfigured =
  MEASUREMENT_ID.startsWith("G-") && MEASUREMENT_ID !== "G-XXXXXXXXXX";

let loaded = false;

function loadGtag() {
  if (loaded) return;
  loaded = true;

  // index.html already carries this exact tag, so the library is normally on
  // its way before this runs: only add one when it is genuinely missing, or the
  // page downloads the same 200 KB file twice.
  if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}"]`)) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }

  window.dataLayer = window.dataLayer || [];
  // The head may already have defined gtag; keep it if so, so its queue is the
  // one gtag.js drains.
  if (typeof window.gtag !== "function") {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }
  window.gtag("js", new Date());
  window.gtag("config", MEASUREMENT_ID, { send_page_view: false });
}

const framed = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

export default function GoogleAnalytics() {
  const location = useLocation();

  useEffect(() => {
    if (!isConfigured) return;
    // The builder preview runs in an iframe; only the real app reports.
    if (framed()) return;
    loadGtag();
  }, []);

  useEffect(() => {
    if (!isConfigured || framed() || !window.gtag) return;
    window.gtag("event", "page_view", {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return null;
}