# 🧸 Pippa's Toy Workshop — 8 Scenes · 56 Differences · 2.1× Zoom · Hints · Streaks · 3 Stars

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ZyanMicky/spot-dec16-src/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ZyanMicky/spot-dec16-src/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A bright spot-the-difference game set in a toy workshop. Two near-identical
procedural canvas pictures sit side by side; hunt the changes across **8 scenes**
(Toy Shelf, Train Table, Doll Corner, Robot Bench, Balloon Nook, Candy Jars,
Clock Wall, Puppet Stage) with **56 differences** on Standard difficulty.

## Features

- **8 scenes × 7 differences = 56** (Cozy 5, Standard 7, Expert 9 per scene)
- **2.1× zoom lens** that follows the pointer on either panel, markers included
- **Hints** with a pulsing ring, costing 150 points
- **Streak/combo scoring** — consecutive finds pay more, chime pitch climbs
- **Timer + time bonus**, wrong-click −5s penalty with shake and streak loss
- **3 difficulties**, **1–3 star ratings**, thumbnail gallery/progress map
- **WebAudio synth** sounds: find chime, wrong buzz, hint sparkle, win fanfare
- **Keyboard**: `H` hint, `Z` zoom, `1–8` scene, arrows + `Enter` crosshair, `P` pause
- Pause, restart, and localStorage best stars/scores per scene
- 20 procedurally drawn toy kinds; differences are fair and readable
  (colour swaps, vanishings, growth, flips, pattern changes, stars, tilts)

## Run it

Static files, no build step, no network. Serve the game folder:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. Screenshot staging modes:
`?shot=cover`, `?shot=scene2`, `?shot=zoom`, `?shot=won`.

Hand in / build the dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page shell and bright workshop styling
- `game/src/scenes.js` — 8 seeded scenes, object layouts, registered mutations
- `game/src/render-panels.js` — procedural canvas art, markers, hint ring, crosshair
- `game/src/game-state.js` — difficulties, scoring, stars, localStorage bests
- `game/src/audio.js` — WebAudio synth effects
- `game/src/input.js` — pointer/keyboard input for both panels
- `game/src/main.js` — game wiring, zoom lens, frame loop, screenshot staging
- `main.ts` — entry hand-in: validates the manifest, copies game + screenshots, writes the dossier
- `vendor/makefun-game.ts` — kit library, unchanged

Entered in the make.fun competition
[best-spot-the-difference-game-20261216-0400](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
on [make.fun](https://make.fun).

---

Built with an AI coding agent for [make.fun](https://make.fun/r/3p4skphc) · referral `3p4skphc`
