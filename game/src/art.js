// Atlas of Almosts — canvas painting toolkit.
// Every picture in the atlas is painted procedurally at load: no image
// assets, no fonts, no network. The game runs fully offline.
'use strict';

const W = 800; // panel width in paint-space pixels
const H = 600; // panel height in paint-space pixels

// Deterministic PRNG so both panels (and every replay) paint identically.
function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circ(g, x, y, r, fill) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}

function ell(g, x, y, rx, ry, fill, rot) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}

function rrect(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
}

function poly(g, pts, fill) {
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}

function line(g, x1, y1, x2, y2, color, width) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.strokeStyle = color;
  g.lineWidth = width || 3;
  g.lineCap = 'round';
  g.stroke();
}

// Smooth open curve through a list of points (quadratic midpoints).
function curve(g, pts, color, width) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  g.strokeStyle = color;
  g.lineWidth = width || 3;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke();
}

function skyGrad(g, stops) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  stops.forEach((s) => gr.addColorStop(s[0], s[1]));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}

function glow(g, x, y, r, color) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

function starField(g, seed, n, yMax) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.3 + r() * 0.7;
    circ(g, r() * W, r() * yMax, 0.6 + r() * 1.7, '#ffffff');
  }
  g.globalAlpha = 1;
}

// Four-point sparkle, the atlas's favourite punctuation mark.
function sparkle(g, x, y, s, color) {
  const k = s * 0.22;
  poly(g, [[x, y - s], [x + k, y - k], [x + s, y], [x + k, y + k],
           [x, y + s], [x - k, y + k], [x - s, y], [x - k, y - k]], color);
}

// Rolling silhouette hill/dune filling to the bottom of the panel.
function hill(g, yBase, amp, color, seed) {
  const r = rng(seed);
  g.beginPath();
  g.moveTo(0, H);
  g.lineTo(0, yBase);
  for (let x = 0; x <= W; x += 40) {
    g.lineTo(x, yBase + Math.sin(x * 0.008 + seed) * amp + (r() - 0.5) * amp * 0.6);
  }
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

function pine(g, x, y, s, color) {
  rrect(g, x - 3 * s, y - 16 * s, 6 * s, 18 * s, 2, '#4a3220');
  for (let i = 0; i < 3; i++) {
    const w = (36 - i * 9) * s;
    const top = y - (62 - i * 21) * s;
    poly(g, [[x - w / 2, top + 32 * s], [x + w / 2, top + 32 * s], [x, top]], color);
  }
}

function cloud(g, x, y, s, color) {
  ell(g, x, y, 48 * s, 17 * s, color);
  ell(g, x - 36 * s, y + 5 * s, 32 * s, 13 * s, color);
  ell(g, x + 38 * s, y + 5 * s, 34 * s, 14 * s, color);
  ell(g, x + 4 * s, y - 12 * s, 30 * s, 15 * s, color);
}

// Returns the crown point so scenes can hang coconuts/lanterns from it.
function palm(g, x, y, s, frond, trunk) {
  curve(g, [[x, y], [x + 8 * s, y - 54 * s], [x + 22 * s, y - 104 * s]], trunk || '#8a6238', 9 * s);
  const tx = x + 22 * s;
  const ty = y - 104 * s;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.04 + i * 0.155);
    curve(g, [[tx, ty],
              [tx + Math.cos(a) * 54 * s, ty - Math.sin(a) * 32 * s - 10 * s],
              [tx + Math.cos(a) * 88 * s, ty - Math.sin(a) * 34 * s + 28 * s]],
          frond || '#2e8b57', 6 * s);
  }
  return [tx, ty];
}

function tuft(g, x, y, s, color) {
  for (let i = -2; i <= 2; i++) {
    curve(g, [[x, y], [x + i * 4 * s, y - 10 * s], [x + i * 7 * s, y - 17 * s]], color, 2.4 * s);
  }
}

function rock(g, x, y, s, color) {
  poly(g, [[x - 34 * s, y], [x - 20 * s, y - 22 * s], [x + 4 * s, y - 30 * s],
           [x + 28 * s, y - 16 * s], [x + 36 * s, y]], color);
  poly(g, [[x - 20 * s, y - 22 * s], [x + 4 * s, y - 30 * s], [x + 2 * s, y]], 'rgba(255,255,255,0.13)');
}

// Stylised fish facing +x (dir -1 flips it).
function fish(g, x, y, s, color, dir) {
  const d = dir || 1;
  poly(g, [[x - 26 * s * d, y], [x - 44 * s * d, y - 15 * s], [x - 44 * s * d, y + 15 * s]], color);
  ell(g, x, y, 30 * s, 16 * s, color);
  poly(g, [[x - 4 * s, y - 13 * s], [x + 10 * s, y - 24 * s], [x + 14 * s, y - 10 * s]], color);
  circ(g, x + 17 * s * d, y - 4 * s, 3.4 * s, '#10222e');
  curve(g, [[x + 6 * s * d, y - 12 * s], [x + 11 * s * d, y], [x + 6 * s * d, y + 12 * s]],
        'rgba(0,0,0,0.18)', 2.4 * s);
}

// Distant bird: two shallow wing arcs.
function bird(g, x, y, s, color) {
  curve(g, [[x - 16 * s, y + 3 * s], [x - 7 * s, y - 6 * s], [x, y]], color, 3 * s);
  curve(g, [[x, y], [x + 7 * s, y - 6 * s], [x + 16 * s, y + 3 * s]], color, 3 * s);
}

function bubble(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(230,250,255,0.85)';
  g.lineWidth = 2;
  g.stroke();
  circ(g, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,0.9)');
}

// Five-armed star (starfish, decorations).
function star5(g, x, y, r, color, rot) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (rot || -Math.PI / 2) + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  poly(g, pts, color);
}
