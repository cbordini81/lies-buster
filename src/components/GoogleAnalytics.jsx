import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Google Analytics 4 for liesbuster.com.
//
// The tag itself is installed in index.html, in the head, exactly as Google
// supplies it, so Google's own checks find it in the page source. This
// component reports the screens the app opens: the automatic first page view is
// switched off in the head's config, so each screen is counted exactly once.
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
    // The builder preview runs in an iframe; only the real app reports.
    if (framed()) return;
    const gtag = window.gtag;
    if (!gtag) return;
    gtag("event", "page_view", {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return null;
}