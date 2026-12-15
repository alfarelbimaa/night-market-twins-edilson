// paint.js — every little thing that can appear in a scene, drawn with
// plain canvas paths. Each painter draws one item centred on (x, y) at
// scale s, in colour c with accent c2. Items are the unit the difference
// engine mutates, so painters must honour flip, glow and label.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function box(ctx, x, y, w, h, fill, r = 3) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.stroke();
}
function glowHalo(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, "rgba(255,210,110,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function text(ctx, str, x, y, size, fill, weight = 900) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

const painters = {
  lantern(ctx, it) {
    const { x, y, s, c, c2 } = it;
    if (it.glow) glowHalo(ctx, x, y, 34 * s, "rgba(255,205,100,0.55)");
    line(ctx, x, y - 26 * s, x, y - 13 * s, "#3a2a18", 2 * s);
    ellipse(ctx, x, y, 15 * s, 17 * s, c);
    ellipse(ctx, x, y, 8 * s, 16 * s, c2);
    box(ctx, x, y - 17 * s, 12 * s, 5 * s, "#7a4a16", 2);
    box(ctx, x, y + 17 * s, 12 * s, 5 * s, "#7a4a16", 2);
    line(ctx, x, y + 20 * s, x, y + 27 * s, "#d94f4f", 2.5 * s);
    if (it.label) text(ctx, it.label, x, y, 13 * s, "rgba(60,20,10,0.85)");
  },
  moon(ctx, it) {
    const { x, y, s, c } = it;
    if (it.glow) glowHalo(ctx, x, y, 52 * s, "rgba(255,240,190,0.5)");
    circle(ctx, x, y, 24 * s, c);
    circle(ctx, x + 11 * s, y - 7 * s, 20 * s, it.sky || "#241a4d");
    circle(ctx, x - 9 * s, y + 8 * s, 4 * s, "rgba(190,160,90,0.7)");
    circle(ctx, x - 14 * s, y - 4 * s, 3 * s, "rgba(190,160,90,0.6)");
  },
  sun(ctx, it) {
    const { x, y, s, c, c2 } = it;
    if (it.glow) glowHalo(ctx, x, y, 58 * s, "rgba(255,190,90,0.55)");
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, x + Math.cos(a) * 27 * s, y + Math.sin(a) * 27 * s,
        x + Math.cos(a) * 38 * s, y + Math.sin(a) * 38 * s, c2, 4 * s);
    }
    circle(ctx, x, y, 24 * s, c);
    circle(ctx, x - 7 * s, y - 3 * s, 3 * s, "#8a4b12");
    circle(ctx, x + 7 * s, y - 3 * s, 3 * s, "#8a4b12");
    ctx.beginPath(); ctx.arc(x, y + 3 * s, 9 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = "#8a4b12"; ctx.lineWidth = 3 * s; ctx.stroke();
  },
  star(ctx, it) {
    const { x, y, s, c } = it;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0 ? 11 : 4.6) * s;
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  },
  cloud(ctx, it) {
    const { x, y, s, c } = it;
    ellipse(ctx, x, y, 30 * s, 13 * s, c);
    circle(ctx, x - 16 * s, y - 6 * s, 14 * s, c);
    circle(ctx, x + 4 * s, y - 11 * s, 17 * s, c);
    circle(ctx, x + 20 * s, y - 5 * s, 12 * s, c);
  },
  bird(ctx, it) {
    const { x, y, s, c, c2 } = it;
    const f = it.flip ? -1 : 1;
    ellipse(ctx, x, y, 16 * s, 10 * s, c);
    circle(ctx, x + f * 15 * s, y - 7 * s, 8 * s, c);
    tri(ctx, x + f * 21 * s, y - 8 * s, x + f * 30 * s, y - 5 * s, x + f * 21 * s, y - 3 * s, "#f4a259");
    circle(ctx, x + f * 17 * s, y - 9 * s, 2 * s, "#1c1430");
    ellipse(ctx, x - f * 2 * s, y - 1 * s, 10 * s, 6 * s, c2);
    tri(ctx, x - f * 14 * s, y, x - f * 26 * s, y - 7 * s, x - f * 24 * s, y + 5 * s, c2);
  },
  cat(ctx, it) {
    const { x, y, s, c, c2 } = it;
    const f = it.flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x - f * 14 * s, y + 10 * s);
    ctx.quadraticCurveTo(x - f * 30 * s, y + 4 * s, x - f * 27 * s, y - 14 * s);
    ctx.strokeStyle = c; ctx.lineWidth = 6 * s; ctx.lineCap = "round"; ctx.stroke();
    ellipse(ctx, x, y + 4 * s, 17 * s, 13 * s, c);
    circle(ctx, x + f * 13 * s, y - 8 * s, 11 * s, c);
    tri(ctx, x + f * 5 * s, y - 15 * s, x + f * 7 * s, y - 26 * s, x + f * 12 * s, y - 17 * s, c);
    tri(ctx, x + f * 15 * s, y - 17 * s, x + f * 20 * s, y - 26 * s, x + f * 21 * s, y - 14 * s, c);
    circle(ctx, x + f * 10 * s, y - 9 * s, 1.9 * s, "#1c1430");
    circle(ctx, x + f * 17 * s, y - 9 * s, 1.9 * s, "#1c1430");
    ellipse(ctx, x, y + 6 * s, 9 * s, 8 * s, c2);
  },
  stall(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y + 16 * s, 74 * s, 40 * s, "#6b4226", 3);
    box(ctx, x, y + 2 * s, 80 * s, 10 * s, "#8a5a33", 3);
    for (let i = 0; i < 5; i++) {
      const px = x - 40 * s + i * 16 * s;
      tri(ctx, px, y - 34 * s, px + 16 * s, y - 34 * s, px + 8 * s, y - 12 * s, i % 2 ? c : c2);
    }
    box(ctx, x, y - 37 * s, 84 * s, 7 * s, "#4a2c14", 3);
    if (it.label) {
      box(ctx, x, y + 18 * s, 46 * s, 17 * s, "#fff3d6", 3);
      text(ctx, it.label, x, y + 18 * s, 12 * s, "#7a3b12");
    }
  },
  sign(ctx, it) {
    const { x, y, s, c, c2 } = it;
    line(ctx, x, y + 8 * s, x, y + 34 * s, "#4a2c14", 5 * s);
    box(ctx, x, y - 6 * s, 58 * s, 30 * s, c, 6);
    box(ctx, x, y - 6 * s, 50 * s, 22 * s, c2, 4);
    text(ctx, it.label || "?", x, y - 6 * s, 15 * s, "#33200a");
  },
  fruit(ctx, it) {
    const { x, y, s, c, c2 } = it;
    circle(ctx, x - 9 * s, y + 6 * s, 10 * s, c);
    circle(ctx, x + 9 * s, y + 6 * s, 10 * s, c2);
    circle(ctx, x, y - 6 * s, 11 * s, c);
    ellipse(ctx, x + 5 * s, y - 18 * s, 7 * s, 3.6 * s, "#3f9e4d");
    line(ctx, x, y - 15 * s, x + 2 * s, y - 20 * s, "#5a3a16", 2.4 * s);
    circle(ctx, x - 4 * s, y - 10 * s, 3 * s, "rgba(255,255,255,0.55)");
  },
  umbrella(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ctx.beginPath(); ctx.arc(x, y, 34 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    for (let i = -2; i <= 2; i++) {
      if (i % 2 === 0) continue;
      ctx.beginPath();
      ctx.moveTo(x, y - 33 * s);
      ctx.quadraticCurveTo(x + i * 15 * s, y - 20 * s, x + i * 16.5 * s, y);
      ctx.lineTo(x + (i - Math.sign(i)) * 16.5 * s, y);
      ctx.quadraticCurveTo(x + (i - Math.sign(i)) * 8 * s, y - 22 * s, x, y - 33 * s);
      ctx.fillStyle = c2; ctx.fill();
    }
    line(ctx, x, y, x, y + 30 * s, "#4a2c14", 3.4 * s);
    ctx.beginPath(); ctx.arc(x + 5 * s, y + 30 * s, 5 * s, 0, Math.PI);
    ctx.strokeStyle = "#4a2c14"; ctx.lineWidth = 3 * s; ctx.stroke();
  },
  boat(ctx, it) {
    const { x, y, s, c, c2 } = it;
    const f = it.flip ? -1 : 1;
    tri(ctx, x, y - 40 * s, x, y - 4 * s, x + f * 26 * s, y - 4 * s, c2);
    tri(ctx, x - f * 3 * s, y - 34 * s, x - f * 3 * s, y - 4 * s, x - f * 20 * s, y - 4 * s, "#fff3d6");
    line(ctx, x, y - 44 * s, x, y + 2 * s, "#4a2c14", 3.4 * s);
    tri(ctx, x, y - 44 * s, x + f * 14 * s, y - 39 * s, x, y - 34 * s, "#ff6b6b");
    ctx.beginPath();
    ctx.moveTo(x - 34 * s, y); ctx.lineTo(x + 34 * s, y);
    ctx.lineTo(x + 24 * s, y + 15 * s); ctx.lineTo(x - 24 * s, y + 15 * s);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    box(ctx, x, y + 4 * s, 60 * s, 5 * s, c2, 2);
    if (it.label) text(ctx, it.label, x, y + 10 * s, 10 * s, "#fff7e8");
  },
  fish(ctx, it) {
    const { x, y, s, c, c2 } = it;
    const f = it.flip ? -1 : 1;
    ellipse(ctx, x, y, 19 * s, 10 * s, c);
    tri(ctx, x - f * 16 * s, y, x - f * 29 * s, y - 10 * s, x - f * 29 * s, y + 10 * s, c2);
    circle(ctx, x + f * 11 * s, y - 2 * s, 2.6 * s, "#12303a");
    ctx.beginPath(); ctx.arc(x + f * 4 * s, y, 8 * s, -0.9, 0.9);
    ctx.strokeStyle = c2; ctx.lineWidth = 2.6 * s; ctx.stroke();
    circle(ctx, x + f * 24 * s, y - 12 * s, 3.4 * s, "rgba(255,255,255,0.75)");
    circle(ctx, x + f * 30 * s, y - 20 * s, 2.4 * s, "rgba(255,255,255,0.6)");
  },
  tree(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y + 24 * s, 10 * s, 34 * s, "#5a3a1e", 3);
    circle(ctx, x, y - 12 * s, 27 * s, c);
    circle(ctx, x - 21 * s, y + 2 * s, 19 * s, c);
    circle(ctx, x + 21 * s, y + 2 * s, 19 * s, c2);
    circle(ctx, x - 10 * s, y - 18 * s, 4 * s, "#ff8fa3");
    circle(ctx, x + 13 * s, y - 6 * s, 4 * s, "#ff8fa3");
    circle(ctx, x + 2 * s, y + 6 * s, 4 * s, "#ffd166");
  },
  flower(ctx, it) {
    const { x, y, s, c, c2 } = it;
    line(ctx, x, y + 4 * s, x, y + 24 * s, "#2f7d3a", 3.4 * s);
    ellipse(ctx, x - 8 * s, y + 15 * s, 8 * s, 3.6 * s, "#3f9e4d");
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 10 * s, y - 6 * s + Math.sin(a) * 10 * s, 7.5 * s, c);
    }
    circle(ctx, x, y - 6 * s, 6.5 * s, c2);
  },
  teapot(ctx, it) {
    const { x, y, s, c, c2 } = it;
    const f = it.flip ? -1 : 1;
    ellipse(ctx, x, y + 4 * s, 24 * s, 17 * s, c);
    tri(ctx, x + f * 20 * s, y, x + f * 36 * s, y - 12 * s, x + f * 24 * s, y + 9 * s, c);
    ctx.beginPath(); ctx.arc(x - f * 26 * s, y + 2 * s, 11 * s, Math.PI * 0.4, Math.PI * 1.6, f < 0);
    ctx.strokeStyle = c2; ctx.lineWidth = 5 * s; ctx.stroke();
    ellipse(ctx, x, y - 12 * s, 12 * s, 5 * s, c2);
    circle(ctx, x, y - 17 * s, 4.4 * s, c2);
    circle(ctx, x - 6 * s, y + 5 * s, 3.4 * s, "rgba(255,255,255,0.6)");
  },
  cup(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ctx.beginPath();
    ctx.moveTo(x - 16 * s, y - 10 * s); ctx.lineTo(x + 16 * s, y - 10 * s);
    ctx.lineTo(x + 12 * s, y + 13 * s); ctx.lineTo(x - 12 * s, y + 13 * s);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ellipse(ctx, x, y - 10 * s, 16 * s, 4.4 * s, c2);
    ctx.beginPath(); ctx.arc(x + 19 * s, y, 7 * s, -1.2, 1.2);
    ctx.strokeStyle = c; ctx.lineWidth = 4 * s; ctx.stroke();
    ellipse(ctx, x, y + 17 * s, 19 * s, 4 * s, c2);
    if (it.glow) {
      ctx.beginPath();
      ctx.moveTo(x - 6 * s, y - 18 * s);
      ctx.quadraticCurveTo(x - 11 * s, y - 26 * s, x - 6 * s, y - 34 * s);
      ctx.moveTo(x + 6 * s, y - 18 * s);
      ctx.quadraticCurveTo(x + 1 * s, y - 26 * s, x + 6 * s, y - 34 * s);
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2.6 * s; ctx.stroke();
    }
  },
  train(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y, 92 * s, 34 * s, c, 7);
    box(ctx, x, y - 21 * s, 96 * s, 10 * s, c2, 5);
    for (let i = 0; i < 4; i++) {
      box(ctx, x - 33 * s + i * 22 * s, y - 4 * s, 15 * s, 15 * s,
        it.glow ? "#ffe9a8" : "#bfe6f2", 3);
    }
    circle(ctx, x - 30 * s, y + 22 * s, 8 * s, "#2b2b3a");
    circle(ctx, x + 30 * s, y + 22 * s, 8 * s, "#2b2b3a");
    circle(ctx, x - 30 * s, y + 22 * s, 3.4 * s, "#cfd6e4");
    circle(ctx, x + 30 * s, y + 22 * s, 3.4 * s, "#cfd6e4");
    if (it.label) text(ctx, it.label, x, y + 11 * s, 11 * s, "#fff7e8");
  },
  house(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y + 14 * s, 58 * s, 44 * s, c, 3);
    tri(ctx, x - 36 * s, y - 8 * s, x + 36 * s, y - 8 * s, x, y - 38 * s, c2);
    box(ctx, x + 18 * s, y - 30 * s, 10 * s, 18 * s, "#8a5a44", 2);
    box(ctx, x - 8 * s, y + 22 * s, 15 * s, 28 * s, "#5a3a1e", 3);
    circle(ctx, x - 3 * s, y + 22 * s, 2 * s, "#ffd166");
    box(ctx, x + 16 * s, y + 8 * s, 16 * s, 16 * s, it.glow ? "#ffe9a8" : "#9fd4e8", 2);
    line(ctx, x + 16 * s, y, x + 16 * s, y + 16 * s, "#5a3a1e", 2 * s);
    line(ctx, x + 8 * s, y + 8 * s, x + 24 * s, y + 8 * s, "#5a3a1e", 2 * s);
  },
  book(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y, 24 * s, 40 * s, c, 3);
    box(ctx, x - 9 * s, y, 5 * s, 40 * s, c2, 2);
    box(ctx, x + 3 * s, y - 10 * s, 13 * s, 9 * s, "#fff3d6", 2);
    if (it.label) text(ctx, it.label, x + 3 * s, y - 10 * s, 10 * s, "#4a2c14");
    line(ctx, x - 2 * s, y + 4 * s, x + 8 * s, y + 4 * s, "rgba(255,255,255,0.65)", 2.4 * s);
    line(ctx, x - 2 * s, y + 10 * s, x + 8 * s, y + 10 * s, "rgba(255,255,255,0.45)", 2.4 * s);
  },
  lamp(ctx, it) {
    const { x, y, s, c, c2 } = it;
    if (it.glow) glowHalo(ctx, x, y - 8 * s, 46 * s, "rgba(255,214,120,0.6)");
    tri(ctx, x - 20 * s, y - 2 * s, x + 20 * s, y - 2 * s, x + 11 * s, y - 26 * s, c);
    box(ctx, x, y - 28 * s, 24 * s, 5 * s, c2, 2);
    line(ctx, x, y - 2 * s, x, y + 26 * s, "#3a2c1c", 4.4 * s);
    ellipse(ctx, x, y + 29 * s, 15 * s, 4.4 * s, "#3a2c1c");
    circle(ctx, x, y + 3 * s, 5 * s, it.glow ? "#ffe9a8" : "#8d8578");
  },
  clock(ctx, it) {
    const { x, y, s, c, c2 } = it;
    circle(ctx, x, y, 25 * s, c);
    circle(ctx, x, y, 20 * s, "#fff8ea");
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 16.5 * s, y + Math.sin(a) * 16.5 * s,
        (i % 3 === 0 ? 2.2 : 1.3) * s, "#7a6a4a");
    }
    const hour = (it.hour ?? 7) % 12, min = it.minute ?? 20;
    const ha = ((hour + min / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const ma = (min / 60) * Math.PI * 2 - Math.PI / 2;
    line(ctx, x, y, x + Math.cos(ha) * 11 * s, y + Math.sin(ha) * 11 * s, c2, 4 * s);
    line(ctx, x, y, x + Math.cos(ma) * 16 * s, y + Math.sin(ma) * 16 * s, c2, 3 * s);
    circle(ctx, x, y, 3 * s, c2);
  },
  kite(ctx, it) {
    const { x, y, s, c, c2 } = it;
    tri(ctx, x, y - 30 * s, x + 20 * s, y - 4 * s, x, y + 8 * s, c);
    tri(ctx, x, y - 30 * s, x - 20 * s, y - 4 * s, x, y + 8 * s, c2);
    tri(ctx, x - 20 * s, y - 4 * s, x + 20 * s, y - 4 * s, x, y + 26 * s, c2);
    ctx.beginPath();
    ctx.moveTo(x, y + 26 * s);
    ctx.quadraticCurveTo(x + 14 * s, y + 42 * s, x - 4 * s, y + 58 * s);
    ctx.strokeStyle = "rgba(40,30,60,0.75)"; ctx.lineWidth = 2 * s; ctx.stroke();
    tri(ctx, x + 4 * s, y + 38 * s, x + 14 * s, y + 42 * s, x + 3 * s, y + 46 * s, "#ff6b6b");
    tri(ctx, x - 6 * s, y + 50 * s, x + 4 * s, y + 54 * s, x - 7 * s, y + 58 * s, "#2ec4b6");
  },
  balloon(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ellipse(ctx, x, y - 12 * s, 20 * s, 25 * s, c);
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, y - 35 * s);
    ctx.quadraticCurveTo(x, y - 12 * s, x - 5 * s, y + 11 * s);
    ctx.lineTo(x + 5 * s, y + 11 * s);
    ctx.quadraticCurveTo(x + 8 * s, y - 12 * s, x + 7 * s, y - 35 * s);
    ctx.closePath(); ctx.fillStyle = c2; ctx.fill();
    tri(ctx, x - 5 * s, y + 12 * s, x + 5 * s, y + 12 * s, x, y + 19 * s, c2);
    ctx.beginPath();
    ctx.moveTo(x, y + 19 * s);
    ctx.quadraticCurveTo(x + 9 * s, y + 34 * s, x - 2 * s, y + 48 * s);
    ctx.strokeStyle = "rgba(40,30,60,0.7)"; ctx.lineWidth = 2 * s; ctx.stroke();
    ellipse(ctx, x - 8 * s, y - 22 * s, 5 * s, 9 * s, "rgba(255,255,255,0.5)");
  },
  mushroom(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y + 12 * s, 17 * s, 24 * s, "#f3e5cf", 6);
    ctx.beginPath(); ctx.arc(x, y + 2 * s, 27 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    circle(ctx, x - 13 * s, y - 12 * s, 5 * s, c2);
    circle(ctx, x + 7 * s, y - 19 * s, 6 * s, c2);
    circle(ctx, x + 16 * s, y - 6 * s, 4 * s, c2);
    circle(ctx, x - 3 * s, y + 12 * s, 2.2 * s, "#3a2c1c");
    circle(ctx, x + 5 * s, y + 12 * s, 2.2 * s, "#3a2c1c");
  },
  bench(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y - 12 * s, 66 * s, 8 * s, c, 3);
    box(ctx, x, y - 1 * s, 66 * s, 8 * s, c2, 3);
    box(ctx, x, y + 12 * s, 70 * s, 9 * s, c, 3);
    box(ctx, x - 27 * s, y + 26 * s, 7 * s, 22 * s, "#3a2c1c", 2);
    box(ctx, x + 27 * s, y + 26 * s, 7 * s, 22 * s, "#3a2c1c", 2);
    box(ctx, x - 27 * s, y - 2 * s, 6 * s, 30 * s, "#3a2c1c", 2);
    box(ctx, x + 27 * s, y - 2 * s, 6 * s, 30 * s, "#3a2c1c", 2);
  },
  window(ctx, it) {
    const { x, y, s, c, c2 } = it;
    box(ctx, x, y, 44 * s, 52 * s, c2, 4);
    box(ctx, x, y, 36 * s, 44 * s, it.glow ? "#ffe3a1" : c, 3);
    line(ctx, x, y - 22 * s, x, y + 22 * s, c2, 3.4 * s);
    line(ctx, x - 18 * s, y, x + 18 * s, y, c2, 3.4 * s);
    if (it.label) text(ctx, it.label, x, y + 33 * s, 11 * s, "#fff3d6");
  },
  wave(ctx, it) {
    const { x, y, s, c } = it;
    ctx.beginPath();
    ctx.moveTo(x - 34 * s, y);
    ctx.quadraticCurveTo(x - 17 * s, y - 13 * s, x, y);
    ctx.quadraticCurveTo(x + 17 * s, y + 13 * s, x + 34 * s, y);
    ctx.strokeStyle = c; ctx.lineWidth = 5 * s; ctx.lineCap = "round"; ctx.stroke();
  },
  shell(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ctx.beginPath(); ctx.arc(x, y + 6 * s, 19 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    for (let i = -2; i <= 2; i++) {
      line(ctx, x, y + 6 * s, x + i * 8 * s, y - 11 * s + Math.abs(i) * 3 * s, c2, 2.6 * s);
    }
    ellipse(ctx, x, y + 8 * s, 19 * s, 4.6 * s, c2);
  },
  crab(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ellipse(ctx, x, y, 19 * s, 13 * s, c);
    circle(ctx, x - 24 * s, y - 10 * s, 9 * s, c2);
    circle(ctx, x + 24 * s, y - 10 * s, 9 * s, c2);
    circle(ctx, x - 7 * s, y - 13 * s, 4.4 * s, "#fff8ea");
    circle(ctx, x + 7 * s, y - 13 * s, 4.4 * s, "#fff8ea");
    circle(ctx, x - 7 * s, y - 13 * s, 2.2 * s, "#2b1a12");
    circle(ctx, x + 7 * s, y - 13 * s, 2.2 * s, "#2b1a12");
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        line(ctx, x + side * 16 * s, y + (2 + i * 5) * s,
          x + side * 30 * s, y + (8 + i * 6) * s, c, 3.4 * s);
      }
    }
  },
};

