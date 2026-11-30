import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { applyTheme, THEME_MODES, THEME_KEY, DEFAULT_THEME } from './utils/theme.js'

// theme-init.js already did this before first paint; doing it again here covers a blocked or cached script
let savedTheme = DEFAULT_THEME
try {
  const stored = window.localStorage.getItem(THEME_KEY)
  if (THEME_MODES.includes(stored)) savedTheme = stored
} catch { /* storage blocked: stay on auto */ }
applyTheme(savedTheme)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
