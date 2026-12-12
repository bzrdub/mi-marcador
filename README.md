# Mi Marcador

PWA mobile-first para llevar el puntaje de juegos de cartas, de mesa y personalizados.
React + Vite + Tailwind CSS + Lucide. Todo se guarda solo en `localStorage` y funciona sin conexión.

## Correr

```bash
npm install
npm run dev        # desarrollo (http://localhost:5173)
npm run build      # genera dist/ con service worker y manifest
npm run preview    # sirve dist/ para probar la PWA instalable
```

Para instalarla en el celular hay que servir `dist/` por **HTTPS** (Netlify, Vercel, GitHub Pages, Cloudflare Pages…)
y luego usar "Agregar a pantalla de inicio". `base: './'` permite publicarla en cualquier subcarpeta.

## Estructura

```
src/
  App.jsx                 rutas por hash (#/, #/setup/:id, #/match/:id, #/new, #/edit/:id, #/duplicate/:id, #/history)
  data/presets.js         juegos de fábrica + tipos de victoria
  lib/scoring.js          totales, ranking, bonus de dados y fin de partida (todo derivado de match.actions)
  lib/matchOps.js         operaciones puras: anotar, guardar ronda, deshacer, terminar…
  lib/storage.js          lectura/escritura en localStorage
  store/AppStore.jsx      estado global + guardado automático
  components/             BottomSheet, Keypad, Confirm, ui
  components/match/       RoundsBody, CounterBody, DiceBody, Summary (podio), RoundsTable, MovesLog…
  screens/                Home, GameEditor, MatchSetup, MatchScreen, History
scripts/make-icons.mjs    regenera los PNG desde public/favicon.svg (requiere Playwright)
```

## Modelo de datos

**Plantilla de juego**: `{ id, name, icon, color, category, builtin, mode: 'rounds'|'counter'|'dice',
win: { type: 'highest'|'lowest'|'target'|'limit', target }, rounds: { count, names[] }, quickButtons[],
quickSets[] (UNO Flip), winnerAction: { type: 'zero'|'sumOthers', label }, teams, dice: { categories[], upperBonus } }`

**Partida**: `{ id, template (copia), players[{id,name,color}], settings: { winType, target, roundLimit, upperBonus, teams },
status, draft, draftOrder, draftWinner, actions[{ id, ts, type, round, items[{ playerId, value, category? }] }], startedAt, finishedAt }`

Totales, historial y podio se calculan desde `actions`; "Deshacer" quita lo último (incluso después de terminar).

## Notas de reglas

- **UNO (todas)**: por defecto cada jugador suma las cartas que le quedaron y, cuando alguien llega a la meta,
  gana quien tenga menos ("Al llegar alguien a X, gana el menor"). Al empezar puedes cambiarlo a "Primero en llegar a X"
  o a un número fijo de rondas.
- **Generala**: Escalera/Full/Póker armados o servidos (+5), Generala servida gana al instante. Bonus superior opcional.
- **Yahtzee**: bonus +35 automático si la sección superior suma 63 o más, y bonus Yahtzee de +100 por cada Yahtzee extra.
- **Rummikub**: los demás anotan sus fichas en negativo; "Ganó la ronda" recibe la suma en positivo.

## Estilo visual

Estética de juego de mesa editorial: fondo de papel cálido (`paper`), superficies tipo cartulina (`card`),
tinta casi negra (`ink`) y acentos tomate (`accent`) y mostaza (`gold`). Las fichas y botones principales
llevan borde de tinta y sombra dura (`shadow-token`) para sentirse físicos. Tipografías: **Fraunces**
(títulos) y **Space Grotesk** (interfaz y números con `tabular-nums`). Todos los tokens están en `src/index.css`.
Las fuentes se cargan desde Google Fonts y el service worker las guarda para usarlas sin conexión.
