// Theme choice: "auto" follows the phone's light/dark setting, "light" and "dark" pin it.
// index.html runs the same logic before the page paints (keep the two in step).
export const THEME_MODES = ['auto', 'light', 'dark']
export const DEFAULT_THEME = 'auto'
export const THEME_KEY = 'skorbord-theme'

const COLORS = { light: '#f4f4f2', dark: '#12181b' }

export function resolveTheme(mode, prefersDark) {
  if (mode === 'light' || mode === 'dark') return mode
  return prefersDark ? 'dark' : 'light'
}

/** Put the theme on <html> and the browser bar color. Safe to call repeatedly. */
export function applyTheme(mode) {
  const prefersDark = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches
  const theme = resolveTheme(mode, prefersDark)
  const root = document.documentElement
  root.dataset.theme = `skorbord-${theme}`
  root.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[theme])
  return theme
}
