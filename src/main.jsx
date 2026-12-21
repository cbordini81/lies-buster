import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)

// The analyser is a chunk of its own. It is fetched once the first screen has
// settled rather than at this very line: started here it competed for the same
// connection as the entry bundle and the landing page, and on a phone that
// lengthened the wait for the screen actually being looked at.
const warmAnalyser = () => import('@/pages/Home').catch(() => {});
if ('requestIdleCallback' in window) {
  window.requestIdleCallback(warmAnalyser, { timeout: 3000 });
} else {
  window.setTimeout(warmAnalyser, 1200);
}

// The share sheet needs a service worker before the browser will offer the app
// in it at all — see public/service-worker.js. It is not at /sw.js because the
// platform reserves that path and refuses any file there. It caches nothing, so
// it cannot serve a stale copy of the app. A browser that refuses (private mode,
// an embedded preview) simply carries on without it.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    // A worker was briefly published at /sw.js before the move. A browser that
    // registered it keeps asking for that path on every visit, and the request
    // is what the build reports as "Failed to load url /sw.js". Those
    // registrations are removed here so the request stops for good.
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations
          .filter((registration) =>
            [registration.active, registration.installing, registration.waiting].some(
              (worker) => worker && worker.scriptURL.endsWith('/sw.js')
            )
          )
          .map((registration) => registration.unregister())
      );
    } catch (e) {
      // Nothing registered, or the browser will not let it be read: nothing to clean up.
    }

    navigator.serviceWorker.register('/service-worker.js').catch(() => {})
  })
}