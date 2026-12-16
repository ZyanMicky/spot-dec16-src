// Pippa's Toy Workshop — make.fun entry hand-in (Node 22, standard library only).
// The game is the static site under game/ (offline, keyboard + mouse, no network).
// This program copies game/ and screenshots/ beside this file into the output
// directory and writes dossier.json with the kit's vendored buildDossier library.
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve it: node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// ---- authored manifest: what this entry promises the judge ----
const ENTRY = {
  title: "Pippa's Toy Workshop — 8 Scenes, 56 Differences, 2.1x Zoom, Hints, Streaks, 3 Stars",
  slug: 'best-spot-the-difference-game-20261216-0400',
  scenes: [
    'Toy Shelf', 'Train Table', 'Doll Corner', 'Robot Bench',
    'Balloon Nook', 'Candy Jars', 'Clock Wall', 'Puppet Stage',
  ],
  differencesPerSceneStandard: 7, // 8 scenes x 7 = 56 differences
  difficulties: { cozy: 5, standard: 7, expert: 9 },
  features: [
    'two near-identical procedural canvas panels side by side',
    'found markers with check badges on both panels',
    'giant remaining counter plus FOUND n/7 progress bar',
    '2.1x zoom lens following the pointer on either panel',
    'hint ring that costs 150 points',
    'streak/combo scoring with rising chime pitch',
    'countdown timer, time bonus, wrong-click -5s penalty and shake',
    'three difficulties changing difference count, hints and timer',
    '1-3 star rating per scene and a thumbnail gallery map',
    'WebAudio synth: find chime, wrong buzz, hint sparkle, win fanfare',
    'keyboard: H hint, Z zoom, 1-8 scene, arrows + Enter crosshair, P pause',
    'pause, restart and localStorage best stars/scores',
  ],
  sourceFiles: [
    'game/index.html', 'game/style.css', 'game/src/scenes.js',
    'game/src/render-panels.js', 'game/src/game-state.js',
    'game/src/audio.js', 'game/src/input.js', 'game/src/main.js',
  ],
  screenshots: ['1-cover.jpg', '2-scene2.jpg', '3-zoom.jpg', '4-won.jpg'],
} as const;

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate the manifest against the tree before handing anything in, so a
// missing scene file or screenshot fails loudly here instead of at the gate.
function validateEntry(): string[] {
  const problems: string[] = [];
  if (ENTRY.scenes.length * ENTRY.differencesPerSceneStandard !== 56)
    problems.push('scene/difference inventory must total 56');
  for (const rel of ENTRY.sourceFiles) {
    const path = join(here, rel);
    if (!existsSync(path) || statSync(path).size === 0) problems.push(`missing or empty ${rel}`);
  }
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images, want 3-4`);
  for (const name of shots) {
    const bytes = statSync(join(here, 'screenshots', name)).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
  return problems;
}

const problems = validateEntry();
if (problems.length > 0) {
  console.error(`main.ts: entry manifest check failed:\n  ${problems.join('\n  ')}`);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots')))
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

  // The scorer's own caps, as in the kit starter: text_max_bytes shapes the
  // dossier bytes; the rest refuse an entry the scorer would refuse anyway.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log(`${ENTRY.title}: dossier written to ${join(out, 'dossier.json')}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}
