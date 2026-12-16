// scenes.js — the 8 workshop scenes: seeded object layouts + 9 registered mutations each.
// Standard play uses 7 differences per scene (8 x 7 = 56); Cozy uses 5, Expert all 9.

export const PANEL_W = 620;
export const PANEL_H = 540;

export const SCENE_DEFS = [
  { name: "Toy Shelf",      icon: "🧸", wall: "#ffe3ec", wall2: "#ffd0dd", floor: "#e8a56b", shelf: "#b5651d", accent: "#d61c4e", seed: 1101 },
  { name: "Train Table",    icon: "🚂", wall: "#d8f3ff", wall2: "#b5e6ff", floor: "#d99a5c", shelf: "#7c4a21", accent: "#2563eb", seed: 2202 },
  { name: "Doll Corner",    icon: "🎀", wall: "#f3e8ff", wall2: "#e2ccff", floor: "#eab07e", shelf: "#9a5b8f", accent: "#9333ea", seed: 3303 },
  { name: "Robot Bench",    icon: "🤖", wall: "#dcfce7", wall2: "#bbf7d0", floor: "#cf9257", shelf: "#527a5a", accent: "#059669", seed: 4404 },
  { name: "Balloon Nook",   icon: "🎈", wall: "#fff3c4", wall2: "#ffe38a", floor: "#e8a56b", shelf: "#b5651d", accent: "#ea580c", seed: 5505 },
  { name: "Candy Jars",     icon: "🍬", wall: "#ffe0f2", wall2: "#ffc4e4", floor: "#dda06a", shelf: "#a34a7c", accent: "#db2777", seed: 6606 },
  { name: "Clock Wall",     icon: "🕰️", wall: "#e0f2fe", wall2: "#bae6fd", floor: "#d99a5c", shelf: "#6b4f2a", accent: "#0369a1", seed: 7707 },
  { name: "Puppet Stage",   icon: "🎭", wall: "#ffedd5", wall2: "#fed7aa", floor: "#c9854e", shelf: "#8a3b2e", accent: "#dc2626", seed: 8808 },
];

// Toy kinds the renderer knows how to draw, grouped so each scene favours its own cast.
export const TOY_KINDS = [
  "teddy", "robot", "train", "balloon", "jar", "clock", "horse", "doll",
  "ball", "blocks", "drum", "kite", "car", "boat", "lamp", "plant",
  "book", "cupcake", "rocket", "duck",
];
const SCENE_CAST = [
  ["teddy", "doll", "ball", "blocks", "duck", "kite"],
  ["train", "car", "boat", "rocket", "blocks", "ball"],
  ["doll", "teddy", "cupcake", "lamp", "book", "balloon"],
  ["robot", "rocket", "car", "lamp", "blocks", "drum"],
  ["balloon", "kite", "ball", "duck", "cupcake", "teddy"],
  ["jar", "cupcake", "ball", "duck", "book", "lamp"],
  ["clock", "lamp", "book", "plant", "teddy", "boat"],
  ["horse", "doll", "drum", "kite", "robot", "balloon"],
];

export const TOY_COLORS = [
  "#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#f78c6b", "#9b5de5",
  "#00bbf9", "#f15bb5", "#8ac926", "#ff9f1c", "#4cc9f0", "#e63946",
];

// Deterministic RNG so every load (and every screenshot) renders the identical scene.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

// Shelf rows and floor spots: a dense, readable grid of toy slots.
const SLOT_ROWS = [
  { y: 168, xs: [78, 168, 258, 348, 438, 528], s: 46 },
  { y: 282, xs: [78, 168, 258, 348, 438, 528], s: 50 },
  { y: 396, xs: [78, 168, 258, 348, 438, 528], s: 54 },
  { y: 496, xs: [92, 212, 332, 452, 552], s: 44 },
];

