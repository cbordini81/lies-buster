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
// It caches nothing. The app is a live tool: a cached shell would hand someone
// last week's code in the middle of an analysis, and a stale analyser is worse
// than a slow one. Every request is left to the browser, untouched. The worker
// exists only because Chrome will not offer a site in the Android share sheet
// unless that site registers one.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// No respondWith anywhere: the browser makes each request itself, exactly as it
// would with no worker installed.
self.addEventListener("fetch", () => {});
