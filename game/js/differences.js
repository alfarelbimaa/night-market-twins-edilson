// differences.js — choosing fair differences and applying them to the
// right-hand twin. A good set spreads across the picture, mixes kinds of
// change, and never hides two secrets on top of each other.

import { mulberry32 } from "./paint.js";

export const DIFFICULTIES = {
  gentle: { label: "Gentle", count: 5, seconds: 240, hints: 3 },
  classic: { label: "Classic", count: 8, seconds: 300, hints: 3 },
  expert: { label: "Expert", count: 12, seconds: 360, hints: 2 },
};

const MUTATION_NAMES = {
  hide: "vanished", recolour: "changed colour", resize: "grew or shrank",
  flip: "turned around", shift: "moved", relabel: "says something else",
  glow: "lit up, or went dark", retime: "tells a different time",
};

export function mutationName(type) {
  return MUTATION_NAMES[type] || "changed";
}

function mutationsFor(item) {
  const types = ["hide"];
  if (item.alt) types.push("recolour");
  types.push("resize");
  if (["bird", "cat", "boat", "fish", "teapot", "umbrella", "kite"].includes(item.kind)) {
    types.push("flip");
  }
  if (item.label && item.altLabel) types.push("relabel");
  if (["lantern", "lamp", "window", "house", "train", "cup", "moon", "sun"].includes(item.kind)) {
    types.push("glow");
  }
  if (item.kind === "clock" && item.altHour) types.push("retime");
  if (!["stall", "house", "train", "bench"].includes(item.kind)) types.push("shift");
  return types;
}

// Pick `count` items: shuffle with the hunt seed, then greedily accept
// items that keep a healthy distance from those already chosen, relaxing
// the distance only if the scene is too crowded to fill the set.
export function chooseDifferences(scene, count, seed) {
  const rng = mulberry32(seed);
  const pool = scene.items
    .map((item) => ({ item, key: rng() * (2 - Math.min(item.weight, 1.4)) }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.item);

  for (const minDist of [118, 92, 68, 44, 0]) {
    const chosen = [];
    for (const item of pool) {
      if (chosen.length >= count) break;
      const clear = chosen.every((other) =>
        Math.hypot(other.x - item.x, other.y - item.y) >= minDist);
      if (clear) chosen.push(item);
    }
    if (chosen.length >= count) return assignMutations(chosen, rng);
  }
  return assignMutations(pool.slice(0, count), rng);
}

function assignMutations(items, rng) {
  const usedTypes = new Map();
  return items.map((item) => {
    const options = mutationsFor(item)
      .sort((a, b) => (usedTypes.get(a) || 0) - (usedTypes.get(b) || 0) || rng() - 0.5);
    // Hiding is the easiest spot; keep it to at most a quarter of the set.
    let type = options[0];
    if (type === "hide" && (usedTypes.get("hide") || 0) >= Math.max(1, items.length / 4)
        && options.length > 1) {
      type = options[1];
    }
    usedTypes.set(type, (usedTypes.get(type) || 0) + 1);
    return { itemId: item.id, type, found: false, foundAt: 0 };
  });
}

// The right panel's version of an item, with its difference applied.
export function mutatedItem(item, difference) {
  if (!difference) return item;
  const copy = { ...item };
  switch (difference.type) {
    case "hide": copy.hidden = true; break;
    case "recolour":
      copy.c = item.alt || item.c;
      if (item.alt2) copy.c2 = item.alt2;
      break;
    case "resize": copy.s = item.s * (item.s > 1.15 ? 0.68 : 1.42); break;
    case "flip": copy.flip = !item.flip; break;
    case "shift": copy.y = item.y + (item.y > 300 ? -26 : 26); copy.x = item.x + 14; break;
    case "relabel": copy.label = item.altLabel; break;
    case "glow": copy.glow = !item.glow; break;
    case "retime": copy.hour = item.altHour; break;
  }
  return copy;
}

// Where the marker ring belongs: the item's home on both panels. For a
// shifted item the ring sits between its two homes so either click lands.
export function differenceCentre(item, difference) {
  if (difference.type === "shift") {
    return { x: item.x + 7, y: item.y + (item.y > 300 ? -13 : 13) };
  }
  return { x: item.x, y: item.y };
}

export function hitRadius(item) {
  return Math.max(30, item.radius * Math.max(item.s, 0.8));
}
