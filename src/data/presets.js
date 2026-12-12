// Juegos incluidos de fábrica. Cada uno usa el mismo modelo que los personalizados,
// por eso se pueden duplicar y editar sin código especial.
//
// mode:
//   'rounds'  → se anota ronda a ronda (tabla), con borrador por jugador y "Guardar ronda".
//   'counter' → contador libre: cada toque suma/resta al instante.
//   'dice'    → tabla de categorías (Generala / Yahtzee).
//
// win.type:
//   'highest' → gana el mayor puntaje (fin manual o al completar las rondas).
//   'lowest'  → gana el menor puntaje (fin manual o al completar las rondas).
//   'target'  → gana el primero en llegar a la meta.
//   'limit'   → cuando alguien llega a la meta la partida termina y gana el MENOR.

const upper = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `n${n}`,
  label: ['Unos', 'Doses', 'Treses', 'Cuatros', 'Cincos', 'Seises'][n - 1],
  section: 'upper',
  kind: 'upper',
  face: n,
}))

export const GENERALA_CATEGORIES = [
  ...upper,
  { id: 'escalera', label: 'Escalera', section: 'lower', kind: 'options', options: [{ label: 'Armada', value: 20 }, { label: 'Servida', value: 25 }] },
  { id: 'full', label: 'Full', section: 'lower', kind: 'options', options: [{ label: 'Armado', value: 30 }, { label: 'Servido', value: 35 }] },
  { id: 'poker', label: 'Póker', section: 'lower', kind: 'options', options: [{ label: 'Armado', value: 40 }, { label: 'Servido', value: 45 }] },
  { id: 'generala', label: 'Generala', section: 'lower', kind: 'options', options: [{ label: 'Armada', value: 50 }, { label: 'Servida (gana la partida)', value: 50, instantWin: true }] },
  { id: 'doble', label: 'Generala Doble', section: 'lower', kind: 'options', options: [{ label: 'Armada', value: 100 }] },
]

export const YAHTZEE_CATEGORIES = [
  ...upper,
  { id: 'tres', label: 'Trío (suma)', section: 'lower', kind: 'sum', max: 30 },
  { id: 'cuatro', label: 'Póker (suma)', section: 'lower', kind: 'sum', max: 30 },
  { id: 'full', label: 'Full', section: 'lower', kind: 'options', options: [{ label: 'Full', value: 25 }] },
  { id: 'esc-corta', label: 'Escalera corta', section: 'lower', kind: 'options', options: [{ label: 'Escalera corta', value: 30 }] },
  { id: 'esc-larga', label: 'Escalera larga', section: 'lower', kind: 'options', options: [{ label: 'Escalera larga', value: 40 }] },
  { id: 'yahtzee', label: 'Yahtzee', section: 'lower', kind: 'options', options: [{ label: 'Yahtzee', value: 50 }] },
  { id: 'chance', label: 'Chance (suma)', section: 'lower', kind: 'sum', max: 30 },
  { id: 'ybonus', label: 'Bonus Yahtzee', section: 'lower', kind: 'repeat', value: 100, requires: 'yahtzee', optional: true },
]

