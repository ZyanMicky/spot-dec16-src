// input.js — pointer + keyboard for both panels, zoom-lens tracking, crosshair marking.
import { PANEL_W, PANEL_H } from "./scenes.js";

// Convert a pointer event on a panel canvas to panel coordinates (620x540 space).
export function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
    cssX: event.clientX - rect.left,
    cssY: event.clientY - rect.top,
    rect,
  };
}

export function attachPanelInput(canvas, side, handlers) {
  canvas.addEventListener("pointermove", (e) => handlers.onMove(side, panelPoint(canvas, e)));
  canvas.addEventListener("pointerleave", () => handlers.onLeave(side));
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    handlers.onMark(side, panelPoint(canvas, e));
  });
}

// Keys: H hint, Z zoom, P pause, R restart, 1-8 scene, arrows crosshair, Enter/Space mark.
export function attachKeyboard(handlers) {
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "h") handlers.onHint();
    else if (k === "z") handlers.onZoomToggle();
    else if (k === "p") handlers.onPause();
    else if (k === "r") handlers.onRestart();
    else if (/^[1-8]$/.test(k)) handlers.onScene(Number(k) - 1);
    else if (k.startsWith("arrow")) {
      e.preventDefault();
      const step = e.shiftKey ? 42 : 18;
      handlers.onCrosshairMove(
        k === "arrowleft" ? -step : k === "arrowright" ? step : 0,
        k === "arrowup" ? -step : k === "arrowdown" ? step : 0,
      );
    } else if (k === "enter" || k === " ") { e.preventDefault(); handlers.onCrosshairMark(); }
  });
}

export function clampCrosshair(p) {
  return {
    x: Math.max(24, Math.min(PANEL_W - 24, p.x)),
    y: Math.max(24, Math.min(PANEL_H - 24, p.y)),
  };
}
