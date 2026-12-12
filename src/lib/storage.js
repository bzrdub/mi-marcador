const KEY = 'mi-marcador:v1'

export const EMPTY_STATE = { version: 1, customGames: [], matches: [], lastPlayers: [] }

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY_STATE
    const data = JSON.parse(raw)
    return {
      ...EMPTY_STATE,
      customGames: Array.isArray(data.customGames) ? data.customGames : [],
      matches: Array.isArray(data.matches) ? data.matches : [],
      lastPlayers: Array.isArray(data.lastPlayers) ? data.lastPlayers : [],
    }
  } catch {
    return EMPTY_STATE
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch (e) {
    console.error('No se pudo guardar en localStorage', e)
    return false
  }
}
