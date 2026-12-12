import { useState } from 'react'
import { EllipsisVertical, Undo2, Flag, Trash2, Home } from 'lucide-react'
import { useStore } from '../store/AppStore'
import { useConfirm } from '../components/Confirm'
import { navigate } from '../lib/router'
import { canUndo, finishManually, undo } from '../lib/matchOps'
import { roundActions, roundLimit } from '../lib/scoring'
import { WIN_TYPES } from '../data/presets'
import { TopBar, IconButton } from '../components/ui'
import BottomSheet from '../components/BottomSheet'
import RoundsBody from '../components/match/RoundsBody'
import CounterBody from '../components/match/CounterBody'
import DiceBody from '../components/match/DiceBody'
import Summary from '../components/match/Summary'

export default function MatchScreen({ matchId, fromHistory: viaHistory }) {
  const { getMatch, updateMatch, deleteMatch } = useStore()
  const confirm = useConfirm()
  const [menu, setMenu] = useState(false)
  const match = getMatch(matchId)

  if (!match) {
    return (
      <div>
        <TopBar title="Partida no encontrada" onBack={() => navigate('home', { replace: true })} />
        <p className="p-6 text-ink-mute">Esta partida ya no existe.</p>
      </div>
    )
  }

  const update = (fn) => updateMatch(matchId, fn)
  const finished = match.status === 'finished'
  const fromHistory = finished && !!viaHistory

  const finish = async () => {
    setMenu(false)
    const ok = await confirm({ title: '¿Terminar la partida?', message: 'Se mostrará el podio con los puntajes actuales.', confirmLabel: 'Terminar' })
    if (ok) update(finishManually)
  }
  const discard = async () => {
    setMenu(false)
    const ok = await confirm({ title: '¿Eliminar partida?', message: 'Se borrará por completo. No se puede deshacer.', confirmLabel: 'Eliminar', danger: true })
    if (ok) {
      deleteMatch(matchId)
      navigate('home', { replace: true })
    }
  }

  const win = WIN_TYPES.find((w) => w.id === match.settings.winType)
  const lim = roundLimit(match)
  const subtitle = finished
    ? 'Partida terminada'
    : [win?.short.replace('X', match.settings.target ?? 'X'), match.template.mode === 'rounds' && `${roundActions(match).length}${lim ? '/' + lim : ''} rondas`]
        .filter(Boolean)
        .join(' · ')

  return (
    <div className="mx-auto min-h-dvh max-w-3xl">
      <TopBar
        title={match.template.name}
        subtitle={subtitle}
        onBack={() => (fromHistory ? history.back() : navigate('home'))}
        right={
          <>
            {!finished && (
              <IconButton label="Deshacer última jugada" onClick={() => update(undo)} disabled={!canUndo(match)}>
                <Undo2 size={22} />
              </IconButton>
            )}
            <IconButton label="Más opciones" onClick={() => setMenu(true)}>
              <EllipsisVertical size={22} />
            </IconButton>
          </>
        }
      />

      {finished ? (
        <Summary match={match} update={update} fromHistory={fromHistory} />
      ) : match.template.mode === 'counter' ? (
        <CounterBody match={match} update={update} onFinish={finish} />
      ) : match.template.mode === 'dice' ? (
        <DiceBody match={match} update={update} onFinish={finish} />
      ) : (
        <RoundsBody match={match} update={update} />
      )}

      <BottomSheet open={menu} onClose={() => setMenu(false)} title="Opciones de la partida">
        <div className="space-y-2 pb-2">
          {!finished && (
            <button onClick={finish} className="flex h-14 w-full items-center gap-3 rounded-2xl bg-chip px-4 font-semibold active:bg-chip-strong">
              <Flag size={20} /> Terminar partida ahora
            </button>
          )}
          <button onClick={() => navigate('home')} className="flex h-14 w-full items-center gap-3 rounded-2xl bg-chip px-4 font-semibold active:bg-chip-strong">
            <Home size={20} /> Ir al inicio (se guarda sola)
          </button>
          <button onClick={discard} className="flex h-14 w-full items-center gap-3 rounded-2xl bg-chip px-4 font-semibold text-neg active:bg-chip-strong">
            <Trash2 size={20} /> Eliminar partida
          </button>
        </div>
      </BottomSheet>
    </div>
  )
}
