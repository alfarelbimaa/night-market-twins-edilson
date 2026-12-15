// scenes.js — the six pictures. Each scene is a painted backdrop plus a
// list of items; the difference engine mutates a fair, spread-out subset
// of the items on the right-hand twin. Backdrops use fixed seeds so both
// panels are pixel-identical apart from the chosen differences.

import { skyGradient, scatterStars, hill, circle, ellipse, box, tri, line } from "./paint.js";

let uid = 0;
function item(kind, x, y, opts = {}) {
  return {
    id: `${kind}-${uid++}`, kind, x, y,
    s: opts.s ?? 1, c: opts.c ?? "#ffc857", c2: opts.c2 ?? "#ff6b6b",
    alt: opts.alt, alt2: opts.alt2, label: opts.label, altLabel: opts.altLabel,
    flip: !!opts.flip, glow: opts.glow ?? true, sky: opts.sky,
    hour: opts.hour, minute: opts.minute, altHour: opts.altHour,
    weight: opts.weight ?? 1, radius: opts.radius ?? 34,
  };
}
function row(kind, xs, y, colours, opts = {}) {
  return xs.map((x, i) => item(kind, x, typeof y === "function" ? y(i) : y, {
    ...opts, c: colours[i % colours.length][0], c2: colours[i % colours.length][1],
    alt: colours[(i + 2) % colours.length][0],
    alt2: colours[(i + 2) % colours.length][1],
  }));
}

const LANTERNS = [["#ffcf5c", "#ff9e4f"], ["#ff6b6b", "#ffb3a7"], ["#2ec4b6", "#a7f0e8"],
  ["#c77dff", "#e5c4ff"], ["#ff8fab", "#ffd6e0"]];
const BOOKS = [["#b8324a", "#7a1f33"], ["#1d7874", "#0f4c4a"], ["#e07b2a", "#9c4f12"],
  ["#3a5a9c", "#243a68"], ["#6a994e", "#43612f"], ["#8e5ea2", "#5d3a6e"]];
const FLOWERS = [["#ff6b9d", "#ffd166"], ["#c77dff", "#ffe9a8"], ["#ff8c42", "#fff3d6"],
  ["#4cc9f0", "#ffffff"], ["#ef476f", "#ffd166"]];