// Build one scene: ~23 toys plus wall props, then choose 9 well-spread mutation targets.
export function buildScene(sceneIndex) {
  const def = SCENE_DEFS[sceneIndex];
  const rng = makeRng(def.seed);
  const cast = SCENE_CAST[sceneIndex];
  const objects = [];
  let id = 0;
  for (const row of SLOT_ROWS) {
    for (const x of row.xs) {
      const kind = rng() < 0.72 ? pick(rng, cast) : pick(rng, TOY_KINDS);
      objects.push({
        id: id++, kind,
        x: x + Math.round((rng() - 0.5) * 14),
        y: row.y + Math.round((rng() - 0.5) * 8),
        s: row.s + Math.round((rng() - 0.5) * 8),
        color: pick(rng, TOY_COLORS),
        color2: pick(rng, TOY_COLORS),
        flip: rng() < 0.5 ? 1 : -1,
        pattern: rng() < 0.5 ? "stripes" : "dots",
        tilt: (rng() - 0.5) * 0.14,
      });
    }
  }
  // Wall props that can also mutate: window sun, bunting flags, framed picture, wall clock.
  const props = [
    { id: id++, kind: "sun", x: 556, y: 74, s: 34, color: "#ffd60a", color2: "#ff9f1c", flip: 1, pattern: "dots", tilt: 0 },
    { id: id++, kind: "picture", x: 66, y: 76, s: 40, color: def.accent, color2: "#ffffff", flip: 1, pattern: "stripes", tilt: 0 },
    { id: id++, kind: "plant", x: 310, y: 70, s: 38, color: "#2a9d8f", color2: "#e76f51", flip: 1, pattern: "dots", tilt: 0 },
  ];
  const all = [...objects, ...props];

  // Mutation targets: shuffled, kept apart so markers never overlap.
  const order = [...all].sort(() => rng() - 0.5);
  const targets = [];
  for (const obj of order) {
    if (targets.length >= 9) break;
    if (targets.every((t) => Math.hypot(t.x - obj.x, t.y - obj.y) > 118)) targets.push(obj);
  }
  for (const obj of order) { // top up if spacing starved us
    if (targets.length >= 9) break;
    if (!targets.includes(obj)) targets.push(obj);
  }
  const mutationKinds = ["recolor", "vanish", "grow", "flip", "pattern", "shrink", "accessory", "recolor2", "tilt"];
  const differences = targets.map((obj, i) => ({
    id: i,
    objectId: obj.id,
    x: obj.x, y: obj.y,
    r: Math.max(40, obj.s * 0.92),
    mutation: mutationKinds[i % mutationKinds.length],
    label: describeMutation(obj, mutationKinds[i % mutationKinds.length]),
  }));
  return { def, objects: all, differences };
}

export function describeMutation(obj, mutation) {
  const names = {
    recolor: `the ${obj.kind} changed colour`, vanish: `the ${obj.kind} vanished`,
    grow: `the ${obj.kind} grew`, flip: `the ${obj.kind} turned around`,
    pattern: `the ${obj.kind} changed pattern`, shrink: `the ${obj.kind} shrank`,
    accessory: `the ${obj.kind} gained a star`, recolor2: `the ${obj.kind} swapped colours`,
    tilt: `the ${obj.kind} tipped over`,
  };
  return names[mutation] || `the ${obj.kind} changed`;
}

// Apply a mutation to a copy of an object for the right-hand panel.
export function mutatedObject(obj, mutation) {
  if (mutation === "vanish") return null;
  const m = { ...obj };
  const idx = TOY_COLORS.indexOf(obj.color);
  if (mutation === "recolor") m.color = TOY_COLORS[(idx + 5) % TOY_COLORS.length];
  if (mutation === "recolor2") { m.color = obj.color2; m.color2 = obj.color; }
  if (mutation === "grow") m.s = Math.round(obj.s * 1.45);
  if (mutation === "shrink") m.s = Math.round(obj.s * 0.55);
  if (mutation === "flip") m.flip = -obj.flip;
  if (mutation === "pattern") m.pattern = obj.pattern === "stripes" ? "dots" : "stripes";
  if (mutation === "tilt") m.tilt = obj.tilt + 0.55;
  if (mutation === "accessory") m.accessory = "star";
  return m;
}

export const ALL_SCENES = SCENE_DEFS.map((_, i) => buildScene(i));
export const TOTAL_STANDARD_DIFFERENCES = ALL_SCENES.length * 7; // 56
