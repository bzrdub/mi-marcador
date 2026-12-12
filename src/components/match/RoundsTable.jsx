import { roundActions, roundName, totals } from '../../lib/scoring'

// Tabla ronda a ronda con columna de rondas fija y desplazamiento horizontal.
export default function RoundsTable({ match }) {
  const rounds = roundActions(match)
  const tot = totals(match)
  if (rounds.length === 0) return <p className="py-3 text-sm text-ink-mute">Todavía no hay rondas guardadas.</p>
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full border-collapse text-sm tabular-nums">
        <thead>
          <tr className="bg-card">
            <th className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-semibold text-ink-mute">Ronda</th>
            {match.players.map((p) => (
              <th key={p.id} className="min-w-16 px-2 py-2 text-center font-semibold">
                <span className="mx-auto mb-1 block h-1.5 w-6 rounded-full" style={{ background: p.color }} />
                <span className="block max-w-20 truncate">{p.name}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rounds.map((r, i) => (
            <tr key={r.id} className="border-t border-line">
              <td className="sticky left-0 z-10 bg-paper px-3 py-2 whitespace-nowrap">
                <b>{i + 1}</b>
                {roundName(match, i) && <span className="ml-2 text-xs text-ink-mute">{roundName(match, i)}</span>}
              </td>
              {match.players.map((p) => {
                const it = r.items.find((x) => x.playerId === p.id)
                return (
                  <td key={p.id} className={`px-2 py-2 text-center ${it?.winner || it?.value === 0 ? 'text-pos' : it?.value < 0 ? 'text-neg' : ''}`}>
                    {it ? it.value : '–'}
                  </td>
                )
              })}
            </tr>
          ))}
          <tr className="border-t-2 border-line bg-card font-bold">
            <td className="sticky left-0 z-10 bg-card px-3 py-2">Total</td>
            {match.players.map((p) => (
              <td key={p.id} className="px-2 py-2 text-center text-base">{tot[p.id]}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
