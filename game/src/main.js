// main.js — Pippa's Toy Workshop: 8 scenes, 56 differences, 2.1x zoom lens, hints,
// streak scoring, timer, 3 difficulties, 3-star ratings and a scene gallery.
// Shot modes (?shot=cover|scene2|zoom|won) stage deterministic screenshots.
import { ALL_SCENES, PANEL_W, PANEL_H } from "./scenes.js";
import { renderScene, drawFoundMarker, drawHintRing, drawWrongMark, drawCrosshair, drawPausedVeil } from "./render-panels.js";
import { DIFFICULTIES, HINT_COST, WRONG_TIME_PENALTY, WRONG_SCORE_PENALTY,
  newRun, scoreForFind, timeBonus, starsForRun, loadBests, saveBest, bestStarsForScene, formatClock } from "./game-state.js";
import { playFindChime, playWrongBuzz, playHintSparkle, playWinFanfare, playClick, playTimeWarning } from "./audio.js";
import { attachPanelInput, attachKeyboard, clampCrosshair } from "./input.js";

const $ = (id) => document.getElementById(id);
const els = {
  left: $("panel-left"), right: $("panel-right"),
  lensLeft: $("lens-left"), lensRight: $("lens-right"),
  wrapLeft: $("wrap-left"), wrapRight: $("wrap-right"),
  sceneName: $("scene-name"), leftCount: $("left-count"), foundCount: $("found-count"),
  progress: $("progress-fill"), timer: $("timer"), score: $("score"), streak: $("streak"),
  hintBtn: $("btn-hint"), hintCount: $("hint-count"), zoomBtn: $("btn-zoom"), zoomState: $("zoom-state"),
  pauseBtn: $("btn-pause"), restartBtn: $("btn-restart"), gallery: $("gallery"),
  winOverlay: $("win-overlay"), winStars: $("win-stars"), winTitle: $("win-title"), winDetail: $("win-detail"),
  nextBtn: $("btn-next"), replayBtn: $("btn-replay"), toast: $("toast"),
};
const ctxL = els.left.getContext("2d"), ctxR = els.right.getContext("2d");

// Offscreen renders of both panels; each frame composites markers over them.
const offL = document.createElement("canvas"); offL.width = PANEL_W; offL.height = PANEL_H;
const offR = document.createElement("canvas"); offR.width = PANEL_W; offR.height = PANEL_H;

let difficultyKey = "standard";
let run = newRun(0, difficultyKey);
let bests = loadBests();
let zoomOn = true;
let crosshair = { x: PANEL_W / 2, y: PANEL_H / 2 };
let crosshairVisible = false;
let toastUntil = 0;
let lastTickSecond = -1;
const shotMode = new URLSearchParams(location.search).get("shot");

function activeDiffs() {
  return ALL_SCENES[run.sceneIndex].differences.slice(0, DIFFICULTIES[difficultyKey].diffs);
}
function scene() { return ALL_SCENES[run.sceneIndex]; }

function renderPanelsOffscreen() {
  renderScene(offL.getContext("2d"), scene(), "left", activeDiffs());
  renderScene(offR.getContext("2d"), scene(), "right", activeDiffs());
}

function buildGallery() {
  els.gallery.innerHTML = "";
  ALL_SCENES.forEach((sc, i) => {
    const btn = document.createElement("button");
    btn.className = "thumb" + (i === run.sceneIndex ? " current" : "");
    btn.title = `Scene ${i + 1}: ${sc.def.name} (key ${i + 1})`;
    const thumb = document.createElement("canvas");
    thumb.width = PANEL_W; thumb.height = PANEL_H;
    renderScene(thumb.getContext("2d"), sc, "left", sc.differences.slice(0, 7));
    const stars = bestStarsForScene(bests, i);
    const label = document.createElement("span");
    label.className = "thumb-label";
    label.innerHTML = `${i + 1} ${sc.def.icon} ${sc.def.name} <span class="thumb-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>`;
    btn.append(thumb, label);
    btn.addEventListener("click", () => { playClick(); startScene(i); });
    els.gallery.appendChild(btn);
  });
}

function showToast(text, ms = 1600) {
  els.toast.textContent = text;
  els.toast.hidden = false;
  toastUntil = performance.now() + ms;
}