function marketScene() {
  uid = 0;
  const items = [
    item("moon", 492, 58, { s: 1.05, c: "#ffeeb8", sky: "#2a1d5c" }),
    item("star", 70, 52, { c: "#ffe9a8", alt: "#7ee8fa", radius: 20 }),
    item("star", 180, 34, { s: 0.8, c: "#ffd6e0", alt: "#ffe9a8", radius: 18 }),
    item("cloud", 300, 56, { s: 0.9, c: "rgba(120,100,190,0.85)", alt: "rgba(70,55,140,0.9)" }),
    ...row("lantern", [52, 128, 204, 280, 356, 432, 508], (i) => 108 + (i % 2) * 16, LANTERNS,
      { s: 0.95, radius: 30 }),
    item("stall", 96, 268, { s: 1.25, c: "#ff6b6b", c2: "#fff3d6", alt: "#2ec4b6",
      label: "SATE", altLabel: "SOTO", radius: 62 }),
    item("stall", 280, 258, { s: 1.35, c: "#2ec4b6", c2: "#fff3d6", alt: "#ff8c42",
      label: "KOPI", altLabel: "TEH", radius: 66 }),
    item("stall", 464, 268, { s: 1.25, c: "#c77dff", c2: "#fff3d6", alt: "#ff6b6b",
      label: "BUAH", altLabel: "ROTI", radius: 62 }),
    item("fruit", 96, 222, { s: 1.05, c: "#ff9e4f", c2: "#e63946", alt: "#7bc950" }),
    item("fruit", 280, 208, { s: 1.05, c: "#e63946", c2: "#ffb703", alt: "#c77dff" }),
    item("fruit", 464, 222, { s: 1.05, c: "#7bc950", c2: "#ff9e4f", alt: "#e63946" }),
    item("cat", 186, 356, { s: 1.15, c: "#f4a259", c2: "#fff3d6", alt: "#8d99ae" }),
    item("sign", 372, 352, { s: 1.05, c: "#ffc857", c2: "#fff3d6", alt: "#2ec4b6",
      label: "OPEN", altLabel: "SHUT", radius: 42 }),
    item("lamp", 36, 344, { s: 1.2, c: "#2ec4b6", c2: "#1d7874", alt: "#ff6b6b" }),
    item("lamp", 528, 344, { s: 1.2, c: "#ff6b6b", c2: "#b8324a", alt: "#2ec4b6" }),
    item("umbrella", 186, 292, { s: 0.95, c: "#ef476f", c2: "#ffd166", alt: "#118ab2" }),
    item("balloon", 70, 168, { s: 0.9, c: "#4cc9f0", c2: "#4361ee", alt: "#ff6b6b" }),
    item("balloon", 496, 162, { s: 0.9, c: "#ffd166", c2: "#ff8c42", alt: "#2ec4b6" }),
    item("bird", 392, 66, { s: 0.95, c: "#7ee8fa", c2: "#4361ee", alt: "#ff8fab" }),
    item("clock", 280, 140, { s: 0.9, c: "#8a5a33", c2: "#33200a", hour: 7, minute: 20, altHour: 9 }),
  ];
  return {
    id: "market", name: "Night Market", icon: "🏮",
    blurb: "Lanterns, sate smoke and one cat who knows everything.",
    items,
    backdrop(ctx, w, h) {
      skyGradient(ctx, w, h, [[0, "#241a4d"], [0.55, "#4a2b7a"], [1, "#7a3b5e"]]);
      scatterStars(ctx, 42, 70, w, 170);
      hill(ctx, w, 300, 26, "#33235e", 7);
      ctx.fillStyle = "#2a1a3e"; ctx.fillRect(0, 330, w, h - 330);
      ctx.strokeStyle = "rgba(255,200,120,0.25)"; ctx.lineWidth = 2;
      for (let x = 20; x < w; x += 64) { line(ctx, x, 336, x - 26, h, "rgba(255,200,120,0.16)", 3); }
      line(ctx, 0, 330, w, 330, "rgba(255,200,120,0.4)", 3);
      ctx.beginPath(); ctx.moveTo(0, 84);
      ctx.quadraticCurveTo(w / 2, 132, w, 84);
      ctx.strokeStyle = "rgba(20,12,40,0.8)"; ctx.lineWidth = 3; ctx.stroke();
    },
  };
}

