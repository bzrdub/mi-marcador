import { Trophy, Repeat, Undo2, Home, Play, Medal } from 'lucide-react'
import { ranking, roundActions } from '../../lib/scoring'
import { undo, reopen, createMatch } from '../../lib/matchOps'
import { fmtDate, fmtDuration } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useStore } from '../../store/AppStore'
import { GameIcon } from '../../lib/icons'
import { contrastText } from '../../lib/colors'
import RoundsTable from './RoundsTable'
import MovesLog from './MovesLog'
import Collapsible from './Collapsible'

const PODIUM = [
  { place: 2, h: 'h-24', medal: 'text-ink-soft' },
  { place: 1, h: 'h-32', medal: 'text-gold' },
  { place: 3, h: 'h-16', medal: 'text-amber-700' },
]

export default function Summary({ match, update, fromHistory }) {
  const { addMatch } = useStore()
  const rank = ranking(match)
  const winners = rank.filter((r) => r.position === 1)
  const byIndex = [rank[1], rank[0], rank[2]]
  const rounds = roundActions(match).length

  const rematch = () => {
    const m = createMatch(match.template, match.players.map(({ name, color }) => ({ name, color })), match.settings)
    addMatch(m)
    navigate(`match/${m.id}`, { replace: !fromHistory })
  }

  return (
    <div className="px-4 pb-10">
      <div className="mt-4 text-center">
        <Trophy size={48} className="mx-auto text-gold" />
        <p className="mt-2 text-sm tracking-wide text-ink-mute uppercase">{winners.length > 1 ? 'Empate' : 'Ganador'}</p>
        <h2 className="text-3xl font-black">{winners.map((w) => w.player.name).join(' y ')}</h2>
        <p className="mt-1 text-ink-mute">
          {winners[0]?.total} pts
          {match.finishReason && match.finishReason !== 'manual' ? ` · ${match.finishReason}` : ''}
        </p>
      </div>

      {/* Podio */}
      <div className="mt-6 flex items-end justify-center gap-2">
        {PODIUM.map((slot, i) => {
          const r = byIndex[i]
          if (!r) return <div key={i} className="w-1/3 max-w-32" />
          return (
            <div key={i} className="flex w-1/3 max-w-32 flex-col items-center">
              <span className="max-w-full truncate font-bold">{r.player.name}</span>
              <span className="text-2xl font-black tabular-nums">{r.total}</span>
              <div
                className={`mt-1 flex w-full ${PODIUM.find((s) => s.place === r.position)?.h ?? slot.h} flex-col items-center justify-start rounded-t-2xl border-2 border-b-0 border-ink pt-2`}
                style={{ background: r.player.color, color: contrastText(r.player.color) }}
              >
                <Medal size={22} />
                <span className="text-2xl font-black">{r.position}°</span>
              </div>
            </div>
          )
        })}
      </div>

      {rank.length > 3 && (
        <ol className="mt-4 space-y-1">
          {rank.slice(3).map((r) => (
            <li key={r.player.id} className="flex items-center gap-3 rounded-xl bg-card px-3 py-2">
              <b className="w-8 text-ink-mute">{r.position}°</b>
              <span className="h-3 w-3 rounded-full" style={{ background: r.player.color }} />
              <span className="flex-1 truncate">{r.player.name}</span>
              <b className="tabular">{r.total}</b>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4 flex items-center justify-center gap-2 text-sm text-ink-mute">
        <GameIcon name={match.template.icon} size={16} style={{ color: match.template.color }} />
        {match.template.name} · {fmtDate(match.startedAt)} · {fmtDuration((match.finishedAt ?? Date.now()) - match.startedAt)}
        {rounds > 0 && ` · ${rounds} rondas`}
      </div>

      <div className="mt-6 space-y-2">
        <button onClick={rematch} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-accent text-lg font-bold text-white shadow-token-sm active:bg-accent-strong">
          <Repeat size={22} /> Revancha (mismos jugadores)
        </button>
        {!fromHistory && (
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => update(undo)} className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-ink/20 bg-chip font-bold active:bg-chip-strong">
              <Undo2 size={20} /> Deshacer última
            </button>
            {match.finishReason === 'manual' ? (
              <button onClick={() => update(reopen)} className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-ink/20 bg-chip font-bold active:bg-chip-strong">
                <Play size={20} /> Seguir jugando
              </button>
            ) : (
              <button onClick={() => navigate('home', { replace: true })} className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-ink/20 bg-chip font-bold active:bg-chip-strong">
                <Home size={20} /> Inicio
              </button>
            )}
          </div>
        )}
        {(fromHistory || match.finishReason === 'manual') && (
          <button onClick={() => navigate('home', { replace: true })} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink/20 bg-chip font-bold active:bg-chip-strong">
            <Home size={20} /> Inicio
          </button>
        )}
      </div>

      {match.template.mode === 'rounds' ? (
        <Collapsible title="Detalle por rondas" defaultOpen={rounds > 0} count={rounds}>
          <RoundsTable match={match} />
        </Collapsible>
      ) : (
        <Collapsible title="Historial de jugadas" count={match.actions.length}>
          <MovesLog match={match} />
        </Collapsible>
      )}
    </div>
  )
}
