import { SKUNK_LINE } from './gameResult.js'

/** 25 labels, shortest gap first. `upTo` is the gap as a percent of the target. Dense near the leader, since huge gaps are rare. */
export const BEHIND_LADDER = [
  ['Barely behind', 2], ['Just behind', 4], ['Right on their heels', 6], ['Within reach', 8], ['One hand away', 10],
  ['Still very much in it', 12.5], ['Hanging in there', 15], ['Slipping', 18], ['Losing ground', 21], ['Rear-view mirror', 25],
  ['Quite behind', 29], ['Properly behind', 33], ['Way back', 37], ['Different zip code', 41], ['Long way back', 45],
  ['Deep in the hole', 50], ['Seriously far behind', 55], ['Ridiculously behind', 60], ['Absurdly behind', 65], ['Still playing?', 70],
  ['Send a search party', 76], ['Witness protection', 82], ['Pack it in', 88], ['Lost at sea', 94], ['Technically still playing', Infinity],
].map(([name, upTo]) => ({ name, upTo }))

/** Color group for the gap box: 0 slate, 1 amber, 2 orange, 3 red. */
export const behindTier = (index) => (index < 6 ? 0 : index < 12 ? 1 : index < 19 ? 2 : 3)

const QUIET_FRACTION = 0.1

/**
 * How far each player trails the leader.
 * players: [{ id, score }]. target: score that ends the game (or null). lowestWins: lower score leads.
 * skunk: cribbage only, adds the Skunk Watch flag.
 * Returns a Map of id -> { leader, gap, name, index, tier, skunk, tickScore }, or an empty Map until the leader has
 * reached 10% of the target (or 10 points with no target).
 */
export function behindInfo({ players = [], target = null, lowestWins = false, skunk = false }) {
  const out = new Map()
  if (players.length < 2) return out
  const scores = players.map((p) => p.score || 0)
  const best = lowestWins ? Math.min(...scores) : Math.max(...scores)
  const basis = target > 0 ? target : Math.abs(best)
  const quietAt = target > 0 ? target * QUIET_FRACTION : 10
  const progress = lowestWins ? Math.max(...scores) : best
  if (progress < quietAt || basis <= 0) return out
  for (const p of players) {
    const score = p.score || 0
    const gap = lowestWins ? score - best : best - score
    if (gap <= 0) {
      out.set(p.id, { leader: true, gap: 0, tickScore: best })
      continue
    }
    const pct = (gap / basis) * 100
    const index = BEHIND_LADDER.findIndex((row) => pct <= row.upTo)
    out.set(p.id, {
      leader: false,
      gap,
      name: BEHIND_LADDER[index].name,
      index,
      tier: behindTier(index),
      skunk: skunk && !lowestWins && best >= 100 && score < SKUNK_LINE,
      tickScore: best,
    })
  }
  return out
}
