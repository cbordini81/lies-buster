import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import FirstVisitIntro from "@/components/FirstVisitIntro";
// Same device-wide flag the intro itself writes, so a visitor meets "How it
// works" once and is never held in front of it again on this device.
import { DEVICE_KEY } from "@/lib/introMark";

const alreadySeen = () => {
  try {
    return !!localStorage.getItem(DEVICE_KEY);
  } catch (e) {
    return false;
  }
};

// Stands in for any member screen when nobody is signed in. A first-time
// visitor meets the "How it works" card first — that is the page the app opens
// on — and only after tapping "Yep" is sent to sign in, with the page they
// asked for remembered so the auth pages bring them straight back to it.
export default function SignInGate() {
  const location = useLocation();
  const [seen, setSeen] = useState(alreadySeen);

  if (!seen) {
    return <FirstVisitIntro onClose={() => setSeen(true)} />;
  }

  const returnTo = location.pathname + location.search;
  return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
}