function harbourScene() {
  uid = 0;
  const items = [
    item("sun", 84, 76, { s: 1.1, c: "#ffd166", c2: "#ff9e4f", alt: "#ff8fab" }),
    item("cloud", 240, 58, { c: "rgba(255,244,224,0.95)", alt: "rgba(180,190,220,0.95)" }),
    item("cloud", 448, 92, { s: 0.8, c: "rgba(255,238,214,0.9)", alt: "rgba(160,175,215,0.9)" }),
    item("bird", 330, 70, { c: "#ffffff", c2: "#8ecae6", alt: "#ffb3a7" }),
    item("bird", 392, 108, { s: 0.8, flip: true, c: "#ffe9a8", c2: "#f4a259", alt: "#a7f0e8" }),
    item("boat", 128, 252, { s: 1.3, c: "#b8324a", c2: "#fff3d6", alt: "#1d7874",
      label: "NARA", altLabel: "RANA", radius: 58 }),
    item("boat", 360, 232, { s: 1.05, flip: true, c: "#1d7874", c2: "#ffd166", alt: "#e07b2a",
      label: "7", altLabel: "9", radius: 50 }),
    item("boat", 492, 282, { s: 0.85, c: "#3a5a9c", c2: "#ffffff", alt: "#b8324a", radius: 44 }),
    ...row("wave", [70, 190, 310, 430], 330,
      [["#a7e8f5", "#a7e8f5"], ["#7fd4ea", "#7fd4ea"], ["#d8f6ff", "#d8f6ff"]],
      { s: 1.1, radius: 34, weight: 0.7 }),
    ...row("wave", [130, 250, 370, 490], 374,
      [["#5fc3de", "#5fc3de"], ["#a7e8f5", "#a7e8f5"], ["#3aa7c9", "#3aa7c9"]],
      { s: 0.95, radius: 32, weight: 0.7 }),
    item("fish", 210, 300, { c: "#ff9e4f", c2: "#e63946", alt: "#2ec4b6" }),
    item("fish", 452, 352, { s: 0.9, flip: true, c: "#c77dff", c2: "#7b2cbf", alt: "#ffd166" }),
    item("shell", 64, 392, { c: "#ffb3c6", c2: "#ff8fab", alt: "#a7f0e8" }),
    item("crab", 286, 396, { s: 1.05, c: "#e63946", c2: "#ff8c42", alt: "#118ab2" }),
    item("sign", 516, 196, { s: 0.95, c: "#ffd166", c2: "#fff3d6", alt: "#2ec4b6",
      label: "PIER 3", altLabel: "PIER 8", radius: 42 }),
    item("lamp", 516, 300, { s: 1.15, c: "#e07b2a", c2: "#9c4f12", alt: "#1d7874" }),
    item("kite", 196, 128, { s: 0.95, c: "#ef476f", c2: "#ffd166", alt: "#118ab2", radius: 40 }),
  ];
  return {
    id: "harbour", name: "Harbour Dawn", icon: "⛵",
    blurb: "Boats waking up, gulls arguing, tide coming in.",
    items,
    backdrop(ctx, w, h) {
      skyGradient(ctx, w, h, [[0, "#8ecae6"], [0.45, "#fde8c8"], [0.62, "#ffd9a0"], [1, "#ffb98a"]]);
      hill(ctx, w, 238, 30, "rgba(90,110,150,0.55)", 11);
      const sea = ctx.createLinearGradient(0, 252, 0, h);
      sea.addColorStop(0, "#2a9d8f"); sea.addColorStop(1, "#16697a");
      ctx.fillStyle = sea; ctx.fillRect(0, 252, w, h - 252);
      ctx.fillStyle = "rgba(255,220,150,0.35)";
      for (let i = 0; i < 9; i++) ctx.fillRect(52 + (i % 3) * 14, 262 + i * 17, 46 - i * 3, 4);
      ctx.fillStyle = "#f2d8a7"; ctx.fillRect(0, 404, w, 16);
    },
  };
}

function gardenScene() {
  uid = 0;
  const items = [
    item("sun", 496, 64, { s: 0.95, c: "#ffd166", c2: "#ff9e4f", alt: "#ff8fab" }),
    item("cloud", 120, 56, { s: 0.9, c: "rgba(255,255,255,0.95)", alt: "rgba(200,215,240,0.95)" }),
    item("tree", 84, 196, { s: 1.5, c: "#2f7d3a", c2: "#43a047", alt: "#e07b2a", radius: 62 }),
    item("tree", 476, 186, { s: 1.35, c: "#43a047", c2: "#2f7d3a", alt: "#c77dff", radius: 58 }),
    item("tree", 280, 150, { s: 1.05, c: "#5aa469", c2: "#2f7d3a", alt: "#ef476f", radius: 48 }),
    item("teapot", 222, 312, { s: 1.35, c: "#b8324a", c2: "#7a1f33", alt: "#1d7874", radius: 48 }),
    item("cup", 316, 322, { s: 1.25, c: "#fff8ea", c2: "#e07b2a", alt: "#a7f0e8" }),
    item("cup", 150, 338, { s: 1.05, c: "#a7f0e8", c2: "#1d7874", alt: "#ffd6e0" }),
    item("cat", 420, 344, { s: 1.2, flip: true, c: "#5a4a6e", c2: "#e5dcf5", alt: "#f4a259" }),
    item("bench", 280, 368, { s: 1.25, c: "#8a5a33", c2: "#6b4226", alt: "#1d7874", radius: 52 }),
    ...row("flower", [44, 104, 164, 396, 456, 516], 392, FLOWERS, { s: 1.0, radius: 26 }),
    ...row("flower", [74, 224, 336, 486], 356, FLOWERS, { s: 0.8, radius: 22, weight: 0.8 }),
    item("mushroom", 186, 262, { s: 1.1, c: "#e63946", c2: "#fff3d6", alt: "#118ab2" }),
    item("mushroom", 382, 272, { s: 0.9, c: "#7b2cbf", c2: "#e5c4ff", alt: "#e63946" }),
    item("bird", 356, 84, { c: "#4cc9f0", c2: "#4361ee", alt: "#ff6b9d" }),
    item("balloon", 196, 104, { s: 0.85, c: "#ef476f", c2: "#b8324a", alt: "#ffd166" }),
    item("sign", 280, 238, { s: 0.95, c: "#a7c957", c2: "#f2e8cf", alt: "#ffc857",
      label: "TEA", altLabel: "PEA", radius: 42 }),
  ];
  return {
    id: "garden", name: "Tea Garden", icon: "🍵",
    blurb: "Steam, blossom and a cat asleep on the good bench.",
    items,
    backdrop(ctx, w, h) {
      skyGradient(ctx, w, h, [[0, "#bfe8f5"], [0.5, "#e8f7d8"], [1, "#fdf3d0"]]);
      hill(ctx, w, 270, 34, "#8fce7a", 5);
      hill(ctx, w, 330, 22, "#5aa469", 9);
      ctx.fillStyle = "#3f7d4a"; ctx.fillRect(0, 384, w, h - 384);
      ellipse(ctx, 280, 352, 190, 34, "#e8dcc0");
      ellipse(ctx, 280, 352, 168, 27, "#f2e8cf");
    },
  };
}

