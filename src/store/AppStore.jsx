import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { loadState, saveState } from '../lib/storage'
import { PRESETS, normalizeTemplate } from '../data/presets'
import { uid } from '../lib/id'

const Ctx = createContext(null)

export function AppStoreProvider({ children }) {
  const [state, setState] = useState(loadState)
  const stateRef = useRef(state)
  stateRef.current = state

  // Guardado automático en cada cambio y, por seguridad, al ocultar/cerrar la app.
  useEffect(() => {
    saveState(state)
  }, [state])
  useEffect(() => {
    const flush = () => saveState(stateRef.current)
    document.addEventListener('visibilitychange', flush)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', flush)
      window.removeEventListener('pagehide', flush)
    }
  }, [])

  const games = useMemo(
    () => [...PRESETS, ...state.customGames].map(normalizeTemplate),
    [state.customGames],
  )

  const getGame = useCallback((id) => games.find((g) => g.id === id) ?? null, [games])

  const saveGame = useCallback((game) => {
    const g = { ...game, id: game.id ?? uid(), builtin: false, category: 'custom', updatedAt: Date.now() }
    setState((s) => {
      const exists = s.customGames.some((x) => x.id === g.id)
      return {
        ...s,
        customGames: exists ? s.customGames.map((x) => (x.id === g.id ? g : x)) : [...s.customGames, g],
      }
    })
    return g.id
  }, [])

  const deleteGame = useCallback((id) => {
    setState((s) => ({ ...s, customGames: s.customGames.filter((g) => g.id !== id) }))
  }, [])

  const getMatch = useCallback((id) => state.matches.find((m) => m.id === id) ?? null, [state.matches])

  const addMatch = useCallback((match) => {
    setState((s) => ({
      ...s,
      matches: [match, ...s.matches],
      lastPlayers: match.players.map(({ name, color }) => ({ name, color })),
    }))
  }, [])

  const updateMatch = useCallback((id, fn) => {
    setState((s) => ({ ...s, matches: s.matches.map((m) => (m.id === id ? fn(m) : m)) }))
  }, [])

  const deleteMatch = useCallback((id) => {
    setState((s) => ({ ...s, matches: s.matches.filter((m) => m.id !== id) }))
  }, [])

  const clearHistory = useCallback(() => {
    setState((s) => ({ ...s, matches: s.matches.filter((m) => m.status !== 'finished') }))
  }, [])

  const value = {
    state, games, getGame, saveGame, deleteGame,
    getMatch, addMatch, updateMatch, deleteMatch, clearHistory,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)
