// The one thing a share target needs that this app did not have.
//
// Chrome only offers a site in the Android share sheet when that site is an
// installed web app, and a web app only counts as installed once it registers a
// service worker. There was no service worker anywhere in this app, so the
// share_target in manifest.json was never read and "Lies Buster" could not
// appear in the share sheet on any Android phone — whatever was published.
//
// This worker caches nothing. The app is a live tool: a cached shell would hand
// someone last week's code in the middle of an analysis, and a stale analyser is
// worse than a slow one. Every request is left to the browser, untouched — the
// worker exists only to be there, which is all Chrome asks for.
//
// It must be served from the root (/sw.js), not from a bundled asset path: a
// worker can only control the folder it is served from, and this one has to
// control the whole site for the share target to open the analyser.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// No respondWith anywhere: the browser makes each request itself, exactly as it
// would with no worker installed. The listener is what marks the app installable.
self.addEventListener("fetch", () => {});
