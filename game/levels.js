// levels.js — the difference pool and the three rounds of Ember Room.
// Every difference is one toggle the scene painter understands; a round
// picks seven of them, so no two rounds hide quite the same secrets.
"use strict";

const PANEL_W = 560;
const PANEL_H = 420;
const DIFFS_PER_ROUND = 7;
const CLICK_RADIUS = 34;

// x, y: centre of the changed thing in panel coordinates. r: click radius.
const DIFFERENCE_POOL = [
  { id: "clock-hands",   x: 472, y: 74,  r: 36, label: "The clock tells a different time" },
  { id: "moon-star",     x: 128, y: 92,  r: 36, label: "A star joined the moon" },
  { id: "curtain-short", x: 196, y: 150, r: 36, label: "One curtain shrank" },
  { id: "book-missing",  x: 316, y: 128, r: 34, label: "A book left the shelf" },
  { id: "lamp-shade",    x: 520, y: 196, r: 36, label: "The lamp shade changed colour" },
  { id: "picture-sun",   x: 262, y: 84,  r: 38, label: "Day turned to night in the painting" },
  { id: "cat-tail",      x: 150, y: 356, r: 38, label: "The cat raised its tail" },
  { id: "mug-colour",    x: 300, y: 300, r: 34, label: "The mug was swapped" },
  { id: "flower-colour", x: 52,  y: 250, r: 36, label: "The plant bloomed differently" },
  { id: "cushion",       x: 434, y: 318, r: 38, label: "A cushion changed its mind" },
  { id: "fire-flame",    x: 394, y: 258, r: 38, label: "The fire grew taller" },
  { id: "rug-stripe",    x: 262, y: 388, r: 38, label: "The rug lost a stripe" },
  { id: "bird",          x: 92,  y: 150, r: 34, label: "A bird landed outside" },
  { id: "teapot",        x: 340, y: 306, r: 34, label: "The teapot vanished" },
  { id: "bunting-flag",  x: 330, y: 40,  r: 34, label: "One bunting flag changed colour" },
  { id: "slippers",      x: 470, y: 386, r: 36, label: "The slippers walked off" },
];

const ROUNDS = [
  { name: "Dusk",    seconds: 180, sky: ["#2b3a67", "#7a4a63"], wall: "#8a5a3b", glow: 0.55 },
  { name: "Morning", seconds: 165, sky: ["#8ec9e8", "#f6d9a0"], wall: "#a97a4e", glow: 0.18 },
  { name: "Midnight",seconds: 150, sky: ["#0d1533", "#27355e"], wall: "#6e452a", glow: 0.85 },
];

// Deterministic shuffle so a seed always deals the same round (screenshots,
// tests and replays agree), while New Round still feels fresh.
function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pickDifferences(seed, count) {
  const rand = seededRandom(seed);
  const pool = DIFFERENCE_POOL.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count || DIFFS_PER_ROUND);
}

// Which difference (if any) a click at panel coordinates hits.
function differenceAt(differences, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of differences) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= (d.r || CLICK_RADIUS) && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

if (typeof module !== "undefined") {
  module.exports = { PANEL_W, PANEL_H, DIFFS_PER_ROUND, CLICK_RADIUS, DIFFERENCE_POOL, ROUNDS, seededRandom, pickDifferences, differenceAt };
}
