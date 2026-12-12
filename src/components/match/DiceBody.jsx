import { useState } from 'react'
import { Undo2, X, Flag } from 'lucide-react'
import { diceGrid, diceTotals, diceCurrentPlayer, leaders, totals } from '../../lib/scoring'
import { addDice, undo, canUndo } from '../../lib/matchOps'
import BottomSheet from '../BottomSheet'
import Keypad, { parseKeypad } from '../Keypad'
import { BottomBar } from '../ui'
import MovesLog from './MovesLog'
import Collapsible from './Collapsible'

function DiceSheet({ match, playerId, category, onClose, update }) {
  const player = match.players.find((p) => p.id === playerId)
  const grid = diceGrid(match)
  const cell = grid[playerId]?.[category.id]
  const [value, setValue] = useState('')

  const score = (v, extra = {}) => {
    update((m) => addDice(m, playerId, category.id, v, extra))
    onClose()
  }
  const cross = () => score(0, { crossed: true })

  let body
  if (category.kind === 'upper') {
    const f = category.face
    body = (
      <>
        <p className="mb-2 text-sm text-ink-mute">¿Cuántos dados con {f}?</p>
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => score(n * f, { label: `${n}×${f}` })} className="flex h-16 flex-col items-center justify-center rounded-2xl bg-chip active:bg-chip-strong">
              <span className="text-2xl font-black">{n * f}</span>
              <span className="text-xs text-ink-mute">{n}×{f}</span>
            </button>
          ))}
        </div>
      </>
    )
  } else if (category.kind === 'options') {
    body = (
      <div className="space-y-2">
        {category.options.map((o) => (
          <button
            key={o.label}
            onClick={() => score(o.value, { label: o.label, instantWin: !!o.instantWin })}
            className={`flex h-14 w-full items-center justify-between rounded-2xl px-4 text-lg font-bold ${o.instantWin ? 'bg-gold text-ink' : 'bg-chip'}`}
          >
            <span>{o.label}</span>
            <span className="tabular">{o.value}</span>
          </button>
        ))}
      </div>
    )
  } else if (category.kind === 'sum') {
    const n = parseKeypad(value)
    body = (
      <>
        <p className="mb-2 text-sm text-ink-mute">Suma de todos los dados</p>
        <div className="mb-3 rounded-2xl bg-paper py-3 text-center text-5xl font-black tabular-nums">{value || '0'}</div>
        <Keypad value={value} onChange={(v) => (parseKeypad(v) ?? 0) <= (category.max ?? 999) && setValue(v)} allowNegative={false} />
        <button onClick={() => score(n)} disabled={!n} className="mt-3 h-14 w-full rounded-2xl bg-accent text-white text-lg font-bold disabled:opacity-30">
          Anotar {n ?? ''}
        </button>
      </>
    )
  } else if (category.kind === 'repeat') {
    const req = category.requires ? grid[playerId]?.[category.requires] : true
    const ok = category.requires ? req && !req.crossed && req.value > 0 : true
    body = ok ? (
      <button onClick={() => score(category.value)} className="h-14 w-full rounded-2xl bg-accent text-white text-lg font-bold">
        Sumar +{category.value}
      </button>
    ) : (
      <p className="text-ink-mute">Primero hay que anotar un Yahtzee (50) para sumar este bonus.</p>
    )
  }

  return (
    <BottomSheet open onClose={onClose} title={`${category.label}`} subtitle={player.name} accent={player.color}>
      {cell && category.kind !== 'repeat' && (
        <p className="mb-3 rounded-xl bg-gold-soft px-3 py-2 text-sm text-ink">
          Ya tiene {cell.crossed ? 'tachado' : cell.value}. Si eliges otro valor, se corrige.
        </p>
      )}
      {body}
      {category.kind !== 'repeat' && (
        <button onClick={cross} className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-neg text-lg font-bold text-neg active:bg-neg-soft">
          <X size={20} /> Tachar (0)
        </button>
      )}
    </BottomSheet>
  )
}

