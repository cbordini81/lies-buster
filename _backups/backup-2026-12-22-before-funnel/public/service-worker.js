// The service worker the Android share sheet needs, served from a path this
// host actually hands out.
//
// It cannot live at /sw.js: that exact path is reserved by the platform and
// answers every request with
//   {"error_type":"HTTPException","message":"sw.js not configured for this app"}
// so a worker registered there can never start. Any other root-level file in
// public/ is served normally (robots.txt and sitemap.xml both are), so the
// worker lives at /service-worker.js instead — still at the root, which is what
// gives it control of the whole site.
//
// It caches the app's code for nothing. The app is a live tool: a cached shell
// would hand someone last week's code in the middle of an analysis, and a stale
// analyser is worse than a slow one. Every page, script and stylesheet is still
// fetched from the network, exactly as before.
//
// What it does hold is one small screen — /offline.html, with the mark beside
// it — and it holds it only for the case that had nothing at all. Opening the
// app with no internet used to leave the phone on a blank white screen, because
// the browser had no page to draw and no worker to ask. Now the navigation is
// answered with that screen instead: the logo, the wordmark, and a plain
// sentence saying the connection is gone. The app's own code is never served
// from the cache, so this cannot make the app stale.

const OFFLINE_CACHE = "lb-offline-v2";
const OFFLINE_URL = "/offline.html";
// One file, and one file only: the mark is drawn from inside the page itself,
// so the screen needs no second request and nothing can arrive broken. An
// offline screen that fetched its logo from the media host would be a broken
// image precisely when it is needed.
const OFFLINE_ASSETS = [OFFLINE_URL];

// How long a navigation may wait for the network before the offline screen is
// shown. A phone on a dying signal can leave a request hanging for half a
// minute, and that wait is the blank screen all over again.
const NETWORK_TIMEOUT = 8000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(OFFLINE_CACHE);
      // Each file on its own: one failure must not leave the screen uncached.
      await Promise.all(
        OFFLINE_ASSETS.map(async (url) => {
          try {
            const response = await fetch(url, { cache: "reload" });
            if (response.ok) await cache.put(url, response);
          } catch (e) {
            // No network at install time: the next visit tries again.
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Only this worker's own old caches are cleared. Anything else on the
      // origin belongs to something else and is left alone.
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith("lb-offline-") && key !== OFFLINE_CACHE).map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  // Only a page opening is answered here — the one request that leaves a person
  // staring at an empty screen when it fails. Scripts, styles, images and every
  // call to the app's own functions are left entirely to the browser.
  if (request.method !== "GET" || request.mode !== "navigate") return;

  event.respondWith(
    (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), NETWORK_TIMEOUT);
      try {
        return await fetch(request, { signal: controller.signal });
      } catch (e) {
        const cached = await caches.match(OFFLINE_URL);
        return cached || new Response("No connection", { status: 504, headers: { "Content-Type": "text/plain" } });
      } finally {
        clearTimeout(timer);
      }
    })()
  );
});
