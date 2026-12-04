import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "@/lib/visitorTracking";

// One record per screen a visitor opens, sent after the page has settled so the
// screen's own title is the one kept. Nothing on the page waits for it.
export default function VisitorTracking() {
  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      trackPageView(location.pathname + location.search);
    }, 400);
    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);

  return null;
}