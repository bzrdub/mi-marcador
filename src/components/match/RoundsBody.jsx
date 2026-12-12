import { useState } from 'react'
import { Crown, Check, Undo2, Trophy, ChevronRight, X } from 'lucide-react'
import { leaders, roundActions, roundLimit, roundName, totals, needsTarget } from '../../lib/scoring'
import { commitRound, setDraft, setDraftWinner, undo, canUndo, winnerSum } from '../../lib/matchOps'
import { fmtSigned } from '../../lib/format'
import BottomSheet from '../BottomSheet'
import Keypad, { parseKeypad } from '../Keypad'
import { BottomBar } from '../ui'
import QuickSetSwitch, { activeQuickButtons } from './QuickSetSwitch'
import RoundsTable from './RoundsTable'
import Collapsible from './Collapsible'
import TargetBar from './TargetBar'

function PlayerRoundSheet({ match, playerId, onClose, onNext, update }) {
  const player = match.players.find((p) => p.id === playerId)
  const initial = match.draft[playerId]
  const [value, setValue] = useState(initial != null ? String(initial) : '')
  const quick = activeQuickButtons(match)
  const wa = match.template.winnerAction
  const round = roundActions(match).length + 1
  const isWinner = match.draftWinner === playerId

  const addQuick = (n) => setValue(String((parseKeypad(value) ?? 0) + n))
  const save = (v = parseKeypad(value)) => update((m) => setDraft(m, playerId, v))

  const idx = match.players.findIndex((p) => p.id === playerId)
  const hasNext = idx < match.players.length - 1

  const done = (next) => {
    const v = parseKeypad(value)
    if (!(v == null && (isWinner || initial == null))) save(v)
    next ? onNext() : onClose()
  }

  return (
    <BottomSheet
      open
      onClose={() => done(false)}
      title={player.name}
      subtitle={`Ronda ${round}${roundName(match, round - 1) ? ' · ' + roundName(match, round - 1) : ''}`}
      accent={player.color}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => done(false)} className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-ink/20 bg-chip text-lg font-bold active:bg-chip-strong">
            <Check size={20} /> Listo
          </button>
          <button
            onClick={() => done(true)}
            disabled={!hasNext}
            className="flex h-14 items-center justify-center gap-1 rounded-2xl border-2 border-ink bg-accent text-lg font-bold text-white shadow-token-sm active:bg-accent-strong disabled:opacity-30"
          >
            Siguiente <ChevronRight size={20} />
          </button>
        </div>
      }
    >
      <div className="sticky top-0 z-10 -mx-1 mb-3 flex items-center rounded-2xl bg-paper px-3 py-2 border-2 border-ink">
        <span className="w-10" />
        <span className="flex-1 text-center">
          {isWinner && value === '' ? (
            <span className="text-2xl font-bold text-pos">Ganador · +{winnerSum(match)}</span>
          ) : (
            <span className={`text-4xl font-black tabular-nums ${parseKeypad(value) < 0 ? 'text-neg' : ''}`} data-testid="draft-value">{value === '' ? '—' : value}</span>
          )}
        </span>
        <button onClick={() => setValue('')} className="grid h-10 w-10 place-items-center rounded-full text-ink-mute active:bg-chip" aria-label="Borrar valor">
          <X size={20} />
        </button>
      </div>

      {wa && (
        <button
          onClick={() => {
            if (wa.type === 'zero') {
              save(0)
              hasNext ? onNext() : onClose()
            } else {
              update((m) => setDraftWinner(m, playerId))
              hasNext ? onNext() : onClose()
            }
          }}
          className="mb-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-pos text-white text-lg font-bold active:bg-pos-strong"
        >
          <Trophy size={20} /> {wa.label}
        </button>
      )}

      {quick.length > 0 && (
        <>
          <QuickSetSwitch match={match} update={update} />
          <div className="my-2 grid grid-cols-3 gap-2">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => addQuick(q)}
                className={`h-12 rounded-2xl text-xl font-bold ${q < 0 ? 'bg-neg-soft text-neg' : 'bg-pos-soft text-pos-strong'}`}
              >
                {fmtSigned(q)}
              </button>
            ))}
          </div>
        </>
      )}

      <Keypad value={value} onChange={setValue} compact />
    </BottomSheet>
  )
}

