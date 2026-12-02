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