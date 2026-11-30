import { describe, it, expect, beforeEach } from 'vitest'
import { resolveTheme, applyTheme } from './theme.js'

describe('theme', () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = ''
    document.documentElement.className = ''
  })

  it('auto follows the phone, light and dark pin it', () => {
    expect(resolveTheme('auto', true)).toBe('dark')
    expect(resolveTheme('auto', false)).toBe('light')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
    expect(resolveTheme('bogus', false)).toBe('light')
  })

  it('puts the theme on the page', () => {
    applyTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('skorbord-dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    applyTheme('light')
    expect(document.documentElement.dataset.theme).toBe('skorbord-light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
})
