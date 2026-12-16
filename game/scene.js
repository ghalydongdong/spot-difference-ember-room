// scene.js — paints the Ember Room. One painter, two panels: the copy is
// the same drawing with a set of difference toggles switched on, so every
// difference is hidden inside a scene worth studying.
"use strict";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}

function paintWallAndFloor(ctx, round) {
  ctx.fillStyle = round.wall; ctx.fillRect(0, 0, PANEL_W, 330);
  for (let x = 0; x < PANEL_W; x += 56) line(ctx, x, 0, x, 330, "rgba(0,0,0,.08)", 3);
  const floor = ctx.createLinearGradient(0, 330, 0, PANEL_H);
  floor.addColorStop(0, "#7a4a26"); floor.addColorStop(1, "#54300f");
  ctx.fillStyle = floor; ctx.fillRect(0, 330, PANEL_W, 90);
  for (let y = 344; y < PANEL_H; y += 18) line(ctx, 0, y, PANEL_W, y, "rgba(0,0,0,.18)", 2);
  for (let x = 30; x < PANEL_W; x += 92) line(ctx, x, 330, x - 14, PANEL_H, "rgba(0,0,0,.14)", 2);
  line(ctx, 0, 330, PANEL_W, 330, "#3d2108", 5);
}

function paintBunting(ctx, changed) {
  const colours = ["#e25822", "#f2b134", "#4f9d69", "#4a7fb5", "#c94f7c"];
  ctx.beginPath(); ctx.moveTo(215, 18); ctx.quadraticCurveTo(380, 52, 548, 16);
  ctx.strokeStyle = "#3d2108"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 228 + t * 306, y = 20 + Math.sin(t * Math.PI) * 20;
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 26); ctx.closePath();
    ctx.fillStyle = changed && i === 3 ? "#7b4fb5" : colours[i % colours.length];
    ctx.fill();
  }
}