function trainScene() {
  uid = 0;
  const items = [
    item("moon", 66, 60, { c: "#ffeeb8", sky: "#1d2a52" }),
    item("star", 190, 44, { c: "#ffe9a8", alt: "#7ee8fa", radius: 20 }),
    item("star", 470, 40, { s: 0.85, c: "#ffd6e0", alt: "#ffe9a8", radius: 18 }),
    item("cloud", 330, 66, { s: 0.9, c: "rgba(90,105,170,0.9)", alt: "rgba(55,65,120,0.95)" }),
    item("house", 92, 238, { s: 1.15, c: "#f2e8cf", c2: "#b8324a", alt: "#a7f0e8", radius: 52 }),
    item("house", 468, 228, { s: 1.3, c: "#ffe3a1", c2: "#1d7874", alt: "#ffd6e0", radius: 56 }),
    item("tree", 196, 246, { s: 1.25, c: "#1d5c46", c2: "#2f7d5a", alt: "#e07b2a", radius: 52 }),
    item("tree", 372, 252, { s: 1.1, c: "#2f7d5a", c2: "#1d5c46", alt: "#c77dff", radius: 48 }),
    item("train", 280, 330, { s: 1.7, c: "#b8324a", c2: "#7a1f33", alt: "#1d7874",
      label: "EXPRESS 4", altLabel: "EXPRESS 9", radius: 88 }),
    item("lamp", 44, 330, { s: 1.25, c: "#ffc857", c2: "#e07b2a", alt: "#2ec4b6" }),
    item("lamp", 520, 330, { s: 1.25, c: "#2ec4b6", c2: "#1d7874", alt: "#ff6b6b" }),
    item("sign", 280, 208, { s: 1.1, c: "#fff3d6", c2: "#ffe3a1", alt: "#a7f0e8",
      label: "MT. AYA", altLabel: "MT. AYU", radius: 46 }),
    item("clock", 160, 140, { s: 1.0, c: "#3a5a9c", c2: "#1d2a52", hour: 6, minute: 45, altHour: 8 }),
    item("bird", 440, 130, { flip: true, c: "#e5dcf5", c2: "#8e5ea2", alt: "#ffd166" }),
    item("cat", 448, 384, { s: 1.05, c: "#2b2b3a", c2: "#e5dcf5", alt: "#f4a259" }),
    ...row("flower", [60, 130, 430, 500], 400, FLOWERS, { s: 0.85, radius: 24, weight: 0.8 }),
  ];
  return {
    id: "train", name: "Mountain Train", icon: "🚂",
    blurb: "The last express climbs through pine and lamplight.",
    items,
    backdrop(ctx, w, h) {
      skyGradient(ctx, w, h, [[0, "#1d2a52"], [0.55, "#3a4a8c"], [1, "#7a5a9c"]]);
      scatterStars(ctx, 99, 80, w, 190);
      tri(ctx, -30, 300, 150, 120, 330, 300, "#2c3a6e");
      tri(ctx, 230, 300, 420, 96, 600, 300, "#35477f");
      tri(ctx, 118, 158, 150, 120, 184, 158, "#eef4ff");
      tri(ctx, 384, 138, 420, 96, 458, 138, "#eef4ff");
      ctx.fillStyle = "#22304f"; ctx.fillRect(0, 300, w, h - 300);
      ctx.fillStyle = "#4a3a2c"; ctx.fillRect(0, 386, w, 10);
      for (let x = 8; x < w; x += 36) box(ctx, x, 391, 20, 7, "#6b5138", 2);
      line(ctx, 0, 384, w, 384, "#cfd6e4", 3);
      line(ctx, 0, 398, w, 398, "#cfd6e4", 3);
    },
  };
}