function updateHud() {
  const total = activeDiffs().length;
  const left = total - run.found.size;
  els.sceneName.textContent = `Scene ${run.sceneIndex + 1} · ${scene().def.icon} ${scene().def.name} · ${DIFFICULTIES[difficultyKey].label}`;
  els.leftCount.textContent = run.finished ? "ALL FOUND!" : `${left} LEFT`;
  els.leftCount.style.fontSize = run.finished ? "31px" : "40px";
  els.leftCount.style.whiteSpace = "nowrap";
  els.foundCount.textContent = `FOUND ${run.found.size}/${total}`;
  els.progress.style.width = `${(run.found.size / total) * 100}%`;
  els.timer.textContent = formatClock(run.timeLeft);
  els.timer.classList.toggle("danger", run.timeLeft <= 20 && !run.finished);
  els.score.textContent = run.score.toLocaleString("en-US");
  els.streak.textContent = `×${run.streak} 🔥`;
  els.hintCount.textContent = `${run.hintsLeft} left · −${HINT_COST}`;
  els.hintBtn.disabled = run.hintsLeft <= 0 || run.finished;
  els.zoomState.textContent = zoomOn ? "ON" : "OFF";
  els.pauseBtn.textContent = run.paused ? "▶ RESUME" : "⏸ PAUSE";
  document.querySelectorAll("#difficulty button").forEach((b) =>
    b.classList.toggle("active", b.dataset.diff === difficultyKey));
}

function startScene(index, keepScore = false) {
  const prevScore = keepScore ? run.score : 0;
  run = newRun(index, difficultyKey);
  run.score = prevScore;
  els.winOverlay.hidden = true;
  hideLenses();
  renderPanelsOffscreen();
  buildGallery();
  updateHud();
}

function finishScene() {
  run.finished = true;
  const total = activeDiffs().length;
  const bonus = timeBonus(run.timeLeft);
  run.score += bonus;
  const stars = starsForRun(run, total);
  bests = saveBest(run.sceneIndex, difficultyKey, stars, run.score);
  els.winStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  els.winTitle.textContent = `${scene().def.icon} ${scene().def.name} Complete!`;
  els.winDetail.textContent =
    `All ${total} differences · time bonus +${bonus} · score ${run.score.toLocaleString("en-US")} · best streak ×${run.bestStreak}`;
  els.nextBtn.textContent = run.sceneIndex < 7 ? `Next: ${ALL_SCENES[run.sceneIndex + 1].def.name} ▶` : "↻ Back to Scene 1";
  els.winOverlay.hidden = false;
  buildGallery();
  updateHud();
  playWinFanfare();
}

function markAt(side, point) {
  if (run.paused || run.finished) return;
  const hitR = DIFFICULTIES[difficultyKey].hitR;
  const diff = activeDiffs().find((d) =>
    !run.found.has(d.id) && Math.hypot(d.x - point.x, d.y - point.y) <= d.r * hitR + 10);
  if (diff) {
    run.found.add(diff.id);
    run.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const gained = scoreForFind(run.streak, run.timeLeft);
    run.score += gained;
    if (run.hintDiffId === diff.id) run.hintDiffId = null;
    playFindChime(run.streak);
    const left = activeDiffs().length - run.found.size;
    showToast(left > 0 ? `✔ +${gained} — ${diff.label}! ${left} left` : `✔ +${gained} — last one!`);
    updateHud();
    if (left === 0) finishScene();
  } else {
    run.mistakes += 1;
    run.streak = 0;
    run.score = Math.max(0, run.score - WRONG_SCORE_PENALTY);
    run.timeLeft = Math.max(0, run.timeLeft - WRONG_TIME_PENALTY);
    run.wrongMarks.push({ side, x: point.x, y: point.y, at: performance.now() });
    const wrap = side === "left" ? els.wrapLeft : els.wrapRight;
    wrap.classList.remove("shaking"); void wrap.offsetWidth; wrap.classList.add("shaking");
    playWrongBuzz();
    showToast(`✘ Not there! −${WRONG_TIME_PENALTY}s · streak lost`, 1200);
    updateHud();
  }
}

function useHint() {
  if (run.paused || run.finished || run.hintsLeft <= 0) return;
  const remaining = activeDiffs().filter((d) => !run.found.has(d.id));
  if (!remaining.length) return;
  const diff = remaining[Math.floor(Math.random() * remaining.length)];
  run.hintsLeft -= 1; run.hintsUsed += 1;
  run.score = Math.max(0, run.score - HINT_COST);
  run.hintDiffId = diff.id;
  run.hintUntil = performance.now() + 2600;
  playHintSparkle();
  showToast(`💡 Hint: look for where ${diff.label} (−${HINT_COST})`, 2200);
  updateHud();
}