function paintWindow(ctx, round, diffs) {
  const sky = ctx.createLinearGradient(0, 45, 0, 190);
  sky.addColorStop(0, round.sky[0]); sky.addColorStop(1, round.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(62, 48, 138, 140);
  // distant hills + pine silhouettes
  ctx.fillStyle = "rgba(20,30,40,.55)";
  ctx.beginPath(); ctx.moveTo(62, 188); ctx.quadraticCurveTo(110, 138, 150, 168);
  ctx.quadraticCurveTo(180, 146, 200, 170); ctx.lineTo(200, 188); ctx.closePath(); ctx.fill();
  for (const px of [78, 96, 176]) {
    ctx.beginPath(); ctx.moveTo(px, 188); ctx.lineTo(px + 9, 150); ctx.lineTo(px + 18, 188); ctx.closePath(); ctx.fill();
  }
  // moon (and, in the copy, a companion star)
  circle(ctx, 128, 92, 19, "#f7e8b0");
  circle(ctx, 121, 86, 4, "#e3cf8d"); circle(ctx, 135, 99, 3, "#e3cf8d");
  if (diffs.has("moon-star")) {
    ctx.fillStyle = "#ffe98a";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 6 : 14;
      const px = 162 + Math.cos(a) * rad, py = 74 + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  for (const [sx, sy] of [[82, 66], [104, 122], [184, 108], [74, 104]]) circle(ctx, sx, sy, 2, "rgba(255,244,200,.8)");
  if (diffs.has("bird")) {
    ctx.fillStyle = "#2e2a4a";
    ctx.beginPath(); ctx.ellipse(92, 152, 13, 9, -0.3, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 103, 144, 6, "#2e2a4a");
    ctx.beginPath(); ctx.moveTo(108, 144); ctx.lineTo(117, 147); ctx.lineTo(108, 149); ctx.closePath();
    ctx.fillStyle = "#f2b134"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(80, 156); ctx.lineTo(66, 166); ctx.lineTo(84, 163); ctx.closePath();
    ctx.fillStyle = "#2e2a4a"; ctx.fill();
    circle(ctx, 105, 143, 1.6, "#fff");
  }
  // frame + muntins + sill
  ctx.strokeStyle = "#4a2c12"; ctx.lineWidth = 8; ctx.strokeRect(62, 48, 138, 140);
  line(ctx, 131, 48, 131, 188, "#4a2c12", 5);
  line(ctx, 62, 118, 200, 118, "#4a2c12", 5);
  ctx.fillStyle = "#5d3a18"; ctx.fillRect(52, 188, 158, 10);
  // curtains; the right one shrinks in the copy
  for (const [cx, short] of [[48, false], [196, diffs.has("curtain-short")]]) {
    const len = short ? 92 : 158;
    ctx.fillStyle = "#a83a32";
    ctx.beginPath(); ctx.moveTo(cx, 40); ctx.lineTo(cx + 26, 40);
    ctx.quadraticCurveTo(cx + 18, 40 + len * 0.6, cx + 24, 40 + len);
    ctx.lineTo(cx + 2, 40 + len); ctx.quadraticCurveTo(cx + 8, 40 + len * 0.5, cx, 40);
    ctx.closePath(); ctx.fill();
    for (let i = 1; i < 4; i++) line(ctx, cx + i * 6, 46, cx + i * 6, 34 + len, "rgba(0,0,0,.22)", 2);
    ctx.fillStyle = "#f2b134"; ctx.fillRect(cx, 36 + len, 26, 6);
  }
  line(ctx, 40, 38, 232, 38, "#3d2108", 5);
  circle(ctx, 40, 38, 6, "#f2b134"); circle(ctx, 232, 38, 6, "#f2b134");
}

function paintPicture(ctx, changed) {
  ctx.fillStyle = "#4a2c12"; ctx.fillRect(228, 52, 72, 64);
  const g = ctx.createLinearGradient(0, 58, 0, 110);
  if (changed) { g.addColorStop(0, "#1d2a52"); g.addColorStop(1, "#4a5a8a"); }
  else { g.addColorStop(0, "#8ec9e8"); g.addColorStop(1, "#f6d9a0"); }
  ctx.fillStyle = g; ctx.fillRect(234, 58, 60, 52);
  circle(ctx, 262, 84, 13, changed ? "#e8ecf7" : "#ffd23c");
  if (changed) circle(ctx, 257, 80, 11, "#33477a");
  ctx.fillStyle = changed ? "#22304f" : "#4f9d69";
  ctx.beginPath(); ctx.moveTo(234, 110); ctx.quadraticCurveTo(262, 88, 294, 110); ctx.closePath(); ctx.fill();
}

function paintClock(ctx, changed) {
  circle(ctx, 472, 74, 34, "#4a2c12");
  circle(ctx, 472, 74, 28, "#f7ecd2");
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    circle(ctx, 472 + Math.sin(a) * 23, 74 - Math.cos(a) * 23, i % 3 ? 1.6 : 2.6, "#4a2c12");
  }
  const hourA = (changed ? 10.1 : 7.05) / 12 * Math.PI * 2;
  const minA = (changed ? 10 : 4) / 60 * Math.PI * 2;
  line(ctx, 472, 74, 472 + Math.sin(hourA) * 15, 74 - Math.cos(hourA) * 15, "#33200c", 5);
  line(ctx, 472, 74, 472 + Math.sin(minA) * 22, 74 - Math.cos(minA) * 22, "#33200c", 3);
  circle(ctx, 472, 74, 3.5, "#c0392b");
}

function paintBookshelf(ctx, changed) {
  ctx.fillStyle = "#4a2c12"; ctx.fillRect(234, 128, 92, 128);
  const colours = ["#c0392b", "#2e6da4", "#4f9d69", "#f2b134", "#7b4fb5", "#d97b29", "#3a8a8a", "#a83a32"];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 136 + shelf * 42;
    ctx.fillStyle = "#2e1a08"; ctx.fillRect(240, y, 80, 34);
    let x = 243;
    for (let i = 0; i < 8 && x < 312; i++) {
      if (changed && shelf === 0 && i === 7) { x += 10; continue; } // the missing book
      const w = 7 + ((i * 3 + shelf) % 3) * 2, h = 26 + ((i + shelf) % 3) * 3;
      ctx.fillStyle = colours[(i + shelf * 3) % colours.length];
      ctx.fillRect(x, y + 34 - h, w, h);
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x + 1, y + 38 - h, w - 2, 3);
      x += w + 2;
    }
    ctx.fillStyle = "#5d3a18"; ctx.fillRect(238, y + 34, 84, 5);
  }
  // a small plant on top
  ctx.fillStyle = "#b5542c"; ctx.beginPath();
  ctx.moveTo(268, 128); ctx.lineTo(292, 128); ctx.lineTo(287, 112); ctx.lineTo(273, 112); ctx.closePath(); ctx.fill();
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath(); ctx.ellipse(280 + Math.sin(a) * 14, 104 - Math.cos(a) * 6, 5, 11, a, 0, Math.PI * 2);
    ctx.fillStyle = "#3e7d4e"; ctx.fill();
  }
}

