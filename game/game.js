// game.js — Ember Room rules: rounds, clicks, timer, hints, keyboard ring,
// score and the win / time-up banners. Painting lives in scene.js.
"use strict";

const $ = (id) => document.getElementById(id);
const canvases = [$("canvas-left"), $("canvas-right")];
const contexts = canvases.map((c) => c.getContext("2d"));

const state = {
  roundIndex: 0,
  seed: 20261216,
  differences: [],
  found: new Set(),
  hintsLeft: 3,
  secondsLeft: 180,
  score: 0,
  streak: 0,
  mistakes: 0,
  playing: false,
  hintId: null,
  hintUntil: 0,
  flashes: [], // {x, y, ok, until}
  ring: { panel: 1, x: 280, y: 210, visible: false },
  lastTick: 0,
  message: "",
  messageUntil: 0,
};

function currentRound() {
  return ROUNDS[state.roundIndex % ROUNDS.length];
}

function startRound(seed, roundIndex) {
  state.seed = seed;
  state.roundIndex = roundIndex;
  state.differences = pickDifferences(seed, DIFFS_PER_ROUND);
  state.found = new Set();
  state.hintsLeft = 3;
  state.secondsLeft = currentRound().seconds;
  state.streak = 0;
  state.mistakes = 0;
  state.playing = true;
  state.hintId = null;
  state.flashes = [];
  $("banner").hidden = true;
  $("round-label").textContent = `${roundIndex + 1} · ${currentRound().name}`;
  say(`Round ${roundIndex + 1} — ${currentRound().name}. Seven things changed.`);
  refreshHud();
}

function say(text) {
  state.message = text;
  state.messageUntil = performance.now() + 2600;
}

function refreshHud() {
  const found = state.found.size;
  const remain = state.differences.length - found;
  $("counter").textContent = `${found} / ${state.differences.length} found`;
  $("remaining").textContent =
    remain === 0 ? "Every difference found!" :
    remain === 1 ? "1 difference remains" : `${remain} differences remain`;
  $("score").textContent = `Score ${state.score}`;
  const hintBtn = $("hint-btn");
  hintBtn.textContent = `Hint (H) · ${state.hintsLeft}`;
  hintBtn.disabled = state.hintsLeft <= 0 || !state.playing;
  const total = currentRound().seconds;
  $("timer-bar").style.width = `${Math.max(0, state.secondsLeft / total * 100)}%`;
  const s = Math.max(0, Math.ceil(state.secondsLeft));
  $("timer").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function guess(panel, x, y) {
  if (!state.playing) return;
  const hit = differenceAt(state.differences.filter((d) => !state.found.has(d.id)), x, y);
  const now = performance.now();
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintId === hit.id) state.hintId = null;
    state.flashes.push({ x: hit.x, y: hit.y, ok: true, until: now + 700 });
    say(`${hit.label}. +${gained}${state.streak > 1 ? ` · streak ×${state.streak}` : ""}`);
    chime(660 + state.streak * 60);
    if (state.found.size === state.differences.length) return winRound();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.secondsLeft -= 5;
    state.flashes.push({ x, y, ok: false, until: now + 600 });
    say("Nothing changed there — 5 seconds gone.");
    chime(180);
    if (state.secondsLeft <= 0) return loseRound();
  }
  refreshHud();
}

function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const open = state.differences.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2400;
  state.score = Math.max(0, state.score - 40);
  say("Look where the golden ring pulses…");
  refreshHud();
}

function winRound() {
  state.playing = false;
  const bonus = Math.ceil(state.secondsLeft) * 2;
  state.score += bonus;
  refreshHud();
  showBanner(
    "Room restored!",
    `All 7 differences found with ${Math.ceil(state.secondsLeft)}s to spare · time bonus +${bonus} · score ${state.score}`,
    "Next round",
    () => startRound(state.seed + 7919, state.roundIndex + 1),
  );
  chime(880); setTimeout(() => chime(1174), 160);
}

function loseRound() {
  state.playing = false;
  state.secondsLeft = 0;
  refreshHud();
  const missed = state.differences.filter((d) => !state.found.has(d.id));
  showBanner(
    "The fire went out",
    `You found ${state.found.size} of 7. Still hiding: ${missed.map((d) => d.label.toLowerCase()).join("; ")}.`,
    "Try this room again",
    () => startRound(state.seed, state.roundIndex),
  );
  chime(140);
}

function showBanner(title, text, buttonLabel, action) {
  const banner = $("banner");
  banner.innerHTML = "";
  const h = document.createElement("h1"); h.textContent = title;
  const p = document.createElement("p"); p.textContent = text;
  const b = document.createElement("button"); b.type = "button"; b.textContent = buttonLabel;
  b.addEventListener("click", action);
  banner.append(h, p, b);
  banner.hidden = false;
  b.focus();
}

// Tiny WebAudio chime; created on first user gesture, silent otherwise.
let audioCtx = null;
function chime(freq) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine"; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.36);
  } catch (e) { /* sound is a garnish, never a requirement */ }
}

