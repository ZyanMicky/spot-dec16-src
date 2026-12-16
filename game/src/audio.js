// audio.js — WebAudio synth only: find chime, wrong buzz, hint sparkle, win fanfare.
let ctx = null;
function audioContext() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = audioContext(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  g.gain.setValueAtTime(gain, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start); osc.stop(ac.currentTime + start + dur + 0.02);
}
export function playFindChime(streak = 1) {
  const base = 660 + Math.min(streak, 8) * 55; // pitch climbs with the streak
  tone(base, 0, 0.16, "sine", 0.2); tone(base * 1.5, 0.09, 0.24, "sine", 0.2);
  tone(base * 2, 0.18, 0.3, "triangle", 0.14);
}
export function playWrongBuzz() {
  tone(150, 0, 0.22, "sawtooth", 0.12); tone(118, 0.05, 0.24, "square", 0.07);
}
export function playHintSparkle() {
  [1180, 1560, 2090].forEach((f, i) => tone(f, i * 0.07, 0.18, "triangle", 0.13));
}
export function playWinFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, "triangle", 0.2));
  [784, 1047, 1319].forEach((f, i) => tone(f, 0.55 + i * 0.12, 0.42, "sine", 0.16));
}
export function playClick() { tone(880, 0, 0.06, "triangle", 0.08); }
export function playTimeWarning() { tone(1047, 0, 0.1, "square", 0.06); }
