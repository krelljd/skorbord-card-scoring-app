import { describe, it, expect } from 'vitest'
import { behindInfo, BEHIND_LADDER, behindTier } from './behindLabel.js'

const mk = (...scores) => scores.map((score, i) => ({ id: i + 1, score }))

describe('behindInfo', () => {
  it('has 25 increasing labels', () => {
    expect(BEHIND_LADDER).toHaveLength(25)
    const bounds = BEHIND_LADDER.map((r) => r.upTo)
    expect([...bounds].sort((a, b) => a - b)).toEqual(bounds)
    expect(behindTier(0)).toBe(0)
    expect(behindTier(24)).toBe(3)
  })

  it('stays quiet until the leader reaches 10% of the target', () => {
    expect(behindInfo({ players: mk(11, 3), target: 121 }).size).toBe(0)
    expect(behindInfo({ players: mk(13, 3), target: 121 }).size).toBe(2)
  })

  it('labels the gap by share of the target, for 4 players', () => {
    const m = behindInfo({ players: mk(88, 87, 83, 74), target: 121 })
    expect(m.get(1)).toMatchObject({ leader: true })
    expect(m.get(2)).toMatchObject({ gap: 1, name: 'Barely behind' })
    expect(m.get(3)).toMatchObject({ gap: 5, name: 'Right on their heels' })
    expect(m.get(4)).toMatchObject({ gap: 14, name: 'Still very much in it', tier: 0 })
  })

  it('handles edges at a cutoff', () => {
    // 2% of 100 is exactly 2
    expect(behindInfo({ players: mk(50, 48), target: 100 }).get(2).name).toBe('Barely behind')
    expect(behindInfo({ players: mk(50, 47), target: 100 }).get(2).name).toBe('Just behind')
    expect(behindInfo({ players: mk(100, 0), target: 100 }).get(2).name).toBe('Technically still playing')
  })

  it('shows tied leaders as leading', () => {
    const m = behindInfo({ players: mk(60, 60, 40), target: 121 })
    expect(m.get(1).leader).toBe(true)
    expect(m.get(2).leader).toBe(true)
    expect(m.get(3).leader).toBe(false)
  })

  it('flips for lowest-wins games', () => {
    const m = behindInfo({ players: mk(20, 45, 30), target: 100, lowestWins: true })
    expect(m.get(1).leader).toBe(true)
    expect(m.get(2)).toMatchObject({ gap: 25, name: 'Rear-view mirror' })
    expect(m.get(3).gap).toBe(10)
  })

  it('uses the leader score when there is no target', () => {
    const m = behindInfo({ players: mk(100, 90, 20) })
    expect(m.get(2)).toMatchObject({ gap: 10, name: 'One hand away' })
    expect(m.get(3).name).toBe('Witness protection')
    expect(behindInfo({ players: mk(9, 2) }).size).toBe(0)
  })

  it('flags skunk watch only for cribbage with a leader at 100 or more', () => {
    const on = behindInfo({ players: mk(104, 95, 52), target: 121, skunk: true })
    expect(on.get(2).skunk).toBe(false)
    expect(on.get(3).skunk).toBe(true)
    expect(behindInfo({ players: mk(99, 50), target: 121, skunk: true }).get(2).skunk).toBe(false)
    expect(behindInfo({ players: mk(104, 52), target: 121 }).get(2).skunk).toBe(false)
  })

  it('returns nothing for one player', () => {
    expect(behindInfo({ players: mk(50), target: 121 }).size).toBe(0)
  })
})