export default function RoundsBody({ match, update }) {
  const [editing, setEditing] = useState(null)
  const tot = totals(match)
  const lead = leaders(match, tot)
  const round = roundActions(match).length + 1
  const lim = roundLimit(match)
  const name = roundName(match, round - 1)
  const draftCount = match.draftOrder.length
  const allEntered = match.players.every((p) => match.draft[p.id] != null || match.draftWinner === p.id)

  return (
    <>
      <div className="px-4 pb-36">
        <div className="mt-3 rounded-2xl border-2 border-ink bg-ink px-4 py-3 text-paper shadow-token-sm">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-2xl font-black">
              Ronda {round}
              {lim && <span className="font-sans text-base font-semibold text-paper/60"> de {lim}</span>}
            </h2>
            {needsTarget(match.settings.winType) && <span className="text-sm font-semibold text-paper/70 tabular-nums">Meta {match.settings.target}</span>}
          </div>
          {name && <p className="font-display text-xl font-bold text-gold italic">{name}</p>}
          <p className="mt-1 text-xs text-paper/60">Toca a cada jugador para anotar sus puntos de esta ronda.</p>
        </div>

        {match.template.quickSets && (
          <div className="mt-3">
            <QuickSetSwitch match={match} update={update} />
          </div>
        )}

        <ul className="mt-3 space-y-2">
          {match.players.map((p) => {
            const d = match.draft[p.id]
            const isW = match.draftWinner === p.id
            return (
              <li key={p.id}>
                <button
                  onClick={() => setEditing(p.id)}
                  className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-ink bg-card py-2 pr-2 pl-3 text-left shadow-token-sm active:bg-chip"
                  aria-label={`Anotar a ${p.name}`}
                >
                  <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: p.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 text-lg font-bold">
                      {lead.includes(p.id) && <Crown size={16} className="shrink-0 text-gold" />}
                      <span className="truncate">{p.name}</span>
                    </span>
                    {needsTarget(match.settings.winType) && <TargetBar value={tot[p.id]} target={match.settings.target} color={p.color} />}
                  </span>
                  <span className="text-3xl font-black tabular-nums">{tot[p.id]}</span>
                  <span
                    className={`grid h-12 min-w-16 place-items-center rounded-xl px-2 text-lg font-bold tabular-nums ${
                      isW ? 'bg-pos text-white text-white' : d == null ? 'border-2 border-dashed border-ink/30 text-ink-mute' : d === 0 ? 'bg-pos-soft text-pos-strong' : 'bg-ink text-paper'
                    }`}
                  >
                    {isW ? `+${winnerSum(match)}` : d == null ? '—' : fmtSigned(d)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        <Collapsible title="Historial de rondas" count={round - 1}>
          <RoundsTable match={match} />
        </Collapsible>
      </div>

      <BottomBar>
        <button
          onClick={() => update(undo)}
          disabled={!canUndo(match)}
          className="flex h-14 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-ink/20 bg-chip text-xs font-semibold active:bg-chip-strong disabled:opacity-30"
          aria-label="Deshacer última jugada"
        >
          <Undo2 size={22} /> Deshacer
        </button>
        <button
          onClick={() => update(commitRound)}
          disabled={draftCount === 0}
          className={`flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl text-lg font-bold disabled:opacity-40 bg-accent text-white border-2 border-ink shadow-token-sm`}
        >
          <Check size={22} /> Guardar ronda {round}
        </button>
      </BottomBar>

      {editing && (
        <PlayerRoundSheet
          key={editing}
          match={match}
          playerId={editing}
          update={update}
          onClose={() => setEditing(null)}
          onNext={() => {
            const i = match.players.findIndex((p) => p.id === editing)
            setEditing(match.players[i + 1]?.id ?? null)
          }}
        />
      )}
    </>
  )
}
