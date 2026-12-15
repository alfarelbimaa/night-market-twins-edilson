// main.js — game state, rendering both panels, input, timer, scoring.
// The two pictures are painted from the same scene; the right one applies
// the chosen differences. Markers, hints, the zoom lens and the keyboard
// reticle are drawn over the top so a screenshot always shows the hunt.

import { SCENES, PANEL_W, PANEL_H } from "./scenes.js";
import { drawItem } from "./paint.js";
import {
  DIFFICULTIES, chooseDifferences, mutatedItem, differenceCentre,
  hitRadius, mutationName,
} from "./differences.js";
import {
  playFound, playWrong, playHint, playTick, playWin, playLose,
  setSoundEnabled, soundEnabled,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvases = { left: $("panel-left"), right: $("panel-right") };
const params = new URLSearchParams(location.search);

const state = {
  sceneIndex: 0,
  difficulty: "classic",
  differences: [],
  byItem: new Map(),
  score: 0,
  combo: 1,
  mistakes: 0,
  hintsLeft: 3,
  secondsLeft: 300,
  playing: false,
  paused: false,
  finished: false,
  hintUntil: 0,
  hintTarget: null,
  wrongMarks: [],
  ripples: [],
  zoom: false,
  pointer: null, // {side, x, y}
  reticle: { side: "right", x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTickSecond: -1,
  startedAt: 0,
};

function scene() { return SCENES[state.sceneIndex]; }
function itemById(id) { return scene().items.find((it) => it.id === id); }
function remaining() { return state.differences.filter((d) => !d.found).length; }

function newHunt(sceneIndex, difficulty, seed) {
  state.sceneIndex = sceneIndex;
  state.difficulty = difficulty;
  const diff = DIFFICULTIES[difficulty];
  const huntSeed = seed ?? (Date.now() % 2147483647);
  state.differences = chooseDifferences(scene(), diff.count, huntSeed);
  state.byItem = new Map(state.differences.map((d) => [d.itemId, d]));
  state.score = 0;
  state.combo = 1;
  state.mistakes = 0;
  state.hintsLeft = diff.hints;
  state.secondsLeft = diff.seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintUntil = 0;
  state.hintTarget = null;
  state.wrongMarks = [];
  state.ripples = [];
  state.startedAt = performance.now();
  $("overlay").hidden = true;
  $("pause-btn").textContent = "⏸ Pause";
  buildSceneTabs();
  syncHud();
  toast(`${scene().icon} ${scene().name} — find ${diff.count}`, false, 1400);
  draw();
}

function buildSceneTabs() {
  const tabs = $("scene-tabs");
  tabs.innerHTML = "";
  SCENES.forEach((sc, i) => {
    const btn = document.createElement("button");
    btn.textContent = `${sc.icon} ${sc.name}`;
    btn.className = i === state.sceneIndex ? "active" : "";
    btn.setAttribute("role", "tab");
    btn.title = sc.blurb;
    btn.addEventListener("click", () => newHunt(i, state.difficulty));
    tabs.appendChild(btn);
  });
  document.querySelectorAll(".diff-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.diff === state.difficulty);
  });
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function syncHud() {
  const total = state.differences.length;
  const found = total - remaining();
  $("remain-count").textContent = remaining();
  $("counter").classList.toggle("danger", remaining() <= 2 && state.playing && !state.finished);
  $("found-count").textContent = `${found} / ${total}`;
  $("score").textContent = state.score;
  $("combo").textContent = `×${state.combo}`;
  $("clock").textContent = formatClock(state.secondsLeft);
  $("clock").classList.toggle("low", state.secondsLeft <= 30 && state.playing);
  const diff = DIFFICULTIES[state.difficulty];
  $("timer-fill").style.width = `${Math.max(0, (state.secondsLeft / diff.seconds) * 100)}%`;
  $("hint-count").textContent = `(${state.hintsLeft})`;
  $("hint-btn").disabled = state.hintsLeft <= 0 || state.finished;
  const pips = $("pips");
  pips.innerHTML = "";
  for (const d of state.differences) {
    const pip = document.createElement("span");
    pip.className = d.found ? "pip found" : "pip";
    pip.textContent = "✓";
    pips.appendChild(pip);
  }
}

let toastTimer = 0;
function toast(message, bad = false, ms = 1100) {
  const el = $("toast");
  el.textContent = message;
  el.className = bad ? "show bad" : "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ""; }, ms);
}

// ---- rendering ----------------------------------------------------------

function paintPanel(ctx, side) {
  const sc = scene();
  sc.backdrop(ctx, PANEL_W, PANEL_H);
  for (const item of sc.items) {
    const diff = side === "right" ? state.byItem.get(item.id) : null;
    drawItem(ctx, mutatedItem(item, diff));
  }
  const now = performance.now();
  // Found markers: a gold ring and tick on both pictures.
  for (const d of state.differences) {
    if (!d.found) continue;
    const item = itemById(d.itemId);
    const c = differenceCentre(item, d);
    const pop = Math.min(1, (now - d.foundAt) / 260);
    const r = hitRadius(item) * 0.82 * (0.6 + 0.4 * pop);
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffc857"; ctx.lineWidth = 4;
    ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 5;
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(c.x, c.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(46,196,182,0.9)"; ctx.lineWidth = 2.4; ctx.stroke();
    const bx = c.x + r * 0.72, by = c.y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#2ec4b6"; ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
    ctx.strokeStyle = "#04302b"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke();
  }
  // Hint: a breathing ring around one unfound secret, on both panels.
  if (state.hintTarget && now < state.hintUntil) {
    const item = itemById(state.hintTarget.itemId);
    const c = differenceCentre(item, state.hintTarget);
    const pulse = 1 + Math.sin(now / 160) * 0.14;
    ctx.beginPath(); ctx.arc(c.x, c.y, 52 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,200,87,0.95)"; ctx.lineWidth = 3.4;
    ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
  }
  // Wrong-click crosses fade out.
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 650);
  for (const m of state.wrongMarks) {
    if (m.side !== side) continue;
    const fade = 1 - (now - m.at) / 650;
    ctx.strokeStyle = `rgba(255,80,80,${fade})`; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  // Found ripples expand and fade.
  state.ripples = state.ripples.filter((r) => now - r.at < 520);
  for (const r of state.ripples) {
    const t = (now - r.at) / 520;
    ctx.beginPath(); ctx.arc(r.x, r.y, 14 + t * 52, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,214,120,${1 - t})`; ctx.lineWidth = 3.4; ctx.stroke();
  }
  if (state.paused && !state.finished) {
    ctx.fillStyle = "rgba(18,12,44,0.72)"; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.fillStyle = "#fff7e8";
    ctx.font = '900 40px "Trebuchet MS", sans-serif';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("⏸ Paused", PANEL_W / 2, PANEL_H / 2);
  }
  if (state.reticle.visible && state.reticle.side === side && !state.finished) {
    const { x, y } = state.reticle;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6;
    ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 4;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 25, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 25, y);
    ctx.moveTo(x, y - 25); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 25);
    ctx.stroke(); ctx.shadowBlur = 0;
  }
}

// The zoom lens redraws a magnified disc of the same panel on top.
function paintLens(ctx, side) {
  if (!state.zoom || !state.pointer || state.pointer.side !== side || state.finished) return;
  const { x, y } = state.pointer;
  const R = 86, Z = 2.1;
  const off = document.createElement("canvas");
  off.width = PANEL_W; off.height = PANEL_H;
  paintPanel(off.getContext("2d"), side);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(off, x - R / Z, y - R / Z, (2 * R) / Z, (2 * R) / Z, x - R, y - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffc857"; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,14,50,0.8)"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = "#ff6b6b"; ctx.fill();
}

function draw() {
  for (const side of ["left", "right"]) {
    const ctx = canvases[side].getContext("2d");
    paintPanel(ctx, side);
    paintLens(ctx, side);
  }
}

// ---- play ---------------------------------------------------------------

function markAt(side, x, y) {
  if (!state.playing || state.paused || state.finished) return;
  let best = null, bestDist = Infinity;
  for (const d of state.differences) {
    if (d.found) continue;
    const item = itemById(d.itemId);
    const c = differenceCentre(item, d);
    const dist = Math.hypot(c.x - x, c.y - y);
    if (dist <= hitRadius(item) && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    best.found = true;
    best.foundAt = performance.now();
    const item = itemById(best.itemId);
    const c = differenceCentre(item, best);
    state.ripples.push({ x: c.x, y: c.y, at: performance.now() });
    const gained = 100 * state.combo;
    state.score += gained;
    playFound(state.combo);
    state.combo = Math.min(state.combo + 1, 8);
    if (state.hintTarget === best) state.hintTarget = null;
    toast(remaining() === 0 ? "🎉 That was the last one!"
      : `✓ Found — it ${mutationName(best.type)}  +${gained}`);
    if (remaining() === 0) finishHunt(true);
  } else {
    state.mistakes += 1;
    state.combo = 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - 8);
    state.wrongMarks.push({ side, x, y, at: performance.now() });
    canvases[side].classList.remove("shake");
    void canvases[side].offsetWidth;
    canvases[side].classList.add("shake");
    playWrong();
    toast("✗ Same on both sides — −8s", true, 900);
    if (state.secondsLeft <= 0) finishHunt(false);
  }
  syncHud();
  draw();
}

function useHint() {
  if (!state.playing || state.paused || state.finished || state.hintsLeft <= 0) return;
  const unfound = state.differences.filter((d) => !d.found);
  if (!unfound.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 150);
  state.combo = 1;
  state.hintTarget = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  playHint();
  toast("💡 One secret is ringed — −150");
  syncHud();
  draw();
}

function starsFor(win) {
  if (!win) return 0;
  let stars = 1;
  if (state.mistakes <= 3) stars += 1;
  if (state.secondsLeft >= DIFFICULTIES[state.difficulty].seconds * 0.35) stars += 1;
  return stars;
}

function finishHunt(win) {
  state.finished = true;
  state.playing = false;
  const timeBonus = win ? Math.round(state.secondsLeft) * 5 : 0;
  state.score += timeBonus;
  const stars = starsFor(win);
  if (win) playWin(); else playLose();
  // Reveal anything still hidden so the player learns the set.
  if (!win) {
    for (const d of state.differences) {
      if (!d.found) { d.found = true; d.foundAt = performance.now(); }
    }
  }
  const key = `night-market-twins-best-${scene().id}-${state.difficulty}`;
  let best = 0;
  try {
    best = Number(localStorage.getItem(key) || 0);
    if (win && state.score > best) { best = state.score; localStorage.setItem(key, String(best)); }
  } catch { /* storage may be unavailable; the hunt still counts */ }
  $("best-line").textContent = best
    ? `Best on ${scene().name} (${DIFFICULTIES[state.difficulty].label}): ${best}` : "";
  $("overlay-title").textContent = win ? "🎉 Every secret found" : "🌙 The twins keep their secrets";
  $("overlay-body").innerHTML = win
    ? `${scene().name} solved with ${formatClock(state.secondsLeft)} to spare.<br>` +
      `Score <strong>${state.score}</strong> (time bonus +${timeBonus}) · ` +
      `${state.mistakes} wrong click${state.mistakes === 1 ? "" : "s"}`
    : `Time ran out with ${remaining()} still hidden — now ringed for you.<br>` +
      `Score <strong>${state.score}</strong> · ${state.mistakes} wrong clicks`;
  $("overlay-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("overlay").hidden = false;
  syncHud();
  draw();
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  $("pause-btn").textContent = state.paused ? "▶ Resume" : "⏸ Pause";
  draw();
}

// ---- input --------------------------------------------------------------

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

for (const side of ["left", "right"]) {
  const canvas = canvases[side];
  canvas.addEventListener("pointermove", (event) => {
    const p = panelPoint(canvas, event);
    state.pointer = { side, ...p };
    if (state.zoom) draw();
  });
  canvas.addEventListener("pointerleave", () => {
    if (state.pointer?.side === side) state.pointer = null;
    if (state.zoom) draw();
  });
  canvas.addEventListener("click", (event) => {
    const p = panelPoint(canvas, event);
    state.reticle = { side, ...p, visible: false };
    markAt(side, p.x, p.y);
  });
  canvas.addEventListener("focus", () => {
    state.reticle.side = side;
    state.reticle.visible = true;
    draw();
  });
  canvas.addEventListener("blur", () => { state.reticle.visible = false; draw(); });
}

document.querySelectorAll(".diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => newHunt(state.sceneIndex, btn.dataset.diff));
});
$("hint-btn").addEventListener("click", useHint);
$("pause-btn").addEventListener("click", togglePause);
$("new-btn").addEventListener("click", () => newHunt(state.sceneIndex, state.difficulty));
$("zoom-btn").addEventListener("click", () => {
  state.zoom = !state.zoom;
  $("zoom-btn").setAttribute("aria-pressed", String(state.zoom));
  draw();
});
$("sound-btn").addEventListener("click", () => {
  setSoundEnabled(!soundEnabled());
  $("sound-btn").textContent = soundEnabled() ? "🔊 Sound" : "🔇 Muted";
  $("sound-btn").setAttribute("aria-pressed", String(soundEnabled()));
});
$("overlay-next").addEventListener("click", () =>
  newHunt((state.sceneIndex + 1) % SCENES.length, state.difficulty));
$("overlay-replay").addEventListener("click", () =>
  newHunt(state.sceneIndex, state.difficulty));

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key >= "1" && key <= "6") { newHunt(Number(key) - 1, state.difficulty); return; }
  if (key === "h") { useHint(); return; }
  if (key === "p") { togglePause(); return; }
  if (key === "z") { $("zoom-btn").click(); return; }
  if (key === "r") { newHunt(state.sceneIndex, state.difficulty); return; }
  const step = event.shiftKey ? 26 : 11;
  const r = state.reticle;
  let moved = true;
  if (event.key === "ArrowLeft") r.x = Math.max(8, r.x - step);
  else if (event.key === "ArrowRight") r.x = Math.min(PANEL_W - 8, r.x + step);
  else if (event.key === "ArrowUp") r.y = Math.max(8, r.y - step);
  else if (event.key === "ArrowDown") r.y = Math.min(PANEL_H - 8, r.y + step);
  else if (event.key === "Tab") {
    r.side = r.side === "left" ? "right" : "left";
    canvases[r.side].focus();
    event.preventDefault();
    return;
  } else if (event.key === "Enter" || event.key === " ") {
    if (document.activeElement === canvases.left || document.activeElement === canvases.right) {
      markAt(r.side, r.x, r.y);
      event.preventDefault();
    }
    return;
  } else moved = false;
  if (moved) {
    r.visible = true;
    if (document.activeElement !== canvases[r.side]) canvases[r.side].focus();
    event.preventDefault();
    draw();
  }
});

// ---- clock --------------------------------------------------------------

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.paused && !state.finished) {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
      syncHud();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      finishHunt(false);
    }
  }
  const animating = state.ripples.length || state.wrongMarks.length ||
    (state.hintTarget && now < state.hintUntil) ||
    state.differences.some((d) => d.found && now - d.foundAt < 300);
  if (animating) draw();
  requestAnimationFrame(frame);
}

// ---- staged screenshots (?shot=cover|harbour|garden|festival) ----------
// Deterministic mid-hunt states so the maker's screenshots show real
// gameplay: markers on found secrets, several still hidden, counter live.

function stageShot(name) {
  const seed = Number(params.get("seed") || 7);
  const setups = {
    cover: { scene: 0, difficulty: "classic", found: 4, seconds: 214, score: 1150, combo: 4 },
    harbour: { scene: 1, difficulty: "expert", found: 5, seconds: 268, score: 1600, combo: 5 },
    garden: { scene: 2, difficulty: "classic", found: 3, seconds: 187, score: 750, combo: 3, zoom: true },
    festival: { scene: 5, difficulty: "expert", found: 7, seconds: 142, score: 2300, combo: 6 },
  };
  const setup = setups[name] || setups.cover;
  newHunt(setup.scene, setup.difficulty, seed);
  clearTimeout(toastTimer);
  $("toast").className = ""; // no toast banner across the photograph
  state.secondsLeft = setup.seconds;
  state.score = setup.score;
  state.combo = setup.combo;
  state.differences.slice(0, setup.found).forEach((d, i) => {
    d.found = true;
    d.foundAt = performance.now() - 400 - i * 10;
  });
  if (setup.zoom) {
    state.zoom = true;
    $("zoom-btn").setAttribute("aria-pressed", "true");
    // Park the lens over the tea things, where the detail rewards a look.
    state.pointer = { side: "right", x: 238, y: 298 };
  }
  state.playing = false; // freeze the clock for the photograph
  syncHud();
  draw();
}

if (params.has("shot")) {
  stageShot(params.get("shot"));
} else {
  const startScene = Math.min(Math.max(Number(params.get("scene") || 0), 0), SCENES.length - 1);
  newHunt(startScene, params.get("difficulty") || "classic",
    params.has("seed") ? Number(params.get("seed")) : undefined);
}
requestAnimationFrame(frame);
