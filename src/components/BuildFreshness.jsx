import { useEffect } from "react";

// A republish has to reach the phone that is already open.
//
// The store build shows the live site inside a web view, and a web view keeps
// the page it first loaded. Publishing changed the site, but the phone kept
// drawing the copy it had already cached — so every fix looked as though it had
// never been made, and the same complaint came back each time.
//
// This asks the server for the page as it is now, compares the app bundle it
// names with the one running, and reloads once when they differ. It is the only
// part of this that can work without a new build: the shell's own cache setting
// lives in Swift and Kotlin, which only a release can change.
//
// It is silent in the builder preview and on a local dev server, where a reload
// loop would cost more than it gives.

const STAMP = "lb_bundle_reload";
const ENTRY = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/;

function runningEntry() {
  const scripts = Array.from(document.querySelectorAll("script[src]"));
  for (const script of scripts) {
    const found = (script.getAttribute("src") || "").match(ENTRY);
    if (found) return found[1];
  }
  return null;
}

export default function BuildFreshness() {
  useEffect(() => {
    // The preview is an iframe and rebuilds constantly: never reload there.
    let framed = true;
    try {
      framed = window.self !== window.top;
    } catch (e) {
      framed = true;
    }
    if (framed) return undefined;
    if (!/^https?:$/.test(window.location.protocol)) return undefined;
    if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return undefined;

    const current = runningEntry();
    if (!current) return undefined;

    let stopped = false;

    const check = async () => {
      try {
        const probe = new URL(window.location.href);
        probe.searchParams.set("_v", String(Date.now()));
        const response = await fetch(probe.toString(), { cache: "no-store" });
        if (!response.ok) return;
        const html = await response.text();
        const live = (html.match(ENTRY) || [])[1];
        if (stopped || !live || live === current) return;

        // Reloaded for this build already: a second reload would loop forever.
        if (sessionStorage.getItem(STAMP) === live) return;
        sessionStorage.setItem(STAMP, live);

        const target = new URL(window.location.href);
        target.searchParams.set("_v", live.replace(/^index-/, "").replace(/\.js$/, ""));
        window.location.replace(target.toString());
      } catch (e) {
        // Offline, or the page could not be re-read: the app keeps working.
      }
    };

    check();

    // Coming back to the app is the moment a republish should be picked up.
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}