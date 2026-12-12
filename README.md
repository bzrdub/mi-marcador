<div align="center">

# 🎲 Mi Marcador

**El marcador universal para tus noches de juego.**
Lleva el puntaje de juegos de cartas, de mesa o inventados por ti, desde el celular y sin conexión.

[![Abrir la app](https://img.shields.io/badge/Abrir_la_app-d63c27?style=for-the-badge&logo=googlechrome&logoColor=white)](https://bzrdub.github.io/mi-marcador/)
[![Deploy](https://github.com/bzrdub/mi-marcador/actions/workflows/deploy.yml/badge.svg)](https://github.com/bzrdub/mi-marcador/actions/workflows/deploy.yml)

![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=flat-square&logo=githubpages&logoColor=white)

<img src="docs/capturas/preview.png" alt="Pantallas de Mi Marcador: inicio, ronda de UNO, contador de Carcassonne y podio de Catan" width="100%">

</div>

## ✨ Qué hace

- **12 juegos listos para jugar**: Carioca, UNO (Clásico, Flip, Dos y No Mercy), Generala, Yahtzee, Dominó,
  Catan, Carcassonne, Scrabble y Rummikub, cada uno con sus reglas de puntaje.
- **Tus propios juegos**: crea plantillas con el modo de puntaje, la condición de victoria, nombres de rondas y botones rápidos que quieras.
- **Tres formas de anotar**: por rondas (tabla clásica), contador en vivo (+1, +5…) y tabla de dados con bonus automáticos.
- **Condiciones de victoria flexibles**: mayor o menor puntaje, primero en llegar a una meta, "al llegar alguien a X gana el menor" o un número fijo de rondas.
- **Deshacer sin miedo**: todo se calcula desde el historial de jugadas, así que deshacer funciona incluso después de terminar.
- **Podio y revancha**: al terminar muestra el ganador, el podio y un botón para repetir con los mismos jugadores.
- **Instalable y offline**: se agrega a la pantalla de inicio y funciona sin internet; los datos quedan solo en tu dispositivo.

## 📱 Capturas

<table>
  <tr>
    <td align="center"><img src="docs/capturas/inicio.png" width="200" alt="Inicio"><br><sub>Inicio y partidas en curso</sub></td>
    <td align="center"><img src="docs/capturas/anotar-ronda.png" width="200" alt="Anotar ronda"><br><sub>Anotar una ronda de UNO</sub></td>
    <td align="center"><img src="docs/capturas/contador.png" width="200" alt="Contador"><br><sub>Contador en vivo</sub></td>
    <td align="center"><img src="docs/capturas/podio.png" width="200" alt="Podio"><br><sub>Podio al terminar</sub></td>
  </tr>
</table>

## 🚀 Pruébala

Abre **<https://bzrdub.github.io/mi-marcador/>** en el celular y elige *Agregar a pantalla de inicio*
(en iPhone, desde el botón Compartir de Safari). Desde ahí funciona como una app más, incluso sin conexión.

## 🛠️ Tecnologías

- **React 19** + **Vite** con rutas por hash (funciona en cualquier subcarpeta y sin servidor).
- **Tailwind CSS 4** con tokens propios y **Lucide** para los íconos.
- **vite-plugin-pwa / Workbox**: manifest, service worker y caché de fuentes para uso offline.
- **localStorage** como base de datos: sin cuentas, sin backend, sin rastreo.
- **GitHub Actions** compila y publica en **GitHub Pages** en cada push a `main`.

## 💻 Correr en local

```bash
npm install
npm run dev        # desarrollo (http://localhost:5173)
npm run build      # genera dist/ con service worker y manifest
npm run preview    # sirve dist/ para probar la PWA instalable
```

## 🗂️ Estructura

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

## 🧩 Modelo de datos

**Plantilla de juego**: `{ id, name, icon, color, category, builtin, mode: 'rounds'|'counter'|'dice',
win: { type: 'highest'|'lowest'|'target'|'limit', target }, rounds: { count, names[] }, quickButtons[],
quickSets[] (UNO Flip), winnerAction: { type: 'zero'|'sumOthers', label }, teams, dice: { categories[], upperBonus } }`

**Partida**: `{ id, template (copia), players[{id,name,color}], settings: { winType, target, roundLimit, upperBonus, teams },
status, draft, draftOrder, draftWinner, actions[{ id, ts, type, round, items[{ playerId, value, category? }] }], startedAt, finishedAt }`

Totales, historial y podio se calculan desde `actions`; "Deshacer" quita lo último (incluso después de terminar).

## 📏 Notas de reglas

- **UNO (todas)**: por defecto cada jugador suma las cartas que le quedaron y, cuando alguien llega a la meta,
  gana quien tenga menos ("Al llegar alguien a X, gana el menor"). Al empezar puedes cambiarlo a "Primero en llegar a X"
  o a un número fijo de rondas.
- **Generala**: Escalera/Full/Póker armados o servidos (+5), Generala servida gana al instante. Bonus superior opcional.
- **Yahtzee**: bonus +35 automático si la sección superior suma 63 o más, y bonus Yahtzee de +100 por cada Yahtzee extra.
- **Rummikub**: los demás anotan sus fichas en negativo; "Ganó la ronda" recibe la suma en positivo.

## 🎨 Estilo visual

Estética de juego de mesa editorial: fondo de papel cálido (`paper`), superficies tipo cartulina (`card`),
tinta casi negra (`ink`) y acentos tomate (`accent`) y mostaza (`gold`). Las fichas y botones principales
llevan borde de tinta y sombra dura (`shadow-token`) para sentirse físicos. Tipografías: **Fraunces**
(títulos) y **Space Grotesk** (interfaz y números con `tabular-nums`). Todos los tokens están en `src/index.css`.
Las fuentes se cargan desde Google Fonts y el service worker las guarda para usarlas sin conexión.