export function drawItem(ctx, item) {
  const painter = painters[item.kind];
  if (!painter || item.hidden) return;
  ctx.save();
  if (item.flip && !["bird", "cat", "boat", "fish", "teapot"].includes(item.kind)) {
    ctx.translate(item.x, 0); ctx.scale(-1, 1); ctx.translate(-item.x, 0);
  }
  painter(ctx, item);
  ctx.restore();
}

export function skyGradient(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

export function scatterStars(ctx, seed, count, w, maxY, colour = "rgba(255,246,214,0.9)") {
  const rng = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * w, y = rng() * maxY, r = 0.9 + rng() * 1.9;
    circle(ctx, x, y, r, colour);
    if (rng() > 0.82) {
      line(ctx, x - 5, y, x + 5, y, "rgba(255,246,214,0.35)", 1);
      line(ctx, x, y - 5, x, y + 5, "rgba(255,246,214,0.35)", 1);
    }
  }
}

export function hill(ctx, w, baseY, amp, colour, seed) {
  const rng = mulberry32(seed);
  ctx.beginPath(); ctx.moveTo(0, baseY);
  for (let x = 0; x <= w; x += 40) {
    ctx.quadraticCurveTo(x + 20, baseY - amp - rng() * amp, x + 40, baseY - rng() * amp * 0.5);
  }
  ctx.lineTo(w, 420); ctx.lineTo(0, 420); ctx.closePath();
  ctx.fillStyle = colour; ctx.fill();
}

export { circle, ellipse, box, tri, line, text, glowHalo };
