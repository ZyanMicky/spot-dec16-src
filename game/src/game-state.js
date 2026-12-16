// game-state.js — difficulties, scoring, stars and localStorage bests for Pippa's Toy Workshop.

export const DIFFICULTIES = {
  cozy:     { label: "Cozy",     diffs: 5, hints: 5, seconds: 240, hitR: 1.15 },
  standard: { label: "Standard", diffs: 7, hints: 3, seconds: 180, hitR: 1.0 },
  expert:   { label: "Expert",   diffs: 9, hints: 2, seconds: 150, hitR: 0.85 },
};
export const HINT_COST = 150;
export const WRONG_TIME_PENALTY = 5;   // seconds
export const WRONG_SCORE_PENALTY = 60;
export const FIND_BASE = 200;

export function newRun(sceneIndex, difficultyKey) {
  const d = DIFFICULTIES[difficultyKey];
  return {
    sceneIndex, difficultyKey,
    found: new Set(), score: 0, streak: 0, bestStreak: 0,
    mistakes: 0, hintsLeft: d.hints, hintsUsed: 0,
    timeLeft: d.seconds, elapsed: 0, paused: false, finished: false,
    hintDiffId: null, hintUntil: 0, wrongMarks: [], lastFindAt: 0,
  };
}

// Streak scoring: consecutive finds without a mistake pay more and more.
export function scoreForFind(streak, timeLeft) {
  return FIND_BASE + Math.min(streak, 8) * 50 + Math.floor(timeLeft / 6);
}
export function timeBonus(timeLeft) { return Math.max(0, Math.round(timeLeft)) * 10; }

// 3 stars: fast and clean. 2 stars: solid. 1 star: finished at all.
export function starsForRun(run, totalDiffs) {
  if (run.found.size < totalDiffs) return 0;
  const clean = run.mistakes === 0 && run.hintsUsed === 0;
  if (clean && run.timeLeft >= 45) return 3;
  if (run.mistakes <= 2 && run.hintsUsed <= 1 && run.timeLeft >= 15) return 2;
  return 1;
}

const STORE_KEY = "pippas-toy-workshop-best-v1";
export function loadBests() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}
export function saveBest(sceneIndex, difficultyKey, stars, score) {
  const bests = loadBests();
  const key = `${sceneIndex}:${difficultyKey}`;
  const prev = bests[key] || { stars: 0, score: 0 };
  bests[key] = { stars: Math.max(prev.stars, stars), score: Math.max(prev.score, score) };
  try { localStorage.setItem(STORE_KEY, JSON.stringify(bests)); } catch { /* private mode */ }
  return bests;
}
export function bestStarsForScene(bests, sceneIndex) {
  let best = 0;
  for (const key of Object.keys(bests))
    if (key.startsWith(`${sceneIndex}:`)) best = Math.max(best, bests[key].stars);
  return best;
}
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