function paintFireplace(ctx, round, changed) {
  ctx.fillStyle = "#8a4a3a"; ctx.fillRect(340, 196, 108, 134);
  ctx.fillStyle = "rgba(0,0,0,.16)";
  for (let y = 210; y < 330; y += 16) ctx.fillRect(340, y, 108, 3);
  for (let x = 356; x < 448; x += 24) ctx.fillRect(x, 196, 3, 134);
  ctx.fillStyle = "#5d3a18"; ctx.fillRect(332, 186, 124, 12); // mantel
  // candles on the mantel
  for (const cx of [352, 436]) {
    ctx.fillStyle = "#f3e2c7"; ctx.fillRect(cx - 4, 164, 8, 22);
    ctx.beginPath(); ctx.ellipse(cx, 158, 4, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#ffb347"; ctx.fill();
  }
  ctx.fillStyle = "#241407";
  ctx.beginPath(); ctx.moveTo(362, 330); ctx.lineTo(362, 252);
  ctx.quadraticCurveTo(394, 222, 426, 252); ctx.lineTo(426, 330); ctx.closePath(); ctx.fill();
  // logs
  line(ctx, 372, 318, 418, 306, "#5d3a18", 11);
  line(ctx, 374, 306, 416, 320, "#6e4520", 11);
  // flames — taller in the copy
  const tall = changed ? 1.55 : 1;
  for (const [fx, fw, fh, col] of [[394, 34, 88, "#e25822"], [382, 22, 66, "#f28c28"], [406, 20, 60, "#f28c28"], [394, 14, 48, "#ffd23c"]]) {
    ctx.beginPath();
    ctx.moveTo(fx - fw / 2, 312);
    ctx.quadraticCurveTo(fx - fw / 2, 312 - fh * tall * 0.6, fx, 312 - fh * tall);
    ctx.quadraticCurveTo(fx + fw / 2, 312 - fh * tall * 0.6, fx + fw / 2, 312);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  const glow = ctx.createRadialGradient(394, 280, 10, 394, 280, 150);
  glow.addColorStop(0, `rgba(255,150,50,${round.glow * 0.5})`);
  glow.addColorStop(1, "rgba(255,150,50,0)");
  ctx.fillStyle = glow; ctx.fillRect(244, 130, 300, 290);
}

function paintPlant(ctx, changed) {
  ctx.fillStyle = "#2e6da4";
  ctx.beginPath(); ctx.moveTo(30, 300); ctx.lineTo(76, 300); ctx.lineTo(68, 344); ctx.lineTo(38, 344); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2b134"; ctx.fillRect(30, 300, 46, 7);
  for (const a of [-1, -0.6, -0.25, 0.15, 0.55, 0.95]) {
    ctx.beginPath();
    ctx.ellipse(53 + Math.sin(a) * 30, 262 - Math.cos(a) * 26, 8, 26, a, 0, Math.PI * 2);
    ctx.fillStyle = "#3e7d4e"; ctx.fill();
  }
  for (const [fx, fy] of [[34, 238], [56, 224], [74, 244], [46, 254]]) {
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * 2 / 5;
      circle(ctx, fx + Math.cos(a) * 7, fy + Math.sin(a) * 7, 6, changed ? "#7b4fb5" : "#e86a92");
    }
    circle(ctx, fx, fy, 4.5, "#ffd23c");
  }
}

function paintLamp(ctx, changed) {
  line(ctx, 520, 330, 520, 222, "#3d2108", 6);
  ctx.fillStyle = "#3d2108"; ctx.beginPath(); ctx.ellipse(520, 334, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(494, 222); ctx.lineTo(504, 172); ctx.lineTo(536, 172); ctx.lineTo(546, 222); ctx.closePath();
  ctx.fillStyle = changed ? "#3a8a8a" : "#f2b134"; ctx.fill();
  ctx.fillStyle = "rgba(255,220,150,.55)";
  ctx.beginPath(); ctx.moveTo(494, 222); ctx.lineTo(546, 222); ctx.lineTo(556, 300); ctx.lineTo(484, 300); ctx.closePath(); ctx.fill();
}

function paintSofa(ctx, changed) {
  ctx.save(); ctx.translate(6, 18); // sit lower so the fire stays visible
  ctx.fillStyle = "#6d3b5e"; rr(ctx, 384, 268, 150, 62, 16); ctx.fill();
  ctx.fillStyle = "#7d466c"; rr(ctx, 376, 292, 166, 52, 14); ctx.fill();
  ctx.fillStyle = "#5e3150"; rr(ctx, 372, 282, 30, 62, 12); ctx.fill(); rr(ctx, 516, 282, 30, 62, 12); ctx.fill();
  ctx.fillStyle = "#8a527c"; rr(ctx, 404, 298, 58, 34, 8); ctx.fill(); rr(ctx, 464, 298, 58, 34, 8); ctx.fill();
  // the cushion that changes its mind
  ctx.save(); ctx.translate(428, 300); ctx.rotate(-0.18);
  ctx.fillStyle = changed ? "#4f9d69" : "#f2b134"; rr(ctx, -22, -20, 44, 40, 9); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2; rr(ctx, -16, -14, 32, 28, 7); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.translate(496, 302); ctx.rotate(0.15);
  ctx.fillStyle = "#c94f7c"; rr(ctx, -20, -18, 40, 36, 9); ctx.fill(); ctx.restore();
  line(ctx, 392, 344, 392, 358, "#3d2108", 6); line(ctx, 528, 344, 528, 358, "#3d2108", 6);
  ctx.restore();
}

function paintRugAndCat(ctx, diffs) {
  ctx.beginPath(); ctx.ellipse(262, 386, 190, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#a83a32"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(262, 386, 158, 23, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#c4553b"; ctx.fill();
  if (!diffs.has("rug-stripe")) {
    ctx.beginPath(); ctx.ellipse(262, 386, 118, 16, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#f2b134"; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(262, 386, 74, 10, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#7a2a24"; ctx.lineWidth = 4; ctx.stroke();
  // the cat, asleep on the rug (tail up in the copy)
  const raised = diffs.has("cat-tail");
  ctx.strokeStyle = "#e08a3c"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(186, 362);
  if (raised) ctx.quadraticCurveTo(214, 350, 208, 318);
  else ctx.quadraticCurveTo(216, 368, 228, 356);
  ctx.stroke();
  if (raised) circle(ctx, 208, 316, 7, "#f3e2c7");
  ctx.beginPath(); ctx.ellipse(152, 360, 40, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#e08a3c"; ctx.fill();
  for (const sx of [132, 150, 168]) line(ctx, sx, 344, sx - 4, 360, "#b96a24", 5);
  circle(ctx, 116, 350, 17, "#e08a3c");
  for (const ex of [104, 126]) {
    ctx.beginPath(); ctx.moveTo(ex, 340); ctx.lineTo(ex + 3, 326); ctx.lineTo(ex + 11, 338); ctx.closePath();
    ctx.fillStyle = "#e08a3c"; ctx.fill();
  }
  ctx.strokeStyle = "#7a4a16"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(110, 350, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(124, 350, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  circle(ctx, 117, 357, 2.4, "#c94f7c");
  line(ctx, 96, 356, 84, 353, "rgba(255,255,255,.7)", 1.6);
  line(ctx, 96, 360, 85, 362, "rgba(255,255,255,.7)", 1.6);
  ctx.fillStyle = "#f3e2c7"; ctx.beginPath(); ctx.ellipse(138, 376, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
}

function paintTable(ctx, diffs) {
  ctx.fillStyle = "#5d3a18"; rr(ctx, 252, 316, 128, 12, 5); ctx.fill();
  line(ctx, 264, 328, 258, 366, "#4a2c12", 8); line(ctx, 368, 328, 374, 366, "#4a2c12", 8);
  // open book
  ctx.fillStyle = "#f7ecd2";
  ctx.beginPath(); ctx.moveTo(316, 316); ctx.quadraticCurveTo(296, 306, 278, 312);
  ctx.lineTo(278, 318); ctx.quadraticCurveTo(296, 313, 316, 320); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(316, 316); ctx.quadraticCurveTo(336, 306, 354, 312);
  ctx.lineTo(354, 318); ctx.quadraticCurveTo(336, 313, 316, 320); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i++) {
    line(ctx, 284, 313 + i * 2, 308, 315 + i * 2, "#b09a72", 1.6);
    line(ctx, 324, 315 + i * 2, 348, 313 + i * 2, "#b09a72", 1.6);
  }
  // mug (swapped in the copy) with steam
  const mug = diffs.has("mug-colour") ? "#4f9d69" : "#c0392b";
  ctx.fillStyle = mug; rr(ctx, 288, 292, 24, 24, 4); ctx.fill();
  ctx.strokeStyle = mug; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(316, 304, 8, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2.5;
  for (const sx of [294, 304]) {
    ctx.beginPath(); ctx.moveTo(sx, 288);
    ctx.quadraticCurveTo(sx - 4, 280, sx, 272); ctx.quadraticCurveTo(sx + 4, 265, sx, 258); ctx.stroke();
  }
  // teapot (gone in the copy)
  if (!diffs.has("teapot")) {
    ctx.fillStyle = "#3a8a8a";
    ctx.beginPath(); ctx.ellipse(346, 304, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(331, 300); ctx.lineTo(318, 290); ctx.lineTo(333, 292); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#3a8a8a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(362, 302, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    circle(ctx, 346, 290, 4, "#f2b134");
  }
}

function paintSlippers(ctx, changed) {
  if (changed) return;
  for (const [sx, flip] of [[452, 1], [488, -1]]) {
    ctx.save(); ctx.translate(sx, 388); ctx.scale(flip, 1);
    ctx.fillStyle = "#4a7fb5";
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -6, 15, 9, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = "#6ea3d4"; ctx.fill();
    circle(ctx, 20, -11, 6, "#f3e2c7");
    ctx.restore();
  }
}

// Paint one panel. `diffs` is a Set of active difference ids (empty for the
// original, the round's seven for the copy).
function paintScene(ctx, round, diffs) {
  paintWallAndFloor(ctx, round);
  paintBunting(ctx, diffs.has("bunting-flag"));
  paintWindow(ctx, round, diffs);
  paintPicture(ctx, diffs.has("picture-sun"));
  paintClock(ctx, diffs.has("clock-hands"));
  paintBookshelf(ctx, diffs.has("book-missing"));
  paintFireplace(ctx, round, diffs.has("fire-flame"));
  paintPlant(ctx, diffs.has("flower-colour"));
  paintLamp(ctx, diffs.has("lamp-shade"));
  paintRugAndCat(ctx, diffs);
  paintSofa(ctx, diffs.has("cushion"));
  paintTable(ctx, diffs);
  paintSlippers(ctx, diffs.has("slippers"));
}
