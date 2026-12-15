// audio.js — tiny WebAudio chimes, synthesised so the game ships no
// sound files and plays fully offline. Created lazily on first input,
// as browsers require a gesture before audio may start.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }

// A found difference: a bright two-note chime that climbs with the combo.
export function playFound(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  tone(base, 0, 0.22, "triangle", 0.2);
  tone(base * 1.5, 0.07, 0.3, "triangle", 0.18);
  tone(base * 2, 0.14, 0.34, "sine", 0.1);
}

export function playWrong() {
  tone(196, 0, 0.2, "square", 0.07);
  tone(147, 0.09, 0.26, "square", 0.07);
}

export function playHint() {
  tone(880, 0, 0.16, "sine", 0.12);
  tone(1175, 0.1, 0.22, "sine", 0.12);
}

export function playTick() { tone(1047, 0, 0.07, "sine", 0.06); }

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.18));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.14));
}
