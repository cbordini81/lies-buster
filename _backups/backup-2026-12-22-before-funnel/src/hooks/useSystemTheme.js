import { useEffect } from "react";

// The app's screens are dark whatever the device is set to, so the dark token
// set is the one always in force. index.html already sets the class before the
// first paint; this keeps it on if anything ever removes it, so a light-mode
// phone can never fall back to the white token set (white cards, dark-on-dark
// text) halfway through a session.
export default function useSystemTheme() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);
}