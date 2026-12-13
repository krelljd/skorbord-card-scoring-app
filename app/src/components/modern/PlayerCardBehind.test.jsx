import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PlayerCard from './PlayerCard.jsx'

const player = { id: 'a', name: 'Dev', score: 71 }
const trailing = { leader: false, gap: 25, name: 'Rear-view mirror', index: 9, tier: 1, skunk: false, tickScore: 96 }

describe('PlayerCard behind label', () => {
  it('shows the gap box and category for a trailing player', () => {
    render(<PlayerCard player={player} target={121} behind={trailing} />)
    expect(screen.getByTestId('behind-box').textContent).toBe('−25')
    expect(screen.getByTestId('behind-label').textContent).toContain('Rear-view mirror')
    expect(screen.getByRole('region').getAttribute('aria-label')).toContain('25 behind, Rear-view mirror')
  })

  it('shows nothing extra for the leader and has no Leading pill', () => {
    render(<PlayerCard player={player} target={121} behind={{ leader: true, gap: 0, tickScore: 71 }} />)
    expect(screen.queryByTestId('behind-box')).toBeNull()
    expect(screen.queryByTestId('behind-label')).toBeNull()
    expect(screen.queryByText(/leading/i)).toBeNull()
  })

  it('shows the Skunk Watch pill when flagged', () => {
    render(<PlayerCard player={player} target={121} behind={{ ...trailing, skunk: true }} />)
    expect(screen.getByText('Skunk watch')).toBeTruthy()
  })

  it('keeps the box but hides labels when labels are off', () => {
    render(<PlayerCard player={player} target={121} behind={{ ...trailing, skunk: true }} showBehindLabels={false} />)
    expect(screen.getByTestId('behind-box')).toBeTruthy()
    expect(screen.queryByTestId('behind-label')).toBeNull()
    expect(screen.queryByText('Skunk watch')).toBeNull()
  })

  it('works with no target (no bar)', () => {
    render(<PlayerCard player={player} behind={trailing} />)
    expect(screen.getByTestId('behind-box')).toBeTruthy()
  })

  it('renders as before without behind data', () => {
    render(<PlayerCard player={player} target={121} />)
    expect(screen.queryByTestId('behind-box')).toBeNull()
  })
})
