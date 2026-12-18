import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { hasSharedText, onSharedText } from "@/lib/shareHandoff";

// A message shared into the app belongs on the receipt, wherever the app
// happened to be when it arrived — the landing page, another tab, or a cold
// start from the share sheet.
//
// The share is the request: the receipt page starts the reading the moment it
// has the words, instead of dropping them in a box and waiting for a button.
export default function ShareIntentReceiver() {
  const navigate = useNavigate();

  useEffect(() => {
    const openAnalyser = () => navigate("/share", { replace: true });
    // The share arrived before this mounted: a cold start from the share sheet.
    if (hasSharedText()) openAnalyser();
    return onSharedText(openAnalyser);
  }, [navigate]);

  return null;
}