function libraryScene() {
  uid = 0;
  const shelf = (y, seedShift) => row("book",
    [56, 92, 128, 164, 200, 236, 324, 360, 396, 432, 468, 504], y,
    BOOKS.slice(seedShift).concat(BOOKS.slice(0, seedShift)),
    { s: 1.05, radius: 26, weight: 0.9 });
  const items = [
    item("window", 280, 96, { s: 1.5, c: "#2a3a6e", c2: "#6b4226", alt: "#7a2b4d", radius: 52 }),
    item("moon", 280, 82, { s: 0.62, c: "#ffeeb8", sky: "#2a3a6e", radius: 24 }),
    ...shelf(96, 0),
    ...shelf(196, 2),
    item("lamp", 96, 322, { s: 1.5, c: "#1d7874", c2: "#0f4c4a", alt: "#b8324a", radius: 44 }),
    item("lamp", 464, 322, { s: 1.5, c: "#b8324a", c2: "#7a1f33", alt: "#1d7874", radius: 44 }),
    item("cat", 280, 356, { s: 1.5, c: "#f4a259", c2: "#fff3d6", alt: "#5a4a6e", radius: 48 }),
    item("cup", 188, 368, { s: 1.2, c: "#fff8ea", c2: "#b8324a", alt: "#a7f0e8" }),
    item("clock", 280, 210, { s: 1.05, c: "#6b4226", c2: "#33200a", hour: 11, minute: 5, altHour: 12 }),
    item("sign", 280, 292, { s: 1.0, c: "#ffc857", c2: "#fff3d6", alt: "#2ec4b6",
      label: "QUIET", altLabel: "QUILT", radius: 44 }),
    item("book", 368, 368, { s: 1.3, c: "#3a5a9c", c2: "#243a68", alt: "#e07b2a",
      label: "7", altLabel: "1", radius: 34 }),
    item("flower", 168, 300, { s: 1.1, c: "#ff6b9d", c2: "#ffd166", alt: "#4cc9f0" }),
    item("bird", 396, 292, { s: 0.9, flip: true, c: "#c77dff", c2: "#7b2cbf", alt: "#2ec4b6" }),
  ];
  // Give a few shelf books numbers so label differences can hide there.
  items[3].label = "A"; items[3].altLabel = "B";
  items[8].label = "3"; items[8].altLabel = "8";
  items[17].label = "K"; items[17].altLabel = "R";
  return {
    id: "library", name: "Library Nook", icon: "📚",
    blurb: "Two lamps, one cat, and books that rearrange themselves.",
    items,
    backdrop(ctx, w, h) {
      skyGradient(ctx, w, h, [[0, "#3a2a4d"], [1, "#241a33"]]);
      ctx.fillStyle = "#4a3220";
      ctx.fillRect(24, 124, 512, 10); ctx.fillRect(24, 224, 512, 10);
      ctx.fillRect(24, 40, 10, 194); ctx.fillRect(526, 40, 10, 194);
      ctx.fillStyle = "#33241a"; ctx.fillRect(0, 384, w, h - 384);
      ellipse(ctx, 280, 392, 210, 26, "#7a2b4d");
      ellipse(ctx, 280, 392, 178, 20, "#93355e");
      box(ctx, 280, 384, 300, 12, "#5a3a1e", 4);
    },
  };
}

