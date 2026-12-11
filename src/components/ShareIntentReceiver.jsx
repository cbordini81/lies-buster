import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { hasSharedText, onSharedText } from "@/lib/shareHandoff";

// A message shared into the app belongs on the analyser, wherever the app
// happened to be when it arrived — the landing page, another tab, or a cold
// start from the share sheet.
//
// This only moves the screen. The text itself is put in the box by the
// analyser, which is also where the person decides whether to run it.
export default function ShareIntentReceiver() {
  const navigate = useNavigate();

  useEffect(() => {
    const openAnalyser = () => navigate("/analyze", { replace: true });
    // The share arrived before this mounted: a cold start from the share sheet.
    if (hasSharedText()) openAnalyser();
    return onSharedText(openAnalyser);
  }, [navigate]);

  return null;
}