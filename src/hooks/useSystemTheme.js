import { useEffect } from "react";

// Mirrors the device's own appearance setting onto the document, so the app
// follows the phone's dark-mode switch inside the WebView — and keeps following
// it when the member flips the setting while the app is open.
export default function useSystemTheme() {
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => document.documentElement.classList.toggle("dark", query.matches);

    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
}