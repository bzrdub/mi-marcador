import { Trash2, Trophy } from 'lucide-react'
import { useStore } from '../store/AppStore'
import { useConfirm } from '../components/Confirm'
import { navigate } from '../lib/router'
import { ranking } from '../lib/scoring'
import { fmtDate } from '../lib/format'
import { GameIcon } from '../lib/icons'
import { TopBar, IconButton } from '../components/ui'

export default function History() {
  const { state, deleteMatch, clearHistory } = useStore()
  const confirm = useConfirm()
  const finished = state.matches.filter((m) => m.status === 'finished').sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0))

  const clearAll = async () => {
    const ok = await confirm({ title: '¿Borrar todo el historial?', message: `Se eliminarán ${finished.length} partidas terminadas.`, confirmLabel: 'Borrar', danger: true })
    if (ok) clearHistory()
  }
  const remove = async (m) => {
    const ok = await confirm({ title: '¿Eliminar esta partida?', confirmLabel: 'Eliminar', danger: true })
    if (ok) deleteMatch(m.id)
  }

  return (
    <div className="mx-auto min-h-dvh max-w-3xl pb-10">
      <TopBar
        title="Historial"
        subtitle={`${finished.length} partidas terminadas`}
        onBack={() => navigate('home')}
        right={
          finished.length > 0 && (
            <IconButton label="Borrar historial" onClick={clearAll}>
              <Trash2 size={20} />
            </IconButton>
          )
        }
      />
      <div className="space-y-2 px-4 pt-4">
        {finished.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line p-8 text-center text-ink-mute">
            Aquí aparecerán tus partidas terminadas.
          </div>
        )}
        {finished.map((m) => {
          const rank = ranking(m)
          const winners = rank.filter((r) => r.position === 1)
          return (
            <div key={m.id} className="flex items-center gap-2 rounded-2xl border border-line bg-card p-2 pl-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: m.template.color + '26', color: m.template.color }}>
                <GameIcon name={m.template.icon} size={22} />
              </span>
              <button onClick={() => navigate(`match/${m.id}/h`)} className="min-h-11 min-w-0 flex-1 text-left">
                <span className="block truncate font-bold">{m.template.name}</span>
                <span className="flex items-center gap-1 truncate text-sm text-ink-mute">
                  <Trophy size={14} className="shrink-0 text-gold" />
                  <span className="truncate">
                    {winners.map((w) => w.player.name).join(' y ')} ({winners[0]?.total}) · {m.players.length} jug. · {fmtDate(m.finishedAt ?? m.updatedAt)}
                  </span>
                </span>
              </button>
              <IconButton label="Eliminar partida" onClick={() => remove(m)}>
                <Trash2 size={18} className="text-ink-mute" />
              </IconButton>
            </div>
          )
        })}
      </div>
    </div>
  )
}
