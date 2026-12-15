# Last Shift: Night Bike Shop

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/testheroku000012-hub/spot-night-bike-shop-frey-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/testheroku000012-hub/spot-night-bike-shop-frey-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a night bicycle repair shop. The same
lamplit bengkel is drawn twice — once at dusk, once at midnight — and
something has quietly changed in between: the clock lost its hands, the
OPEN sign flipped, the cat woke up. The cat knows what happened. The cat
is not talking.

## How to play

- Five levels: Closing Time, The Repair Stand, Tool Wall, Window Rain,
  and Midnight Inventory — 5 to 9 differences each.
- Click a changed detail on **either** panel to mark it. Numbered rings
  appear on both panels, and the big counter shows how many are left.
- A ticking clock per level: wrong clicks cost 5 seconds and break your
  combo; clean streaks raise the points per find.
- Hints (**H**) pulse a ring around one remaining change for 30 points.
- Keyboard play: arrows/WASD move the cursor, **Tab** switches panel,
  **Enter** marks. **P**/**Esc** pauses, **R** restarts, **M** mutes.
- Every sound is synthesized with WebAudio — shop-bell finds, a wrong
  buzz, hint chimes, clear jingles. No audio files, no network, no fonts
  to fetch: the whole shop is painted on one canvas.

## How to run

Open `game/index.html` in any browser, or serve the folder statically:

```sh
python3 -m http.server --directory game 8000
# then visit the local address it prints
```

Deterministic screenshot states are built in for capture:
`?shot=cover`, `?shot=level3`, `?shot=hint`, `?shot=win`.

The entrypoint `main.ts` copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`:

```sh
node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page shell
- `game/src/levels.js` — the difference catalogue and five levels
- `game/src/scene.js` — the canvas painter for the shop itself
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/game.js` — state, input, HUD, screenshot states
- `screenshots/` — four captures from real game states

MIT licensed; see `LICENSE`.