export const PRESETS = [
  {
    id: 'carioca',
    name: 'Carioca',
    icon: 'Spade',
    color: '#d63c27',
    category: 'cartas',
    description: '8 rondas con contrato. Gana quien sume MENOS puntos.',
    mode: 'rounds',
    win: { type: 'lowest', target: null },
    rounds: {
      names: ['2 tríos', '1 escala + 1 trío', '2 escalas', '3 tríos', '2 tríos + 1 escala', '2 escalas + 1 trío', '3 escalas', 'Escala Real'],
    },
    quickButtons: [5, 10, 15, 20, 30],
    winnerAction: { type: 'zero', label: 'Bajó / 0 pts' },
  },
  {
    id: 'uno',
    name: 'UNO Clásico',
    icon: 'Layers',
    color: '#d63c27',
    category: 'cartas',
    description: 'Cada uno suma las cartas que le quedaron. Al llegar alguien a la meta, gana quien tenga menos.',
    mode: 'rounds',
    win: { type: 'limit', target: 500 },
    targetOptions: [200, 300, 500],
    quickButtons: [1, 5, 20, 50],
    winnerAction: { type: 'zero', label: 'Ganador de ronda (0 pts)' },
  },
  {
    id: 'uno-flip',
    name: 'UNO Flip',
    icon: 'Layers',
    color: '#8e44ad',
    category: 'cartas',
    description: 'Como UNO, con selector rápido de Lado Claro / Lado Oscuro para los valores de las cartas.',
    mode: 'rounds',
    win: { type: 'limit', target: 500 },
    targetOptions: [200, 300, 500],
    quickButtons: [1, 10, 20, 40, 50],
    quickSets: [
      { label: 'Lado Claro', theme: 'light', buttons: [1, 5, 10, 20, 40, 50] },
      { label: 'Lado Oscuro', theme: 'dark', buttons: [1, 5, 20, 30, 40, 60] },
    ],
    winnerAction: { type: 'zero', label: 'Ganador de ronda (0 pts)' },
  },
  {
    id: 'uno-dos',
    name: 'UNO Dos',
    icon: 'Layers',
    color: '#2f5bd3',
    category: 'cartas',
    description: 'Por rondas o por puntos (configurable al empezar). Gana quien tenga menos.',
    mode: 'rounds',
    win: { type: 'limit', target: 200 },
    targetOptions: [100, 200, 500],
    quickButtons: [1, 5, 10, 20, 40, 50],
    winnerAction: { type: 'zero', label: 'Ganador de ronda (0 pts)' },
  },
  {
    id: 'uno-no-mercy',
    name: 'UNO No Mercy',
    icon: 'Flame',
    color: '#e8772e',
    category: 'cartas',
    description: 'Por rondas o por puntos (configurable al empezar). Gana quien tenga menos.',
    mode: 'rounds',
    win: { type: 'limit', target: 1000 },
    targetOptions: [500, 1000],
    quickButtons: [1, 5, 10, 20, 50, 100],
    winnerAction: { type: 'zero', label: 'Ganador de ronda (0 pts)' },
  },
  {
    id: 'generala',
    name: 'Generala',
    icon: 'Dices',
    color: '#2e8b57',
    category: 'mesa',
    description: 'Tabla de categorías con servidas, tachar y Generala servida que gana al instante.',
    mode: 'dice',
    win: { type: 'highest', target: null },
    dice: { categories: GENERALA_CATEGORIES, upperBonus: null },
  },
  {
    id: 'yahtzee',
    name: 'Yahtzee',
    icon: 'Dices',
    color: '#1c96a3',
    category: 'mesa',
    description: 'Tabla clásica con bonus automático de +35 (sección superior ≥ 63) y bonus Yahtzee.',
    mode: 'dice',
    win: { type: 'highest', target: null },
    dice: { categories: YAHTZEE_CATEGORIES, upperBonus: { threshold: 63, bonus: 35 } },
  },
  {
    id: 'domino',
    name: 'Dominó',
    icon: 'Grid3x3',
    color: '#2b2622',
    category: 'mesa',
    description: 'Individual o por equipos. Quien gana la mano anota los puntos. Primero en llegar a la meta gana.',
    mode: 'rounds',
    win: { type: 'target', target: 100 },
    targetOptions: [100, 200],
    quickButtons: [5, 10, 15, 20, 25, 30],
    winnerAction: null,
    teams: true,
  },
  {
    id: 'catan',
    name: 'Catan',
    icon: 'Hexagon',
    color: '#e8772e',
    category: 'mesa',
    description: 'Puntos de victoria. Gana el primero en llegar a la meta.',
    mode: 'counter',
    win: { type: 'target', target: 10 },
    targetOptions: [10, 12, 13],
    quickButtons: [1, 2, 5, -1],
  },
  {
    id: 'carcassonne',
    name: 'Carcassonne',
    icon: 'Castle',
    color: '#8b5a2b',
    category: 'mesa',
    description: 'Contador de puntos. Gana el mayor puntaje al terminar.',
    mode: 'counter',
    win: { type: 'highest', target: null },
    quickButtons: [1, 2, 5, -1],
  },
  {
    id: 'scrabble',
    name: 'Scrabble',
    icon: 'Puzzle',
    color: '#e0a526',
    category: 'mesa',
    description: 'Suma acumulada por turnos con historial de cada jugada.',
    mode: 'counter',
    win: { type: 'highest', target: null },
    quickButtons: [50],
    keypadFirst: true,
  },
  {
    id: 'rummikub',
    name: 'Rummikub',
    icon: 'Gem',
    color: '#5ba4e6',
    category: 'mesa',
    description: 'Los demás restan sus fichas y el ganador de la ronda recibe la suma. Historial por ronda.',
    mode: 'rounds',
    win: { type: 'highest', target: null },
    quickButtons: [-1, -5, -10, -30],
    winnerAction: { type: 'sumOthers', label: 'Ganó la ronda (recibe la suma)' },
  },
].map((g) => ({ ...g, builtin: true }))

export const CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'cartas', label: 'Cartas' },
  { id: 'mesa', label: 'Mesa' },
  { id: 'custom', label: 'Personalizados' },
]

export const WIN_TYPES = [
  { id: 'highest', label: 'Mayor puntaje gana', short: 'Mayor gana' },
  { id: 'lowest', label: 'Menor puntaje gana', short: 'Menor gana' },
  { id: 'target', label: 'Primero en llegar a X', short: 'Primero a X' },
  { id: 'limit', label: 'Al llegar alguien a X, gana el menor', short: 'Límite X, menor gana' },
]

export function normalizeTemplate(t) {
  return {
    category: 'custom',
    icon: 'Gamepad2',
    color: '#2f5bd3',
    description: '',
    mode: 'rounds',
    rounds: null,
    quickButtons: [],
    quickSets: null,
    winnerAction: null,
    teams: false,
    targetOptions: null,
    keypadFirst: false,
    dice: null,
    ...t,
    win: { type: 'highest', target: null, ...(t.win ?? {}) },
  }
}