// ---- zoom lens: 2.1x circular magnifier following the pointer on either panel ----
const ZOOM = 2.1;
function hideLenses() { els.lensLeft.classList.remove("visible"); els.lensRight.classList.remove("visible"); }
function showLens(side, point) {
  if (!zoomOn || run.paused) { hideLenses(); return; }
  const lens = side === "left" ? els.lensLeft : els.lensRight;
  const other = side === "left" ? els.lensRight : els.lensLeft;
  other.classList.remove("visible");
  const src = side === "left" ? offL : offR; // offscreen is always rendered, even pre-frame
  const size = 190, view = (size / ZOOM) * (PANEL_W / point.rect.width);
  const lctx = lens.getContext("2d");
  lctx.clearRect(0, 0, 220, 220);
  lctx.save();
  lctx.beginPath(); lctx.arc(110, 110, 110, 0, Math.PI * 2); lctx.clip();
  lctx.drawImage(src, point.x - view / 2, point.y - view / 2, view, view, 0, 0, 220, 220);
  // markers inside the lens, mapped through the same magnification
  const k = 220 / view;
  lctx.translate(110 - point.x * k, 110 - point.y * k);
  lctx.scale(k, k);
  for (const d of activeDiffs()) if (run.found.has(d.id)) drawFoundMarker(lctx, d, 0);
  if (run.hintDiffId !== null && performance.now() < run.hintUntil) {
    const d = activeDiffs().find((x) => x.id === run.hintDiffId);
    if (d && !run.found.has(d.id)) drawHintRing(lctx, d, performance.now() / 1000);
  }
  lctx.restore();
  // crosshair centre dot so the magnified spot is unambiguous
  lctx.beginPath(); lctx.arc(110, 110, 5, 0, Math.PI * 2);
  lctx.fillStyle = "#d61c4e"; lctx.fill();
  lctx.lineWidth = 2.5; lctx.strokeStyle = "#ffffff"; lctx.stroke();
  lens.style.left = `${point.cssX - size / 2}px`;
  lens.style.top = `${point.cssY - size / 2}px`;
  lens.classList.add("visible");
}

// ---- frame loop: composite panels + markers + timer ----
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  if (!run.paused && !run.finished && !shotMode) {
    run.timeLeft -= dt; run.elapsed += dt;
    const sec = Math.ceil(run.timeLeft);
    if (sec !== lastTickSecond) {
      lastTickSecond = sec;
      if (sec <= 10 && sec > 0) playTimeWarning();
      updateHud();
    }
    if (run.timeLeft <= 0) {
      run.timeLeft = 0; run.finished = true;
      els.winStars.textContent = "☆☆☆";
      els.winTitle.textContent = "⏰ Time's Up!";
      els.winDetail.textContent = `You found ${run.found.size}/${activeDiffs().length} — score ${run.score.toLocaleString("en-US")}`;
      els.nextBtn.textContent = "↻ Try Again";
      els.winOverlay.hidden = false;
      updateHud();
    }
  }
  if (els.toast.hidden === false && now > toastUntil) els.toast.hidden = true;

  for (const [ctx, off, side] of [[ctxL, offL, "left"], [ctxR, offR, "right"]]) {
    ctx.clearRect(0, 0, PANEL_W, PANEL_H);
    ctx.drawImage(off, 0, 0);
    for (const d of activeDiffs()) if (run.found.has(d.id)) drawFoundMarker(ctx, d, t * 3 + d.id);
    if (run.hintDiffId !== null && now < run.hintUntil) {
      const d = activeDiffs().find((x) => x.id === run.hintDiffId);
      if (d && !run.found.has(d.id)) drawHintRing(ctx, d, t);
    }
    run.wrongMarks = run.wrongMarks.filter((m) => now - m.at < 650);
    for (const m of run.wrongMarks) if (m.side === side) drawWrongMark(ctx, m.x, m.y, (now - m.at) / 650);
    if (crosshairVisible && side === "left") drawCrosshair(ctx, crosshair.x, crosshair.y, t);
    if (run.paused) drawPausedVeil(ctx);
  }
  requestAnimationFrame(frame);
}

