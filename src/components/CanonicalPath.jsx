import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Every page points search engines at its own clean address. The parameters a
// share link or an ad click adds (?gclid, ?utm_source) must never become an
// address of their own: the platform's own canonical keeps the query string, so
// each campaign variant was a separate URL carrying a near-copy of the page,
// which is what Google files as a soft 404.
export default function CanonicalPath() {
  const { pathname } = useLocation();

  useEffect(() => {
    // The platform writes the home page's canonical without a trailing slash,
    // so keep that exact form instead of introducing a second spelling of it.
    const clean = pathname.replace(/\/+$/, "");
    const href = clean ? `${window.location.origin}${clean}` : window.location.origin;

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
  }, [pathname]);

  return null;
}