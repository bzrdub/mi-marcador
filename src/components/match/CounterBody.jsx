import { useState } from 'react'
import { Crown, Keyboard, Undo2, Plus, Minus, Flag } from 'lucide-react'
import { leaders, totals, needsTarget } from '../../lib/scoring'
import { addMove, undo, canUndo } from '../../lib/matchOps'
import { fmtSigned } from '../../lib/format'
import BottomSheet from '../BottomSheet'
import Keypad, { parseKeypad } from '../Keypad'
import { BottomBar } from '../ui'
import QuickSetSwitch, { activeQuickButtons } from './QuickSetSwitch'
import MovesLog from './MovesLog'
import Collapsible from './Collapsible'
import TargetBar from './TargetBar'

function KeypadSheet({ match, playerId, onClose, update }) {
  const player = match.players.find((p) => p.id === playerId)
  const [value, setValue] = useState('')
  const n = parseKeypad(value)
  const apply = (sign) => {
    if (!n) return
    update((m) => addMove(m, playerId, sign * Math.abs(n)))
    setValue('')
    onClose()
  }
  return (
    <BottomSheet
      open
      onClose={onClose}
      title={player.name}
      subtitle={`Total actual: ${totals(match)[playerId]}`}
      accent={player.color}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => apply(-1)} disabled={!n} className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-neg text-white text-lg font-bold active:bg-neg-strong disabled:opacity-30">
            <Minus size={20} /> Restar
          </button>
          <button onClick={() => apply(1)} disabled={!n} className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-pos text-white text-lg font-bold active:bg-pos-strong disabled:opacity-30">
            <Plus size={20} /> Sumar
          </button>
        </div>
      }
    >
      <div className="mb-3 rounded-2xl bg-paper py-3 text-center text-5xl font-black tabular-nums">{value === '' ? '0' : value.replace('-', '')}</div>
      <Keypad value={value} onChange={setValue} allowNegative={false} />
      <h3 className="mt-5 mb-2 text-sm font-semibold text-ink-mute uppercase">Jugadas de {player.name}</h3>
      <MovesLog match={match} playerId={playerId} />
    </BottomSheet>
  )
}

export default function CounterBody({ match, update, onFinish }) {
  const [keypadFor, setKeypadFor] = useState(null)
  const tot = totals(match)
  const lead = leaders(match, tot)
  const quick = activeQuickButtons(match)
  const showTarget = needsTarget(match.settings.winType)
  const compact = match.players.length > 6

  return (
    <>
      <div className="px-4 pb-36">
        {showTarget && <p className="mt-3 text-center text-sm text-ink-mute">Meta: {match.settings.target} puntos</p>}
        {match.template.quickSets && (
          <div className="mt-3">
            <QuickSetSwitch match={match} update={update} />
          </div>
        )}
        <div className={`mt-3 grid gap-2 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
          {match.players.map((p) => (
            <div key={p.id} className="rounded-2xl border-2 border-ink bg-card p-3 shadow-token-sm" style={{ borderLeft: `10px solid ${p.color}` }}>
              <div className="flex items-center gap-2">
                <button onClick={() => setKeypadFor(p.id)} className="flex min-h-11 min-w-0 flex-1 items-center gap-1 text-left" aria-label={`Teclado e historial de ${p.name}`}>
                  {lead.includes(p.id) && <Crown size={18} className="shrink-0 text-gold" />}
                  <span className="truncate text-lg font-bold">{p.name}</span>
                </button>
                <span key={tot[p.id]} className={`${compact ? 'text-4xl' : 'text-5xl'} animate-[pop_.25s_ease-out] font-black tabular-nums`} aria-label={`Total de ${p.name}`}>
                  {tot[p.id]}
                </span>
              </div>
              {showTarget && <TargetBar value={tot[p.id]} target={match.settings.target} color={p.color} />}
              <div className="mt-2 flex flex-wrap gap-2">
                {quick.map((q) => (
                  <button
                    key={q}
                    onClick={() => update((m) => addMove(m, p.id, q))}
                    className={`h-12 min-w-14 flex-1 rounded-xl px-2 text-lg font-bold ${q < 0 ? 'bg-neg-soft text-neg' : 'bg-pos-soft text-pos-strong'}`}
                    aria-label={`${fmtSigned(q)} a ${p.name}`}
                  >
                    {fmtSigned(q)}
                  </button>
                ))}
                <button
                  onClick={() => setKeypadFor(p.id)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl bg-chip px-3 font-semibold active:bg-chip-strong ${match.template.keypadFirst ? 'flex-[2]' : 'min-w-14 flex-1'}`}
                  aria-label={`Anotar con teclado a ${p.name}`}
                >
                  <Keyboard size={20} /> {match.template.keypadFirst && 'Anotar jugada'}
                </button>
              </div>
            </div>
          ))}
        </div>

        <Collapsible title="Historial de jugadas" count={match.actions.length}>
          <MovesLog match={match} />
        </Collapsible>
      </div>

      <BottomBar>
        <button
          onClick={() => update(undo)}
          disabled={!canUndo(match)}
          className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-ink/20 bg-chip text-lg font-bold active:bg-chip-strong disabled:opacity-30"
          aria-label="Deshacer última jugada"
        >
          <Undo2 size={22} /> Deshacer
        </button>
        <button onClick={onFinish} className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-accent text-lg font-bold text-white shadow-token-sm active:bg-accent-strong">
          <Flag size={20} /> Terminar
        </button>
      </BottomBar>

      {keypadFor && <KeypadSheet match={match} playerId={keypadFor} update={update} onClose={() => setKeypadFor(null)} />}
    </>
  )
}
