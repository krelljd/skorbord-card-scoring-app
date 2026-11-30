import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import AdminPanel from './AdminPanel.jsx'
import { resetThemeSetting } from '../hooks/useThemeSetting.js'

describe('Appearance setting', () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetThemeSetting()
  })

  it('starts on Auto and saves a pinned choice', () => {
    render(<AdminPanel sqid="demo" gameTypes={[]} setGameTypes={() => {}} backToSetup={() => {}} />)
    expect(screen.getByRole('radio', { name: 'Auto' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('radio', { name: 'Light' }))
    expect(screen.getByRole('radio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true')
    expect(window.localStorage.getItem('skorbord-theme')).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('skorbord-light')
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    expect(document.documentElement.dataset.theme).toBe('skorbord-dark')
  })
})
