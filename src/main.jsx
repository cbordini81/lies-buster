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
// in it at all — see public/sw.js. It caches nothing, so it cannot serve a
// stale copy of the app; it only makes the app installable. A browser that
// refuses (private mode, an embedded preview) simply carries on without it.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}