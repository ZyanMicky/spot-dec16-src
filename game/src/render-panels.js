// render-panels.js — procedural canvas art: dense bright workshop scenes, 20 toy kinds,
// found markers, hint rings and the keyboard crosshair. No images, no network.
import { PANEL_W, PANEL_H, mutatedObject } from "./scenes.js";

const INK = "#33241a";
function circle(ctx, x, y, r, fill, lw = 3) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
}
function ellipse(ctx, x, y, rx, ry, fill, lw = 3) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
}
function rrect(ctx, x, y, w, h, r, fill, lw = 3) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill, lw = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, color = INK, lw = 3.5) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.stroke();
}
export function drawStar(ctx, x, y, r, fill = "#ffd60a") {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.48 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
}
function drawHeart(ctx, x, y, s, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.75);
  ctx.bezierCurveTo(x - s * 1.25, y - s * 0.15, x - s * 0.55, y - s * 1.05, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.55, y - s * 1.05, x + s * 1.25, y - s * 0.15, x, y + s * 0.75);
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
}
// Pattern patch (stripes vs dots) clipped to a circle — the visible pattern mutation.
function patternPatch(ctx, x, y, r, pattern, c1, c2) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = c1; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = c2;
  if (pattern === "stripes") { for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * r * 0.55 - r * 0.14, y - r, r * 0.28, r * 2); }
  else { for (const [dx, dy] of [[-0.5, -0.4], [0.1, -0.55], [0.55, -0.1], [-0.25, 0.15], [0.35, 0.45], [-0.6, 0.5], [0, 0.75]])
    { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * 0.17, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
}
function face(ctx, x, y, s, happy = true) {
  circle(ctx, x - s * 0.32, y - s * 0.1, s * 0.09, INK, 1);
  circle(ctx, x + s * 0.32, y - s * 0.1, s * 0.09, INK, 1);
  ctx.beginPath();
  if (happy) ctx.arc(x, y + s * 0.08, s * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(x, y + s * 0.5, s * 0.3, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ellipse(ctx, x - s * 0.58, y + s * 0.22, s * 0.17, s * 0.11, "rgba(255,105,150,.75)", 0.5);
  ellipse(ctx, x + s * 0.58, y + s * 0.22, s * 0.17, s * 0.11, "rgba(255,105,150,.75)", 0.5);
}
function shadow(ctx, x, y, s) { ellipse(ctx, x, y + s * 0.92, s * 0.78, s * 0.16, "rgba(90,50,20,.28)", 0.5); }

// ---------------- the 20 toy kinds (+ sun / picture props) ----------------
const DRAW = {
  teddy(ctx, o) { const s = o.s;
    circle(ctx, -s * .62, -s * .68, s * .3, o.color); circle(ctx, s * .62, -s * .68, s * .3, o.color);
    circle(ctx, -s * .62, -s * .68, s * .15, o.color2, 2); circle(ctx, s * .62, -s * .68, s * .15, o.color2, 2);
    ellipse(ctx, 0, s * .38, s * .62, s * .55, o.color); patternPatch(ctx, 0, s * .42, s * .36, o.pattern, "#fff6e5", o.color2);
    circle(ctx, 0, -s * .42, s * .52, o.color); ellipse(ctx, 0, -s * .28, s * .28, s * .2, "#fff6e5", 2.5);
    face(ctx, 0, -s * .52, s * .62);
    ellipse(ctx, -s * .78, s * .3, s * .24, s * .42, o.color); ellipse(ctx, s * .78, s * .3, s * .24, s * .42, o.color);
    ellipse(ctx, -s * .42, s * .88, s * .3, s * .18, o.color2); ellipse(ctx, s * .42, s * .88, s * .3, s * .18, o.color2);
    drawHeart(ctx, o.flip * s * .55, -s * .82, s * .22, "#ef476f");
  },
  robot(ctx, o) { const s = o.s;
    line(ctx, 0, -s * .95, 0, -s * .62); circle(ctx, 0, -s * 1.0, s * .16, o.color2);
    rrect(ctx, -s * .58, -s * .62, s * 1.16, s * .78, s * .16, o.color);
    rrect(ctx, -s * .42, -s * .48, s * .84, s * .34, s * .1, "#e0fbff", 2.5);
    circle(ctx, -s * .2, -s * .31, s * .1, "#06d6a0", 2); circle(ctx, s * .2, -s * .31, s * .1, "#ef476f", 2);
    for (let i = 0; i < 4; i++) line(ctx, -s * .24 + i * s * .16, -s * .02, -s * .24 + i * s * .16, s * .1, INK, 3);
    rrect(ctx, -s * .5, s * .2, s, s * .62, s * .12, o.color2);
    patternPatch(ctx, 0, s * .51, s * .24, o.pattern, "#ffffff", o.color);
    rrect(ctx, -s * .88, s * .18, s * .3, s * .55, s * .12, o.color); rrect(ctx, s * .58, s * .18, s * .3, s * .55, s * .12, o.color);
    rrect(ctx, -s * .42, s * .82, s * .32, s * .22, 4, INK, 2); rrect(ctx, s * .1, s * .82, s * .32, s * .22, 4, INK, 2);
    drawStar(ctx, o.flip * s * .62, -s * .78, s * .2);
  },
  train(ctx, o) { const s = o.s;
    rrect(ctx, -s * .95, -s * .05, s * 1.25, s * .62, s * .12, o.color);
    rrect(ctx, s * .28, -s * .62, s * .62, s * .62, s * .1, o.color2);
    rrect(ctx, s * .4, -s * .5, s * .38, s * .34, 5, "#caf0f8", 2.5);
    rrect(ctx, -s * .82, -s * .48, s * .3, s * .45, 5, INK, 2);
    ellipse(ctx, -s * .67, -s * .62, s * .24, s * .13, "#ffffff", 2); ellipse(ctx, -s * .45, -s * .82, s * .3, s * .16, "#ffffff", 2);
    patternPatch(ctx, -s * .35, s * .26, s * .24, o.pattern, "#ffffff", o.color2);
    for (const wx of [-s * .62, -s * .05, s * .58]) { circle(ctx, wx, s * .68, s * .24, "#343a40"); circle(ctx, wx, s * .68, s * .1, "#ffd60a", 2); }
    tri(ctx, -s * .95, s * .55, -s * 1.18, s * .85, -s * .7, s * .85, "#e63946");
    drawStar(ctx, s * .6, -s * .82, s * .18);
  },
  balloon(ctx, o) { const s = o.s;
    ctx.beginPath(); ctx.moveTo(0, s * .55); ctx.bezierCurveTo(-s * .3, s * .8, s * .3, s * .95, 0, s * 1.12);
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, 0, -s * .25, s * .66, s * .82, o.color);
    patternPatch(ctx, o.flip * s * .28, -s * .45, s * .3, o.pattern, "rgba(255,255,255,.85)", o.color2);
    ellipse(ctx, -s * .3, -s * .62, s * .16, s * .3, "rgba(255,255,255,.65)", 0.5);
    tri(ctx, -s * .14, s * .55, s * .14, s * .55, 0, s * .72, o.color2);
    face(ctx, 0, -s * .2, s * .55);
  },
  jar(ctx, o) { const s = o.s;
    rrect(ctx, -s * .58, -s * .55, s * 1.16, s * 1.35, s * .22, "rgba(190,240,255,.55)");
    const candies = [[-.32,-.05],[.05,-.2],[.36,.02],[-.18,.32],[.28,.42],[-.4,.55],[.02,.62],[.42,.68],[-.05,.05]];
    candies.forEach(([dx, dy], i) => circle(ctx, dx * s, dy * s, s * .17, i % 2 ? o.color : o.color2, 2));
    rrect(ctx, -s * .66, -s * .88, s * 1.32, s * .34, s * .12, o.color);
    patternPatch(ctx, 0, -s * .71, s * .17, o.pattern, "#ffffff", o.color2);
    ellipse(ctx, -s * .36, -s * .1, s * .1, s * .42, "rgba(255,255,255,.7)", 0.5);
    drawHeart(ctx, o.flip * s * .62, -s * .95, s * .2, o.color2);
  },
  clock(ctx, o) { const s = o.s;
    tri(ctx, -s * .7, -s * .72, s * .7, -s * .72, 0, -s * 1.15, o.color2);
    rrect(ctx, -s * .62, -s * .72, s * 1.24, s * 1.5, s * .12, o.color);
    circle(ctx, 0, -s * .18, s * .46, "#fffdf0");
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
      line(ctx, Math.cos(a) * s * .36, -s * .18 + Math.sin(a) * s * .36, Math.cos(a) * s * .43, -s * .18 + Math.sin(a) * s * .43, INK, 2.5); }
    line(ctx, 0, -s * .18, o.flip * s * .26, -s * .42, INK, 4.5); line(ctx, 0, -s * .18, -o.flip * s * .16, -s * .02, "#e63946", 4);
    circle(ctx, 0, -s * .18, s * .07, INK, 1);
    line(ctx, 0, s * .32, o.flip * s * .3, s * .62); circle(ctx, o.flip * s * .34, s * .68, s * .15, "#ffd60a");
    patternPatch(ctx, -o.flip * s * .38, s * .55, s * .17, o.pattern, "#ffffff", o.color2);
  },
  horse(ctx, o) { const s = o.s;
    ctx.beginPath(); ctx.arc(0, s * .35, s * .95, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.lineWidth = s * .16; ctx.strokeStyle = o.color2; ctx.stroke();
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK;
    ellipse(ctx, -s * .1, -s * .05, s * .72, s * .42, o.color);
    patternPatch(ctx, -s * .25, -s * .02, s * .3, o.pattern, "#fff6e5", o.color2);
    ctx.save(); ctx.translate(o.flip * s * .62, -s * .48); ctx.rotate(o.flip * -0.5);
    ellipse(ctx, 0, 0, s * .42, s * .24, o.color); circle(ctx, o.flip * s * .18, -s * .08, s * .06, INK, 1);
    tri(ctx, -s * .1, -s * .2, s * .08, -s * .48, s * .2, -s * .16, o.color2); ctx.restore();
    for (const lx of [-s * .55, s * .35]) line(ctx, lx, s * .28, lx - s * .08, s * .78, o.color, s * .2);
    ctx.beginPath(); ctx.moveTo(-o.flip * s * .78, -s * .3);
    ctx.quadraticCurveTo(-o.flip * s * 1.05, s * .1, -o.flip * s * .85, s * .5);
    ctx.lineWidth = s * .18; ctx.strokeStyle = o.color2; ctx.stroke();
    drawStar(ctx, 0, -s * .55, s * .2);
  },
  doll(ctx, o) { const s = o.s;
    tri(ctx, 0, -s * .12, -s * .72, s * .92, s * .72, s * .92, o.color);
    patternPatch(ctx, 0, s * .55, s * .3, o.pattern, "#ffffff", o.color2);
    circle(ctx, 0, -s * .48, s * .42, "#ffe0bd");
    ctx.beginPath(); ctx.arc(0, -s * .55, s * .44, Math.PI, 2 * Math.PI);
    ctx.fillStyle = o.color2; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -s * .45, -s * .72, s * .2, o.color2); circle(ctx, s * .45, -s * .72, s * .2, o.color2);
    face(ctx, 0, -s * .42, s * .55);
    line(ctx, -s * .2, s * .05, -s * .72, s * .4, "#ffe0bd", s * .17); line(ctx, s * .2, s * .05, s * .72, s * .4, "#ffe0bd", s * .17);
    drawHeart(ctx, o.flip * s * .3, -s * .95, s * .22, "#ef476f");
  },
  ball(ctx, o) { const s = o.s;
    circle(ctx, 0, 0, s * .82, o.color);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, s * .82, 0, Math.PI * 2); ctx.clip();
    if (o.pattern === "stripes") { ctx.fillStyle = o.color2;
      for (let i = -2; i <= 2; i++) ctx.fillRect(i * s * .42 - s * .11, -s, s * .22, s * 2); }
    else { ctx.fillStyle = o.color2;
      for (const [dx, dy] of [[-.45,-.4],[.15,-.55],[.55,-.05],[-.2,.15],[.3,.5],[-.55,.45],[0,.8]])
        { ctx.beginPath(); ctx.arc(dx * s, dy * s, s * .17, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
    circle(ctx, 0, 0, s * .82, null);
    ellipse(ctx, -s * .34, -s * .42, s * .2, s * .13, "rgba(255,255,255,.8)", 0.5);
    drawStar(ctx, o.flip * s * .45, -s * .62, s * .2);
  },
  blocks(ctx, o) { const s = o.s;
    const letters = ["A", "B", "C"];
    [[-s * .45, s * .42, o.color], [s * .45, s * .42, o.color2], [0, -s * .42, o.color]].forEach(([x, y, c], i) => {
      rrect(ctx, x - s * .42, y - s * .42, s * .84, s * .84, s * .1, c);
      rrect(ctx, x - s * .28, y - s * .28, s * .56, s * .56, s * .07, "#fffdf0", 2);
      ctx.fillStyle = INK; ctx.font = `900 ${s * .52}px Trebuchet MS, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(letters[i], x, y + 2);
    });
    patternPatch(ctx, o.flip * s * .72, -s * .85, s * .2, o.pattern, "#ffffff", o.color2);
  },
  drum(ctx, o) { const s = o.s;
    line(ctx, -s * .75, -s * .95, -s * .2, -s * .45, "#b5651d", 6); line(ctx, s * .75, -s * .95, s * .2, -s * .45, "#b5651d", 6);
    circle(ctx, -s * .78, -s * .98, s * .14, o.color2); circle(ctx, s * .78, -s * .98, s * .14, o.color);
    rrect(ctx, -s * .78, -s * .48, s * 1.56, s * 1.15, s * .14, o.color);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-s * .78, -s * .48, s * 1.56, s * 1.15, s * .14); ctx.clip();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5;
    for (let i = -2; i < 3; i++) { ctx.beginPath();
      if (o.pattern === "stripes") { ctx.moveTo(i * s * .42, -s * .5); ctx.lineTo(i * s * .42 + s * .3, s * .7); }
      else { ctx.arc(i * s * .45, s * .1, s * .13, 0, Math.PI * 2); }
      ctx.stroke(); }
    ctx.restore();
    ellipse(ctx, 0, -s * .48, s * .78, s * .2, "#fff6e5");
    drawStar(ctx, 0, s * .12, s * .3, o.color2);
  },
  kite(ctx, o) { const s = o.s;
    tri(ctx, 0, -s * 1.0, -s * .68, -s * .1, 0, -s * .1, o.color);
    tri(ctx, 0, -s * 1.0, s * .68, -s * .1, 0, -s * .1, o.color2);
    tri(ctx, 0, s * .85, -s * .68, -s * .1, 0, -s * .1, o.color2);
    tri(ctx, 0, s * .85, s * .68, -s * .1, 0, -s * .1, o.color);
    patternPatch(ctx, 0, -s * .1, s * .22, o.pattern, "#ffffff", o.color);
    ctx.beginPath(); ctx.moveTo(0, s * .85);
    ctx.bezierCurveTo(o.flip * s * .5, s * 1.05, -o.flip * s * .4, s * 1.2, o.flip * s * .2, s * 1.35);
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    drawHeart(ctx, o.flip * s * .42, s * 1.02, s * .17, "#ef476f");
    drawHeart(ctx, -o.flip * s * .3, s * 1.22, s * .15, o.color2);
  },
  car(ctx, o) { const s = o.s;
    rrect(ctx, -s * .55, -s * .62, s * 1.05, s * .55, s * .22, o.color2);
    rrect(ctx, -s * .38, -s * .52, s * .34, s * .36, 6, "#caf0f8", 2.5);
    rrect(ctx, s * .08, -s * .52, s * .3, s * .36, 6, "#caf0f8", 2.5);
    rrect(ctx, -s * 1.0, -s * .12, s * 2.0, s * .62, s * .24, o.color);
    patternPatch(ctx, o.flip * s * .55, s * .18, s * .22, o.pattern, "#ffffff", o.color2);
    circle(ctx, o.flip * s * .92, s * .12, s * .13, "#ffe066", 2.5);
    for (const wx of [-s * .58, s * .58]) { circle(ctx, wx, s * .55, s * .27, "#343a40"); circle(ctx, wx, s * .55, s * .12, "#e9ecef", 2); }
    drawStar(ctx, 0, -s * .85, s * .18);
  },
  boat(ctx, o) { const s = o.s;
    line(ctx, 0, -s * 1.0, 0, s * .35, "#7c4a21", 6);
    tri(ctx, 0, -s * 1.0, 0, s * .1, o.flip * s * .78, s * .1, o.color);
    tri(ctx, 0, -s * .78, 0, s * .1, -o.flip * s * .55, s * .1, o.color2);
    patternPatch(ctx, o.flip * s * .3, -s * .25, s * .2, o.pattern, "#ffffff", o.color2);
    ctx.beginPath(); ctx.moveTo(-s * .95, s * .32); ctx.lineTo(s * .95, s * .32);
    ctx.lineTo(s * .62, s * .88); ctx.lineTo(-s * .62, s * .88); ctx.closePath();
    ctx.fillStyle = "#b5651d"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    for (const dx of [-0.45, 0, 0.45]) circle(ctx, dx * s, s * .58, s * .13, "#ffe066", 2.5);
    ctx.beginPath(); ctx.arc(-s * .5, s * 1.02, s * .3, Math.PI, 2 * Math.PI);
    ctx.arc(s * .1, s * 1.02, s * .3, Math.PI, 2 * Math.PI); ctx.arc(s * .68, s * 1.02, s * .26, Math.PI, 2 * Math.PI);
    ctx.lineWidth = 4; ctx.strokeStyle = "#118ab2"; ctx.stroke();
  },
  lamp(ctx, o) { const s = o.s;
    circle(ctx, 0, -s * .3, s * .78, "rgba(255,224,102,.45)", 0.5);
    tri(ctx, -s * .68, -s * .05, s * .68, -s * .05, s * .38, -s * .85, o.color);
    patternPatch(ctx, 0, -s * .42, s * .24, o.pattern, "#ffffff", o.color2);
    line(ctx, 0, -s * .05, 0, s * .72, INK, 7);
    ellipse(ctx, 0, s * .82, s * .48, s * .15, o.color2);
    drawStar(ctx, o.flip * s * .62, -s * .85, s * .2);
    for (const a of [-0.7, -0.25, 0.25, 0.7]) line(ctx, Math.sin(a) * s * .85, -s * .45 - Math.cos(a) * s * .1,
      Math.sin(a) * s * 1.08, -s * .45 - Math.cos(a) * s * .28, "#ffb703", 4);
  },
  plant(ctx, o) { const s = o.s;
    for (const a of [-0.85, -0.45, 0, 0.45, 0.85]) {
      ctx.save(); ctx.translate(0, s * .18); ctx.rotate(a);
      ellipse(ctx, 0, -s * .55, s * .2, s * .55, o.color); ctx.restore();
    }
    circle(ctx, o.flip * s * .4, -s * .62, s * .2, "#ef476f"); circle(ctx, o.flip * s * .4, -s * .62, s * .09, "#ffd60a", 2);
    circle(ctx, -o.flip * s * .48, -s * .35, s * .16, o.color2); circle(ctx, -o.flip * s * .48, -s * .35, s * .07, "#ffffff", 2);
    ctx.beginPath(); ctx.moveTo(-s * .52, s * .18); ctx.lineTo(s * .52, s * .18);
    ctx.lineTo(s * .38, s * .92); ctx.lineTo(-s * .38, s * .92); ctx.closePath();
    ctx.fillStyle = "#e76f51"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    patternPatch(ctx, 0, s * .55, s * .2, o.pattern, "#ffffff", o.color);
  },
  book(ctx, o) { const s = o.s;
    rrect(ctx, -s * .62, -s * .85, s * 1.24, s * 1.7, s * .1, o.color);
    rrect(ctx, -s * .62, -s * .85, s * .24, s * 1.7, s * .1, o.color2);
    rrect(ctx, -s * .22, -s * .6, s * .66, s * .8, 6, "#fffdf0", 2.5);
    drawStar(ctx, s * .11, -s * .2, s * .3, o.color2);
    for (let i = 0; i < 3; i++) line(ctx, -s * .18, s * .42 + i * s * .18, s * .42, s * .42 + i * s * .18, INK, 3);
    patternPatch(ctx, o.flip * s * .48, s * .68, s * .17, o.pattern, "#ffffff", o.color);
  },
  cupcake(ctx, o) { const s = o.s;
    ctx.beginPath(); ctx.moveTo(-s * .62, s * .05); ctx.lineTo(s * .62, s * .05);
    ctx.lineTo(s * .42, s * .92); ctx.lineTo(-s * .42, s * .92); ctx.closePath();
    ctx.fillStyle = o.color2; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = -2; i <= 2; i++) line(ctx, i * s * .24, s * .12, i * s * .17, s * .85, "rgba(255,255,255,.75)", 4);
    ellipse(ctx, 0, -s * .08, s * .72, s * .34, o.color);
    ellipse(ctx, -s * .3, -s * .36, s * .42, s * .3, o.color);
    ellipse(ctx, s * .28, -s * .42, s * .4, s * .32, o.color);
    ellipse(ctx, 0, -s * .66, s * .34, s * .28, o.color);
    const sprinkles = [[-.45,-.2],[.1,-.3],[.48,-.18],[-.15,-.55],[.3,-.62],[0,-.05]];
    sprinkles.forEach(([dx, dy], i) => line(ctx, dx * s, dy * s, dx * s + 9, dy * s + 5,
      ["#ffffff", "#ffd60a", "#06d6a0"][i % 3], 4.5));
    circle(ctx, o.flip * s * .18, -s * .95, s * .18, "#e63946");
    patternPatch(ctx, 0, s * .52, s * .2, o.pattern, "#ffffff", o.color);
  },
  rocket(ctx, o) { const s = o.s;
    ctx.beginPath(); ctx.moveTo(0, -s * 1.1);
    ctx.bezierCurveTo(s * .55, -s * .55, s * .5, s * .25, s * .34, s * .55);
    ctx.lineTo(-s * .34, s * .55);
    ctx.bezierCurveTo(-s * .5, s * .25, -s * .55, -s * .55, 0, -s * 1.1);
    ctx.fillStyle = "#f1fa8c"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    tri(ctx, -s * .38, s * .1, -s * .82, s * .72, -s * .3, s * .62, o.color);
    tri(ctx, s * .38, s * .1, s * .82, s * .72, s * .3, s * .62, o.color);
    circle(ctx, 0, -s * .28, s * .3, "#caf0f8"); circle(ctx, 0, -s * .28, s * .3, null);
    patternPatch(ctx, 0, s * .28, s * .2, o.pattern, "#ffffff", o.color2);
    tri(ctx, -s * .26, s * .58, s * .26, s * .58, 0, s * 1.12, "#ff9f1c");
    tri(ctx, -s * .14, s * .58, s * .14, s * .58, 0, s * .92, "#ffd60a");
    drawStar(ctx, o.flip * s * .62, -s * .72, s * .19, o.color2);
  },
  duck(ctx, o) { const s = o.s;
    ellipse(ctx, -o.flip * s * .12, s * .3, s * .78, s * .5, o.color);
    patternPatch(ctx, -o.flip * s * .3, s * .32, s * .28, o.pattern, "#ffffff", o.color2);
    circle(ctx, o.flip * s * .52, -s * .32, s * .42, o.color);
    ellipse(ctx, o.flip * s * .92, -s * .22, s * .3, s * .16, "#ff9f1c");
    circle(ctx, o.flip * s * .62, -s * .44, s * .08, INK, 1);
    ellipse(ctx, o.flip * s * .42, -s * .12, s * .15, s * .09, "rgba(255,105,150,.8)", 0.5);
    tri(ctx, -o.flip * s * .78, s * .05, -o.flip * s * 1.05, -s * .38, -o.flip * s * .55, -s * .2, o.color2);
    ctx.beginPath(); ctx.arc(-s * .45, s * .92, s * .34, Math.PI, 2 * Math.PI);
    ctx.arc(s * .25, s * .92, s * .34, Math.PI, 2 * Math.PI);
    ctx.lineWidth = 4.5; ctx.strokeStyle = "#118ab2"; ctx.stroke();
  },
  sun(ctx, o) { const s = o.s;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
      line(ctx, Math.cos(a) * s * .72, Math.sin(a) * s * .72, Math.cos(a) * s * 1.05, Math.sin(a) * s * 1.05, "#ff9f1c", 6); }
    circle(ctx, 0, 0, s * .68, o.color);
    patternPatch(ctx, o.flip * s * .34, -s * .3, s * .2, o.pattern, "#fff3b0", o.color2);
    face(ctx, 0, -s * .05, s * .62);
  },
  picture(ctx, o) { const s = o.s;
    rrect(ctx, -s * .85, -s * .7, s * 1.7, s * 1.4, 8, "#7c4a21");
    rrect(ctx, -s * .68, -s * .53, s * 1.36, s * 1.06, 5, "#caf0f8", 2.5);
    circle(ctx, o.flip * s * .38, -s * .28, s * .2, "#ffd60a", 2.5);
    tri(ctx, -s * .68, s * .53, -s * .15, -s * .12, s * .3, s * .53, o.color, 2.5);
    tri(ctx, -s * .05, s * .53, s * .38, s * .02, s * .68, s * .53, "#2a9d8f", 2.5);
    patternPatch(ctx, -o.flip * s * .45, s * .32, s * .16, o.pattern, "#ffffff", o.color);
  },
};

export function drawToy(ctx, obj) {
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.rotate(obj.tilt || 0);
  shadow(ctx, 0, 0, obj.s);
  (DRAW[obj.kind] || DRAW.ball)(ctx, obj);
  if (obj.accessory === "star") {
    drawStar(ctx, obj.s * 0.78, -obj.s * 0.95, obj.s * 0.42);
    drawStar(ctx, -obj.s * 0.72, -obj.s * 0.6, obj.s * 0.26, "#ff9fb2");
  }
  ctx.restore();
}

// Room shell: striped wallpaper, bunting, window glow, shelves, plank floor, rug.
function drawRoom(ctx, def) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, def.wall); grad.addColorStop(0.82, def.wall2); grad.addColorStop(0.83, def.floor);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = "rgba(255,255,255,.4)";
  for (let x = 18; x < PANEL_W; x += 52) ctx.fillRect(x, 0, 17, 452);
  ctx.fillStyle = "rgba(255,255,255,.55)";
  for (let y = 36; y < 440; y += 46) for (let x = 30 + ((y / 46) % 2) * 26; x < PANEL_W; x += 52) {
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // window with curtains, top centre-right
  rrect(ctx, 408, 22, 128, 104, 12, "#bde0fe", 4);
  line(ctx, 472, 22, 472, 126, "#ffffff", 7); line(ctx, 408, 74, 536, 74, "#ffffff", 7);
  tri(ctx, 408, 22, 442, 22, 408, 126, def.accent, 2.5); tri(ctx, 536, 22, 502, 22, 536, 126, def.accent, 2.5);
  ellipse(ctx, 452, 52, 26, 13, "#ffffff", 2); ellipse(ctx, 500, 98, 22, 11, "#ffffff", 2);
  // bunting string across the top
  ctx.beginPath(); ctx.moveTo(-6, 8); ctx.quadraticCurveTo(PANEL_W / 2, 52, PANEL_W + 6, 8);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  const flagColors = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#f78c6b", "#9b5de5"];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11, x = t * PANEL_W, y = 8 + Math.sin(t * Math.PI) * 30;
    tri(ctx, x - 21, y, x + 21, y, x, y + 38, flagColors[i % flagColors.length], 2.5);
  }
  // shelves with brackets and book spines between rows
  for (const sy of [222, 336, 450]) {
    rrect(ctx, 14, sy, PANEL_W - 28, 15, 6, def.shelf, 3.5);
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(20, sy + 3, PANEL_W - 40, 4);
    tri(ctx, 40, sy + 15, 74, sy + 15, 40, sy + 44, def.shelf, 2.5);
    tri(ctx, PANEL_W - 40, sy + 15, PANEL_W - 74, sy + 15, PANEL_W - 40, sy + 44, def.shelf, 2.5);
  }
  // plank floor + oval rug
  ctx.strokeStyle = "rgba(120,66,25,.55)"; ctx.lineWidth = 3;
  for (let x = 40; x < PANEL_W; x += 86) { ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x - 22, PANEL_H); ctx.stroke(); }
  ellipse(ctx, PANEL_W / 2, 512, 252, 34, def.accent, 3.5);
  ellipse(ctx, PANEL_W / 2, 512, 196, 24, "rgba(255,255,255,.75)", 2.5);
  ellipse(ctx, PANEL_W / 2, 512, 128, 15, def.wall, 2);
}

// Render one panel. side "right" applies every active difference's mutation.
export function renderScene(ctx, scene, side, activeDiffs) {
  drawRoom(ctx, scene.def);
  const mutated = new Map();
  if (side === "right") for (const d of activeDiffs) mutated.set(d.objectId, d.mutation);
  const sorted = [...scene.objects].sort((a, b) => a.y - b.y);
  for (const obj of sorted) {
    const shown = mutated.has(obj.id) ? mutatedObject(obj, mutated.get(obj.id)) : obj;
    if (shown) drawToy(ctx, shown);
    else { // vanished: leave a faint dust outline so the slot still reads as a place
      ctx.save(); ctx.setLineDash([6, 7]); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(120,80,40,.4)";
      ctx.beginPath(); ctx.arc(obj.x, obj.y, obj.s * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
}

// Big double-ring marker with a check badge — readable when the screenshot shrinks.
export function drawFoundMarker(ctx, diff, pulse = 0) {
  const r = diff.r + 7 + Math.sin(pulse) * 2;
  ctx.save();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.lineWidth = 9; ctx.strokeStyle = "#ffffff"; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.lineWidth = 5.5; ctx.strokeStyle = "#16a34a"; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r - 8, 0, Math.PI * 2);
  ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]); ctx.strokeStyle = "#ffd60a"; ctx.stroke();
  ctx.setLineDash([]);
  // numbered badge top-left so the found count reads at a glance
  const nx = diff.x - r * 0.74, ny = diff.y - r * 0.74;
  circle(ctx, nx, ny, 14, "#2563eb", 3.5);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 17px Trebuchet MS, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(diff.id + 1), nx, ny + 1);
  const bx = diff.x + r * 0.74, by = diff.y - r * 0.74;
  circle(ctx, bx, by, 15, "#16a34a", 3.5);
  ctx.beginPath(); ctx.moveTo(bx - 7, by + 1); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 8, by - 6);
  ctx.lineWidth = 4.5; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; ctx.stroke();
  ctx.restore();
}

export function drawHintRing(ctx, diff, t) {
  const r = diff.r + 16 + Math.sin(t * 6) * 7;
  ctx.save();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.lineWidth = 7; ctx.strokeStyle = "#ffffff"; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.lineWidth = 4.5; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -t * 40;
  ctx.strokeStyle = "#d61c4e"; ctx.stroke();
  drawStar(ctx, diff.x, diff.y - r - 4, 15);
  ctx.restore();
}

export function drawWrongMark(ctx, x, y, age) {
  const s = 17 + age * 14;
  ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age * 1.6);
  circle(ctx, x, y, s + 8, "rgba(255,255,255,.85)", 3);
  line(ctx, x - s * .6, y - s * .6, x + s * .6, y + s * .6, "#dc2626", 7);
  line(ctx, x + s * .6, y - s * .6, x - s * .6, y + s * .6, "#dc2626", 7);
  ctx.restore();
}

export function drawCrosshair(ctx, x, y, t) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 26 + Math.sin(t * 5) * 2.5, 0, Math.PI * 2);
  ctx.lineWidth = 6; ctx.strokeStyle = "#ffffff"; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 26 + Math.sin(t * 5) * 2.5, 0, Math.PI * 2);
  ctx.lineWidth = 3.5; ctx.strokeStyle = "#2563eb"; ctx.stroke();
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]])
    line(ctx, x + dx * 30, y + dy * 30, x + dx * 44, y + dy * 44, "#2563eb", 5);
  circle(ctx, x, y, 4, "#d61c4e", 2);
  ctx.restore();
}

export function drawPausedVeil(ctx) {
  ctx.fillStyle = "rgba(255,247,224,.72)"; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = INK; ctx.font = "900 54px Trebuchet MS, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("⏸ PAUSED", PANEL_W / 2, PANEL_H / 2);
}