export default function DiceBody({ match, update, onFinish }) {
  const [sel, setSel] = useState(null)
  const grid = diceGrid(match)
  const dt = diceTotals(match, grid)
  const lead = leaders(match, totals(match))
  const current = diceCurrentPlayer(match, grid)
  const cats = match.template.dice.categories
  const upperCats = cats.filter((c) => c.section === 'upper')
  const lowerCats = cats.filter((c) => c.section !== 'upper')
  const bonusRule = match.settings.upperBonus

  const cellBtn = (p, c) => {
    const cell = grid[p.id]?.[c.id]
    return (
      <td key={p.id} className={`p-0.5 ${p.id === current ? 'bg-gold-soft/60' : ''}`}>
        <button
          onClick={() => setSel({ playerId: p.id, category: c })}
          aria-label={`${c.label} de ${p.name}`}
          className={`h-11 w-full min-w-14 rounded-lg text-lg font-bold tabular-nums active:bg-chip-strong ${
            cell ? (cell.crossed ? 'bg-card text-ink/30' : 'border-2 border-ink bg-card text-ink') : 'border border-dashed border-line text-ink/30'
          }`}
        >
          {cell ? (cell.crossed ? <X size={18} className="mx-auto" /> : cell.value) : '·'}
        </button>
      </td>
    )
  }

  const sumRow = (label, fn, strong) => (
    <tr className={strong ? 'bg-card text-lg font-black' : 'text-sm font-semibold text-ink-soft'}>
      <td className={`sticky left-0 z-10 px-2 py-2 ${strong ? 'bg-card' : 'bg-paper'}`}>{label}</td>
      {match.players.map((p) => (
        <td key={p.id} className="px-1 py-2 text-center tabular-nums">{fn(p)}</td>
      ))}
    </tr>
  )

  return (
    <>
      <div className="px-2 pb-36">
        <p className="mt-3 px-2 text-sm text-ink-mute">
          Turno de <b style={{ color: match.players.find((p) => p.id === current)?.color }}>{match.players.find((p) => p.id === current)?.name}</b>. Toca una casilla para anotar o tachar.
        </p>
        <div className="mt-2 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-card">
                <th className="sticky left-0 z-10 bg-card px-2 py-2 text-left text-sm text-ink-mute">Categoría</th>
                {match.players.map((p) => (
                  <th key={p.id} className={`px-1 py-2 text-center text-sm ${p.id === current ? 'bg-gold-soft' : ''}`}>
                    <span className="mx-auto mb-1 block h-1.5 w-6 rounded-full" style={{ background: p.color }} />
                    <span className="block max-w-20 truncate">
                      {lead.includes(p.id) && '👑 '}
                      {p.name}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {upperCats.map((c) => (
                <tr key={c.id}>
                  <td className="sticky left-0 z-10 bg-paper px-2 text-sm font-semibold whitespace-nowrap">{c.label}</td>
                  {match.players.map((p) => cellBtn(p, c))}
                </tr>
              ))}
              {sumRow('Subtotal', (p) => dt[p.id].upper)}
              {bonusRule &&
                sumRow(`Bonus (≥${bonusRule.threshold})`, (p) =>
                  dt[p.id].bonus ? <span className="text-pos">+{dt[p.id].bonus}</span> : <span className="text-ink-mute">faltan {Math.max(0, bonusRule.threshold - dt[p.id].upper)}</span>,
                )}
              {lowerCats.map((c) => (
                <tr key={c.id} className="first:border-t">
                  <td className="sticky left-0 z-10 bg-paper px-2 text-sm font-semibold whitespace-nowrap">{c.label}</td>
                  {match.players.map((p) => cellBtn(p, c))}
                </tr>
              ))}
              {sumRow('Total', (p) => dt[p.id].total, true)}
            </tbody>
          </table>
        </div>
        <div className="px-2">
          <Collapsible title="Historial de jugadas" count={match.actions.length}>
            <MovesLog match={match} />
          </Collapsible>
        </div>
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

      {sel && <DiceSheet match={match} playerId={sel.playerId} category={sel.category} update={update} onClose={() => setSel(null)} />}
    </>
  )
}
