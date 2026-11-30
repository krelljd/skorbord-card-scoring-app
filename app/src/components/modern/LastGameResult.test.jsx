import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import LastGameResult from './LastGameResult.jsx'
import gameAPI from '../../services/gameAPI.js'

vi.mock('../Toast.jsx', () => ({ useToast: () => ({ addToast: vi.fn() }) }))

const roundState = {
  game: { id: 'g1', winner_id: 'a', game_type_name: 'Cribbage', win_condition_type: 'win', win_condition_value: 121, score_parts: ['play', 'hand', 'crib'], rivalry_id: 'r1' },
  players: [
    { player_id: 'a', player_name: 'Jason', committed_total: 121, draft: 0 },
    { player_id: 'b', player_name: 'Sam', committed_total: 108, draft: 0 }
  ],
  rounds: []
}

describe('LastGameResult', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('reopens the last finished game as the Game Over screen from Result', async () => {
    vi.spyOn(gameAPI, 'request').mockResolvedValue({ data: [{ id: 'g1', winner_id: 'a' }] })
    vi.spyOn(gameAPI, 'getRounds').mockResolvedValue(roundState)
    render(<LastGameResult sqid="s" rivalries={[]} onNewGame={() => {}} onRematch={() => {}} onOpenStats={() => {}} />)
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(await screen.findByRole('button', { name: 'Result' }))
    expect(await screen.findByRole('dialog', { name: 'Jason wins' })).toBeInTheDocument()
    expect(screen.getByText('by 13 points')).toBeInTheDocument()
  })

  it('shows the last game with Rematch, Result and History, with no popup over the tabs', async () => {
    vi.spyOn(gameAPI, 'request').mockResolvedValue({ data: [{ id: 'g1', winner_id: 'a' }] })
    vi.spyOn(gameAPI, 'getRounds').mockResolvedValue(roundState)
    render(<LastGameResult sqid="s" rivalries={[]} onNewGame={() => {}} onRematch={() => {}} onOpenStats={() => {}} />)
    await screen.findByRole('heading', { name: /Last game · Cribbage/ })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('No game in progress')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Last game · Cribbage/ })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Result' })[0]).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'History' })[0]).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New game' })).toBeInTheDocument()
  })

  it('falls back to the empty state when no game has finished', async () => {
    vi.spyOn(gameAPI, 'request').mockResolvedValue({ data: [] })
    render(<LastGameResult sqid="s" rivalries={[]} onNewGame={() => {}} onRematch={() => {}} onOpenStats={() => {}} />)
    await waitFor(() => expect(screen.getByText('No game in progress')).toBeInTheDocument())
    expect(screen.queryByText(/Last game result/)).toBeNull()
  })
})