function festivalScene() {
  uid = 0;
  const items = [
    item("moon", 70, 56, { s: 0.9, c: "#ffeeb8", sky: "#2a1d5c" }),
    item("star", 470, 46, { c: "#ffe9a8", alt: "#7ee8fa", radius: 20 }),
    ...row("lantern", [90, 170, 250, 330, 410, 490], (i) => 92 + (i % 2) * 14, LANTERNS,
      { s: 0.9, radius: 28 }),
    item("house", 92, 286, { s: 1.45, c: "#f2e8cf", c2: "#b8324a", alt: "#a7f0e8", radius: 64 }),
    item("house", 280, 300, { s: 1.6, c: "#ffe3a1", c2: "#1d7874", alt: "#ffd6e0", radius: 70 }),
    item("house", 468, 286, { s: 1.45, c: "#ffd6e0", c2: "#7b2cbf", alt: "#f2e8cf", radius: 64 }),
    item("window", 92, 300, { s: 0.85, c: "#9fd4e8", c2: "#6b4226", alt: "#7a2b4d", radius: 32 }),
    item("window", 468, 300, { s: 0.85, c: "#9fd4e8", c2: "#6b4226", alt: "#1d7874", radius: 32 }),
    item("kite", 196, 150, { s: 1.0, c: "#2ec4b6", c2: "#ffd166", alt: "#ef476f", radius: 42 }),
    item("kite", 392, 138, { s: 0.9, c: "#ff8c42", c2: "#4361ee", alt: "#2ec4b6", radius: 40 }),
    item("balloon", 280, 150, { s: 1.0, c: "#ef476f", c2: "#b8324a", alt: "#4cc9f0" }),
    item("cat", 186, 384, { s: 1.15, c: "#2b2b3a", c2: "#e5dcf5", alt: "#f4a259" }),
    item("sign", 374, 380, { s: 1.05, c: "#ffc857", c2: "#fff3d6", alt: "#2ec4b6",
      label: "FEST", altLabel: "REST", radius: 44 }),
    item("umbrella", 84, 382, { s: 0.95, c: "#118ab2", c2: "#ffd166", alt: "#ef476f" }),
    item("fruit", 484, 388, { s: 1.1, c: "#e63946", c2: "#ffb703", alt: "#7bc950" }),
    item("bird", 330, 60, { s: 0.9, c: "#ffd6e0", c2: "#ef476f", alt: "#7ee8fa" }),
  ];
  return {
    id: "festival", name: "Festival Rooftops", icon: "🎏",
    blurb: "Kites over the tiles and every window lit for the parade.",
    items,
    backdrop(ctx, w, h) {
      skyGradient(ctx, w, h, [[0, "#2a1d5c"], [0.6, "#5e2b6e"], [1, "#93355e"]]);
      scatterStars(ctx, 123, 60, w, 150);
      hill(ctx, w, 330, 20, "#33235e", 3);
      ctx.fillStyle = "#241640"; ctx.fillRect(0, 392, w, h - 392);
      ctx.beginPath(); ctx.moveTo(0, 66);
      ctx.quadraticCurveTo(w / 2, 116, w, 66);
      ctx.strokeStyle = "rgba(15,8,35,0.85)"; ctx.lineWidth = 3; ctx.stroke();
      for (let i = 0; i < 14; i++) {
        const x = 24 + i * 40, y = 74 + Math.sin(i / 13 * Math.PI) * 26;
        tri(ctx, x - 11, y, x + 11, y, x, y + 20,
          ["#ff6b6b", "#ffc857", "#2ec4b6", "#c77dff"][i % 4]);
      }
    },
  };
}

export const SCENES = [
  marketScene(), harbourScene(), gardenScene(),
  trainScene(), libraryScene(), festivalScene(),
];
export const PANEL_W = 560;
export const PANEL_H = 420;