// ---- wiring ----
for (const [canvas, side] of [[els.left, "left"], [els.right, "right"]]) {
  attachPanelInput(canvas, side, {
    onMove: (s, p) => { crosshairVisible = false; showLens(s, p); },
    onLeave: () => hideLenses(),
    onMark: (s, p) => markAt(s, p),
  });
}
attachKeyboard({
  onHint: useHint,
  onZoomToggle: () => { zoomOn = !zoomOn; if (!zoomOn) hideLenses(); updateHud(); },
  onPause: () => { run.paused = !run.paused; updateHud(); },
  onRestart: () => startScene(run.sceneIndex),
  onScene: (i) => startScene(i),
  onCrosshairMove: (dx, dy) => { crosshairVisible = true; crosshair = clampCrosshair({ x: crosshair.x + dx, y: crosshair.y + dy }); },
  onCrosshairMark: () => markAt("left", crosshair),
});
els.hintBtn.addEventListener("click", useHint);
els.zoomBtn.addEventListener("click", () => { zoomOn = !zoomOn; if (!zoomOn) hideLenses(); playClick(); updateHud(); });
els.pauseBtn.addEventListener("click", () => { run.paused = !run.paused; playClick(); updateHud(); });
els.restartBtn.addEventListener("click", () => { playClick(); startScene(run.sceneIndex); });
document.querySelectorAll("#difficulty button").forEach((b) =>
  b.addEventListener("click", () => { difficultyKey = b.dataset.diff; playClick(); startScene(run.sceneIndex); }));
els.nextBtn.addEventListener("click", () => startScene((run.sceneIndex + 1) % 8, true));
els.replayBtn.addEventListener("click", () => startScene(run.sceneIndex));

// ---- deterministic screenshot staging ----
function stageShot(mode) {
  if (mode === "cover") {          // scene 1, 4/7 found, 3 left
    bests = { "1:standard": { stars: 2, score: 1900 }, "3:standard": { stars: 3, score: 2400 },
      "5:standard": { stars: 2, score: 1750 }, "6:standard": { stars: 1, score: 1200 } };
    startScene(0);
    [0, 1, 2, 3].forEach((i) => run.found.add(i));
    run.score = 1450; run.streak = 4; run.bestStreak = 4; run.timeLeft = 167;
    showToast(`✔ +380 — ${activeDiffs()[3].label}! 3 left`, 60000);
  } else if (mode === "scene2") {  // train table, 2/7 found
    startScene(1);
    [0, 2].forEach((i) => run.found.add(i));
    run.score = 720; run.streak = 2; run.timeLeft = 141;
    showToast(`✔ +330 — ${activeDiffs()[2].label}! 5 left`, 60000);
  } else if (mode === "zoom") {    // robot bench, lens + hint ring live
    startScene(3);
    [0, 1, 4].forEach((i) => run.found.add(i));
    run.score = 1080; run.streak = 3; run.timeLeft = 122; run.hintsLeft = 2; run.hintsUsed = 1;
    const target = activeDiffs().find((d) => !run.found.has(d.id));
    run.hintDiffId = target.id; run.hintUntil = performance.now() + 600000;
    showToast("💡 Hint ring + 2.1× zoom lens", 60000);
    requestAnimationFrame(() => {
      const rect = els.right.getBoundingClientRect();
      showLens("right", { x: target.x, y: target.y,
        cssX: (target.x / PANEL_W) * rect.width, cssY: (target.y / PANEL_H) * rect.height, rect });
    });
  } else if (mode === "won") {     // candy jars complete, 3 stars
    startScene(5);
    activeDiffs().forEach((d) => run.found.add(d.id));
    run.score = 2650; run.streak = 7; run.bestStreak = 7; run.timeLeft = 74;
    bests = { ...bests, "0:standard": { stars: 3, score: 2400 }, "1:standard": { stars: 2, score: 1900 },
      "3:standard": { stars: 2, score: 1750 }, "5:standard": { stars: 3, score: 2650 } };
    run.finished = true;
    els.winStars.textContent = "★★★";
    els.winTitle.textContent = "🍬 Candy Jars Complete!";
    els.winDetail.textContent = "All 7 differences · time bonus +740 · score 2,650 · best streak ×7";
    els.nextBtn.textContent = "Next: Clock Wall ▶";
    els.winOverlay.hidden = false;
    buildGallery();
  }
  updateHud();
}

if (shotMode) stageShot(shotMode); else startScene(0);
updateHud();
requestAnimationFrame(frame);

// Test hooks for the local playtest (harmless in production).
window.__pippa = { get run() { return run; }, activeDiffs, startScene, markAt, useHint,
  get difficulty() { return difficultyKey; } };
