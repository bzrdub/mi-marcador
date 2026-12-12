import { fmtSigned, fmtTime } from '../../lib/format'

// Lista de jugadas (más reciente primero). Opcionalmente filtrada por jugador.
export default function MovesLog({ match, playerId, limit }) {
  const players = Object.fromEntries(match.players.map((p) => [p.id, p]))
  const cats = Object.fromEntries((match.template.dice?.categories ?? []).map((c) => [c.id, c]))
  let rows = []
  for (const a of match.actions) {
    for (const it of a.items) {
      if (playerId && it.playerId !== playerId) continue
      rows.push({ key: a.id + it.playerId, ts: a.ts, it, round: a.round })
    }
  }
  rows.reverse()
  if (limit) rows = rows.slice(0, limit)
  if (rows.length === 0) return <p className="py-3 text-sm text-ink-mute">Sin jugadas todavía.</p>
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line">
      {rows.map(({ key, ts, it, round }) => {
        const p = players[it.playerId]
        const cat = it.category ? cats[it.category] : null
        return (
          <li key={key} className="flex items-center gap-3 px-3 py-2">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: p?.color }} />
            <span className="min-w-0 flex-1 truncate">
              {!playerId && <b className="mr-1">{p?.name}</b>}
              {cat && <span className="text-ink-mute">{cat.label}{it.label ? ` · ${it.label}` : ''}</span>}
              {round && <span className="text-ink-mute">Ronda {round}</span>}
            </span>
            <span className={`font-bold tabular-nums ${it.crossed ? 'text-ink-mute line-through' : it.value < 0 ? 'text-neg' : 'text-pos'}`}>
              {it.crossed ? 'Tachado' : cat ? it.value : fmtSigned(it.value)}
            </span>
            <span className="w-12 text-right text-xs text-ink-mute">{fmtTime(ts)}</span>
          </li>
        )
      })}
    </ul>
  )
}
