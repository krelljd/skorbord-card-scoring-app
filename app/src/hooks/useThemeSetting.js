import { useCallback, useEffect, useState } from 'react'
import { THEME_MODES, DEFAULT_THEME, THEME_KEY, applyTheme } from '../utils/theme.js'

const listeners = new Set()

function read() {
  try {
    const value = window.localStorage.getItem(THEME_KEY)
    return THEME_MODES.includes(value) ? value : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

let current = null

/**
 * The theme choice (auto, light or dark), saved on this phone. In auto the app follows the phone's
 * setting live. Storage can be blocked, in which case the choice lasts until the page reloads.
 */
export default function useThemeSetting() {
  const [mode, setMode] = useState(() => (current ??= read()))

  useEffect(() => {
    listeners.add(setMode)
    return () => { listeners.delete(setMode) }
  }, [])

  // Keep following the phone while in auto
  useEffect(() => {
    if (mode !== 'auto' || !window.matchMedia) return undefined
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('auto')
    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [mode])

  const update = useCallback((next) => {
    if (!THEME_MODES.includes(next)) return
    current = next
    try { window.localStorage.setItem(THEME_KEY, next) } catch { /* the choice lasts until the page reloads */ }
    applyTheme(next)
    listeners.forEach((fn) => fn(next))
  }, [])

  return [mode, update]
}

/** Test helper: forget the in-memory value so the next read goes back to storage. */
export const resetThemeSetting = () => { current = null }
