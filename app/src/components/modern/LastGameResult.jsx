import { useEffect, useState } from 'react'
import gameAPI from '../../services/gameAPI.js'
import GameOver, { RematchSheet } from './GameOver.jsx'
import RoundHistory from './RoundHistory.jsx'
import { rematchDealer } from '../../utils/gameResult.js'
import { useToast } from '../Toast.jsx'
import { parseError } from '../../utils/errorUtils.js'
import { timeAgo } from '../../utils/timeAgo.js'

/**
 * Shown on Current when there is no active game. Reopens the Game Over screen of the most
 * recently finalized game, so the result and Rematch are still reachable after visiting Stats.
 */
const LastGameResult = ({ sqid, rivalries = [], onNewGame, onRematch, onOpenStats }) => {
  const { addToast } = useToast()
  const [last, setLast] = useState(undefined) // undefined: loading, null: none, else { game, roundState }
  // The Last game card has a Result button; opening the result by itself covered the tab bar
  const [showResult, setShowResult] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [rematchOpen, setRematchOpen] = useState(false)
  const [rematchBusy, setRematchBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await gameAPI.request(`/api/${sqid}/games?finalized=true&limit=1`)
        const game = res?.data?.[0]
        if (!game) return !cancelled && setLast(null)
        const roundState = await gameAPI.getRounds(sqid, game.id)
        if (!cancelled) setLast({ game, roundState })
      } catch {
        if (!cancelled) setLast(null)
      }
    })()
    return () => { cancelled = true }
  }, [sqid])

  // Unfinished games are resumed from New game; here they only get a pointer
  const [unfinishedCount, setUnfinishedCount] = useState(0)
  useEffect(() => {
    let cancelled = false
    gameAPI.getUnfinishedGames(sqid)
      .then((list) => { if (!cancelled && Array.isArray(list)) setUnfinishedCount(list.filter((g) => !g.is_active).length) })
      .catch(() => {}) // offline: no pointer
    return () => { cancelled = true }
  }, [sqid])

  const unfinishedRow = unfinishedCount > 0 && (
    <button type="button" className="flex w-full min-h-12 items-center justify-between rounded-box border border-base-300 bg-base-200 px-3 py-2 text-left" onClick={onNewGame}>
      <span><b>{unfinishedCount === 1 ? '1 unfinished game' : `${unfinishedCount} unfinished games`}</b><span className="text-sm opacity-70"> · resume from New game</span></span>
      <span aria-hidden="true">›</span>
    </button>
  )

  const heading = (
    <header>
      <h2 className="text-2xl font-bold">Current</h2>
      <p className="pc-label">No game in progress</p>
    </header>
  )

  const newGameButton = (
    <button type="button" className="btn btn-primary btn-lg w-full" onClick={onNewGame}>New game</button>
  )

  const noGame = (
    <div className="space-y-3">
      {heading}
      <section className="su-sec">
        <p className="text-base-content/70">Pick a game and players to start scoring.</p>
      </section>
      {unfinishedRow}
      {newGameButton}
    </div>
  )

  if (last === undefined) return <div className="flex justify-center min-h-96 items-center"><div className="loading loading-spinner loading-lg text-primary" /></div>
  if (!last) return noGame

  const { game, roundState } = last
  const g = { ...game, ...roundState.game }
  const players = roundState.players.map((p) => ({ player_id: p.player_id, player_name: p.player_name, score: p.committed_total + (p.draft || 0) }))
  const tracksParts = Array.isArray(g.score_parts) && g.score_parts.length > 0
  const winnerId = g.winner_id || game.winner_id
  const rivalry = rivalries.find((r) => r.id === g.rivalry_id)
  const firstRound = (roundState.rounds || []).filter((r) => !r.is_backfill).sort((a, b) => a.round_number - b.round_number)[0]
  const defaultDealer = rematchDealer(players.map((p) => p.player_id), firstRound?.dealer_id)

  const startRematch = async (dealerId) => {
    setRematchBusy(true)
    try {
      await onRematch({
        game_type_id: g.game_type_id,
        player_ids: players.map((p) => p.player_id),
        win_condition_type: g.win_condition_type,
        win_condition_value: g.win_condition_value,
        ...(dealerId ? { dealer_id: dealerId } : {})
      })
    } catch (error) {
      addToast(`Could not start the rematch: ${parseError(error).message}`, 'error')
      setRematchBusy(false)
    }
  }

  const winner = players.find((p) => p.player_id === winnerId)
  const others = players.filter((p) => p.player_id !== winnerId)
  const when = timeAgo(game.last_activity ?? game.finalized_at ?? game.updated_at)

  return (
    <>
      <div className="space-y-3">
        {heading}
        <section className="su-sec" aria-labelledby="lg-last">
          <h3 id="lg-last" className="pc-label">Last game · {g.game_type_name || 'Game'}</h3>
          {winner && (
            <p><b>{winner.player_name}</b> beat {others.map((p) => p.player_name).join(', ')}</p>
          )}
          <p className="text-3xl font-bold tabular-nums">{[winner, ...others].filter(Boolean).map((p) => p.score).join(' – ')}</p>
          {when && <p className="text-sm opacity-70">{when}</p>}
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className="btn btn-primary min-h-12" onClick={() => { setShowResult(false); setRematchOpen(true) }}>Rematch</button>
            <button type="button" className="btn btn-outline min-h-12" onClick={() => setShowResult(true)}>Result</button>
            <button type="button" className="btn btn-outline min-h-12" onClick={() => setShowHistory(true)}>History</button>
          </div>
        </section>
        {unfinishedRow}
        {newGameButton}
      </div>

      {showResult && winnerId && !showHistory && (
        <GameOver
          game={g}
          players={players}
          winnerId={winnerId}
          showSkunk={tracksParts}
          roundState={roundState}
          sqid={sqid}
          onRematch={() => setRematchOpen(true)}
          onStats={() => onOpenStats?.({ rivalryId: g?.rivalry_id, gameTypeId: g?.game_type_id })}
          onHistory={() => setShowHistory(true)}
          onClose={() => setShowResult(false)}
        />
      )}
      {showHistory && (
        <RoundHistory roundState={roundState} canEdit={false} onClose={() => setShowHistory(false)} />
      )}
      {rematchOpen && (
        <RematchSheet
          game={g}
          players={players}
          showDealer={tracksParts}
          defaultDealerId={defaultDealer}
          busy={rematchBusy}
          onStart={startRematch}
          onCancel={() => setRematchOpen(false)}
        />
      )}
    </>
  )
}

export default LastGameResult
