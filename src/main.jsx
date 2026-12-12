import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)

// The analyser is the screen every visitor lands on and it is a chunk of its
// own. Fetching it here, beside the session check, means it is already in hand
// when the app shows it instead of starting the download only afterwards.
import('@/pages/Home').catch(() => {})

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