function drawMarker(ctx, d, now) {
  const pulse = 1 + Math.sin(now / 220) * 0.06;
  ctx.beginPath();
  ctx.arc(d.x, d.y, 30 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath();
  ctx.arc(d.x, d.y, 30 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(60,30,0,.85)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(d.x - 9, d.y); ctx.lineTo(d.x - 3, d.y + 7); ctx.lineTo(d.x + 10, d.y - 8);
  ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.stroke();
}

function drawPanel(panel, now) {
  const ctx = contexts[panel];
  const diffs = panel === 0 ? new Set() : new Set(state.differences.map((d) => d.id));
  paintScene(ctx, currentRound(), diffs);
  for (const d of state.differences) {
    if (state.found.has(d.id)) drawMarker(ctx, d, now);
  }
  if (state.hintId && now < state.hintUntil) {
    const d = state.differences.find((x) => x.id === state.hintId);
    if (d) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, 44 + Math.sin(now / 130) * 8, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,210,60,.9)"; ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  state.flashes = state.flashes.filter((f) => now < f.until);
  for (const f of state.flashes) {
    ctx.beginPath(); ctx.arc(f.x, f.y, f.ok ? 40 : 20, 0, Math.PI * 2);
    ctx.strokeStyle = f.ok ? "rgba(120,255,150,.8)" : "rgba(255,80,60,.9)";
    ctx.lineWidth = 4; ctx.stroke();
    if (!f.ok) {
      line(ctx, f.x - 9, f.y - 9, f.x + 9, f.y + 9, "rgba(255,80,60,.95)", 4);
      line(ctx, f.x + 9, f.y - 9, f.x - 9, f.y + 9, "rgba(255,80,60,.95)", 4);
    }
  }
  if (state.ring.visible && state.ring.panel === panel) {
    ctx.beginPath(); ctx.arc(state.ring.x, state.ring.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = "#fff3df"; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
    circle(ctx, state.ring.x, state.ring.y, 3, "#fff3df");
  }
  if (panel === 1 && state.message && now < state.messageUntil) {
    ctx.font = "bold 19px Georgia, serif";
    const w = ctx.measureText(state.message).width + 28;
    ctx.fillStyle = "rgba(28,14,2,.88)";
    rr(ctx, (PANEL_W - w) / 2, PANEL_H - 46, w, 34, 10); ctx.fill();
    ctx.fillStyle = "#ffd98a"; ctx.textAlign = "center";
    ctx.fillText(state.message, PANEL_W / 2, PANEL_H - 23);
    ctx.textAlign = "left";
  }
}

function frame(now) {
  if (state.playing && state.lastTick) {
    state.secondsLeft -= (now - state.lastTick) / 1000;
    if (state.secondsLeft <= 0) { loseRound(); }
    else if (Math.floor(now / 250) !== Math.floor(state.lastTick / 250)) refreshHud();
  }
  state.lastTick = now;
  drawPanel(0, now);
  drawPanel(1, now);
  requestAnimationFrame(frame);
}

canvases.forEach((canvas, panel) => {
  canvas.addEventListener("click", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * PANEL_W / rect.width;
    const y = (ev.clientY - rect.top) * PANEL_H / rect.height;
    guess(panel, x, y);
  });
});

$("hint-btn").addEventListener("click", useHint);
$("restart-btn").addEventListener("click", () =>
  startRound(state.seed + 104729, state.roundIndex));

document.addEventListener("keydown", (ev) => {
  const ring = state.ring;
  const step = ev.shiftKey ? 6 : 22;
  if (ev.key === "Tab") { ev.preventDefault(); ring.panel = 1 - ring.panel; ring.visible = true; }
  else if (ev.key === "ArrowLeft") { ring.x = Math.max(10, ring.x - step); ring.visible = true; ev.preventDefault(); }
  else if (ev.key === "ArrowRight") { ring.x = Math.min(PANEL_W - 10, ring.x + step); ring.visible = true; ev.preventDefault(); }
  else if (ev.key === "ArrowUp") { ring.y = Math.max(10, ring.y - step); ring.visible = true; ev.preventDefault(); }
  else if (ev.key === "ArrowDown") { ring.y = Math.min(PANEL_H - 10, ring.y + step); ring.visible = true; ev.preventDefault(); }
  else if (ev.key === "Enter" && ring.visible) guess(ring.panel, ring.x, ring.y);
  else if (ev.key === "h" || ev.key === "H") useHint();
  else if (ev.key === "r" || ev.key === "R") startRound(state.seed + 104729, state.roundIndex);
});

// Screenshot states: ?shot=play|hint|win|start&seed=N deals a fixed round
// and pre-finds some differences so the cover shows a real mid-hunt moment.
function applyShotState() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  if (!shot) return false;
  const seed = Number(params.get("seed") || 7);
  startRound(seed, Number(params.get("round") || 0));
  state.playing = false; // freeze the clock for the camera
  const preFind = { start: 0, play: 3, hint: 2, win: 7 }[shot] ?? 3;
  state.differences.slice(0, preFind).forEach((d) => state.found.add(d.id));
  state.score = preFind * 125;
  state.secondsLeft = currentRound().seconds - 47;
  if (shot === "hint") {
    state.hintsLeft = 2;
    state.hintId = state.differences[preFind].id;
    state.hintUntil = performance.now() + 60000;
    say("Look where the golden ring pulses…");
    state.messageUntil = performance.now() + 60000;
  } else if (shot === "play") {
    say(`${state.differences[2].label}. +150 · streak ×3`);
    state.messageUntil = performance.now() + 60000;
  } else if (shot === "win") {
    state.secondsLeft = 63;
    showBanner("Room restored!",
      "All 7 differences found with 63s to spare · time bonus +126 · score 1001",
      "Next round", () => startRound(seed + 7919, 1));
  }
  refreshHud();
  return true;
}

if (!applyShotState()) startRound(state.seed, 0);
requestAnimationFrame(frame);
