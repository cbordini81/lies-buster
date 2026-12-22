import { lazy } from "react";

// A screen's code is a file of its own, fetched the first time that screen is
// opened. If that request fails — the connection dropped for a moment, or the
// app was updated while the page was open and the file it asked for no longer
// exists — the screen used to fail outright with "Failed to fetch dynamically
// imported module". Asking once more costs nothing, and if the file really is
// gone the page is reloaded once so the current version of the app loads.
const RELOAD_KEY = "liesbuster:chunk-reload";

const remember = (value) => {
  try {
    if (value) sessionStorage.setItem(RELOAD_KEY, "1");
    else sessionStorage.removeItem(RELOAD_KEY);
  } catch (e) {
    // Storage can be blocked; the retry below still works without it.
  }
};

const attempt = (factory) =>
  factory()
    .then((module) => {
      // The file arrived, so the page is on the current version again.
      remember(false);
      return module;
    })
    .catch(() =>
      new Promise((resolve) => setTimeout(resolve, 400)).then(factory)
    );

export default function lazyWithRetry(factory) {
  return lazy(() =>
    attempt(factory).catch((error) => {
      // One reload per session: a screen that cannot load at all must never
      // put the page into a reload loop.
      let alreadyTried = false;
      try {
        alreadyTried = !!sessionStorage.getItem(RELOAD_KEY);
        remember(true);
      } catch (e) {
        // Without storage, reloading could loop, so the error is left to the
        // screen instead.
        alreadyTried = true;
      }
      if (!alreadyTried) window.location.reload();
      throw error;
    })
  );
}