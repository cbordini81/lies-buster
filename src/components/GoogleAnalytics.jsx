import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Paste your GA4 Measurement ID from Google Analytics
// (Admin → Data Streams → your web stream) here. Until a real ID is set,
// nothing loads and nothing is sent.
const MEASUREMENT_ID = "G-XXXXXXXXXX";

const isConfigured =
  MEASUREMENT_ID.startsWith("G-") && MEASUREMENT_ID !== "G-XXXXXXXXXX";

let loaded = false;

function loadGtag() {
  if (loaded) return;
  loaded = true;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  // Page views are sent by this component on every route change, so the
  // automatic first one is switched off to avoid counting it twice.
  window.gtag("config", MEASUREMENT_ID, { send_page_view: false });
}

export default function GoogleAnalytics() {
  const location = useLocation();

  useEffect(() => {
    if (!isConfigured) return;
    // The builder preview runs in an iframe; only the real app reports.
    if (window.self !== window.top) return;
    loadGtag();
  }, []);

  useEffect(() => {
    if (!isConfigured || !window.gtag) return;
    window.gtag("event", "page_view", {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return null;
}