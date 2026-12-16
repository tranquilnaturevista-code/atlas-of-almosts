// Shared canvas brushes for Atlas of Almosts.
// Every scene is painted in code — no image files anywhere. A tiny
// seeded generator keeps the decorative scatter (stars, snow, sand,
// bubbles) byte-for-byte identical between a picture and its twin, so
// the ONLY differences on screen are the deliberate ones.

export const W = 560;
export const H = 420;

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sky(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, H);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

export function circ(c, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

export function ell(c, x, y, rx, ry, col, rot = 0) {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
}

export function rr(c, x, y, w, h, r, col) {
  c.fillStyle = col;
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}

export function poly(c, pts, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}

export function line(c, x1, y1, x2, y2, col, w = 3, cap = 'round') {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

export function curve(c, pts, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  c.stroke();
}

export function ring(c, x, y, r, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
}

// A five-pointed star / sparkle centred on (x, y).
export function star(c, x, y, r, col, points = 5) {
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}

// Soft radial glow (lanterns, windows, the hint beacon).
export function glow(c, x, y, r, inner, outer = 'rgba(255,210,120,0)') {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

// A conifer with three snowy (or plain) tiers.
export function pine(c, x, y, s, col, snowCol = null) {
  rr(c, x - 3 * s, y - 14 * s, 6 * s, 16 * s, 2 * s, '#5b3a26');
  for (let i = 0; i < 3; i++) {
    const wdt = (34 - i * 8) * s, top = y - (30 + i * 22) * s;
    poly(c, [[x - wdt / 2, top + 30 * s], [x + wdt / 2, top + 30 * s], [x, top]], col);
    if (snowCol) {
      poly(c, [[x - wdt * 0.28, top + 16 * s], [x + wdt * 0.28, top + 16 * s], [x, top]], snowCol);
    }
  }
}

// A little round bird: body, wing, beak, eye, tail.
export function bird(c, x, y, s, body, wing) {
  poly(c, [[x - 12 * s, y + 2 * s], [x - 24 * s, y - 6 * s], [x - 22 * s, y + 8 * s]], wing);
  ell(c, x, y, 15 * s, 11 * s, body, -0.25);
  circ(c, x + 12 * s, y - 8 * s, 8 * s, body);
  ell(c, x - 2 * s, y + 1 * s, 9 * s, 6 * s, wing, -0.4);
  poly(c, [[x + 19 * s, y - 9 * s], [x + 28 * s, y - 6 * s], [x + 19 * s, y - 4 * s]], '#f2a33c');
  circ(c, x + 14 * s, y - 10 * s, 1.8 * s, '#1c2430');
}

// A simple fish facing right (flip with a negative scale by caller).
export function fish(c, x, y, s, body, fin) {
  poly(c, [[x - 16 * s, y], [x - 30 * s, y - 12 * s], [x - 30 * s, y + 12 * s]], fin);
  ell(c, x, y, 20 * s, 12 * s, body);
  poly(c, [[x - 4 * s, y - 10 * s], [x + 6 * s, y - 20 * s], [x + 10 * s, y - 9 * s]], fin);
  circ(c, x + 11 * s, y - 3 * s, 2.6 * s, '#ffffff');
  circ(c, x + 12 * s, y - 3 * s, 1.5 * s, '#16303c');
  curve(c, [[x + 4 * s, y - 9 * s], [x + 1 * s, y], [x + 4 * s, y + 9 * s]], fin, 2.4 * s);
}

// A soft contact shadow under a building, animal or prop, so painted
// objects sit on the ground instead of floating over it.
export function shadow(c, x, y, rx, ry, alpha = 0.18) {
  ell(c, x, y, rx, ry, `rgba(20,26,40,${alpha})`);
  ell(c, x, y, rx * 0.68, ry * 0.66, `rgba(20,26,40,${alpha * 0.8})`);
}

// The whisper of vignette that seats a finished picture in its frame.
// Applied to both panels identically, after the scene painter runs.
export function vignette(c) {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,14,24,0.20)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

// A tuft of grass / reeds: a few blades fanning from one root point.
// Seeded by the caller when a whole bank of tufts is wanted, so both
// panels grow exactly the same grass.
export function tuft(c, x, y, s, col) {
  for (const lean of [-9, -4, 0, 5, 10]) {
    curve(c, [[x, y], [x + lean * 0.5 * s, y - 11 * s], [x + lean * s, y - 19 * s]], col, 2.6 * s);
  }
}

// Deterministic scatter of small dots inside a box.
export function scatter(c, seed, n, x0, y0, x1, y1, rMin, rMax, col) {
  const rand = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    const r = rMin + rand() * (rMax - rMin);
    circ(c, x, y, r, col);
  }
}
