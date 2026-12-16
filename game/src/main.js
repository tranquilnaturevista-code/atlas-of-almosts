// Atlas of Almosts — game logic.
// Twin panels, click either one. Gold rings mark found differences on
// both pictures; a compass offers three hints per picture; streaks,
// near-miss "warmer" nudges and star ratings keep the hunt lively.
'use strict';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-left'), $('panel-right')];
const layers = [$('layer-left'), $('layer-right')];
const shotMode = new URLSearchParams(location.search).get('shot');

const MISS_LINES = [
  'Not there — the atlas shrugs.',
  'Almost, but that part is honestly identical.',
  'The cartographer shakes their head.',
  'Nope. The difference is hiding elsewhere.',
];

let sceneIdx = 0;
let found = new Set();
let score = 0;
let scoreAtStart = 0;
let misses = 0;
let streak = 0;
let bestStreak = 0;
let hintsLeft = 3;
let hintsUsed = 0;
let elapsed = 0;
let timerId = null;
let complete = false;
let missCount = 0;
const cross = { x: 0.5, y: 0.5, active: false, side: 0 };

function scene() { return SCENES[sceneIdx]; }

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ':' + String(s).padStart(2, '0');
}

function toast(msg, kind) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'show ' + (kind || '');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.className = ''; }, 2600);
}

function paintPanels() {
  panels.forEach((canvas, i) => {
    const g = canvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    paintScene(g, scene(), i);
  });
}

function ringEl(d, cls) {
  const el = document.createElement('div');
  el.className = cls;
  el.style.left = (d.x / W) * 100 + '%';
  el.style.top = (d.y / H) * 100 + '%';
  el.style.width = ((d.r * 2) / W) * 100 + '%';
  return el;
}

function refreshHud() {
  const total = scene().diffs.length;
  $('remaining').textContent = total - found.size;
  $('score').textContent = score;
  $('timer').textContent = fmtTime(elapsed);
  $('misses').textContent = misses;
  $('streak').textContent = streak > 1 ? '×' + streak : '—';
  $('hint-count').textContent = hintsLeft;
  $('hint-btn').disabled = hintsLeft <= 0 || complete;
  const pips = $('pips');
  pips.innerHTML = '';
  scene().diffs.forEach((d, i) => {
    const pip = document.createElement('span');
    pip.className = 'pip' + (found.has(i) ? ' on' : '');
    pips.appendChild(pip);
  });
  document.querySelectorAll('.scene-tab').forEach((tab, i) => {
    tab.classList.toggle('active', i === sceneIdx);
  });
}

function startTimer() {
  stopTimer();
  if (shotMode) return; // screenshots keep a frozen clock
  timerId = setInterval(() => {
    if (!complete) {
      elapsed++;
      $('timer').textContent = fmtTime(elapsed);
    }
  }, 1000);
}
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

function loadScene(idx, keepScore) {
  sceneIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
  found = new Set();
  misses = 0;
  streak = 0;
  bestStreak = 0;
  hintsLeft = 3;
  hintsUsed = 0;
  elapsed = 0;
  complete = false;
  if (!keepScore) score = 0;
  scoreAtStart = score;
  $('scene-name').textContent = scene().title;
  $('scene-sub').textContent = scene().subtitle;
  $('overlay').hidden = true;
  layers.forEach((layer) => { layer.innerHTML = ''; });
  addCrosshairs();
  paintPanels();
  refreshHud();
  startTimer();
}

function addCrosshairs() {
  layers.forEach((layer) => {
    const el = document.createElement('div');
    el.className = 'crosshair';
    el.style.display = 'none';
    layer.appendChild(el);
  });
  positionCrosshair();
}

function positionCrosshair() {
  document.querySelectorAll('.crosshair').forEach((el, i) => {
    el.style.display = cross.active ? 'block' : 'none';
    el.style.left = cross.x * 100 + '%';
    el.style.top = cross.y * 100 + '%';
    el.classList.toggle('dim', i !== cross.side);
  });
}

// nx, ny are normalised panel coordinates (0..1). side: 0 left, 1 right.
function guess(nx, ny, side) {
  if (complete) return;
  AudioSys.ensure();
  const px = nx * W;
  const py = ny * H;
  let best = -1;
  let bestDist = Infinity;
  scene().diffs.forEach((d, i) => {
    if (found.has(i)) return;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    onFound(best, side);
    return;
  }
  // A miss: check whether it was at least warm.
  misses++;
  streak = 0;
  score = Math.max(scoreAtStart, score - 15);
  let warm = false;
  scene().diffs.forEach((d, i) => {
    if (!found.has(i) && Math.hypot(px - d.x, py - d.y) <= d.r * 2.4) warm = true;
  });
  markMiss(nx, ny, side, warm);
  if (warm) {
    AudioSys.warmer();
    toast('Warmer… something glints nearby.', 'warm');
  } else {
    AudioSys.miss();
    toast(MISS_LINES[missCount++ % MISS_LINES.length], 'miss');
  }
  refreshHud();
}

function onFound(i, side) {
  const d = scene().diffs[i];
  found.add(i);
  streak++;
  bestStreak = Math.max(bestStreak, streak);
  const gained = 100 + (streak - 1) * 20;
  score += gained;
  AudioSys.found(streak);
  layers.forEach((layer) => layer.appendChild(ringEl(d, 'ring')));
  document.querySelectorAll('.hint-glow').forEach((el) => el.remove());
  popup(d, '+' + gained, side);
  const left = scene().diffs.length - found.size;
  toast(left ? 'Found: ' + d.name + '. ' + left + ' to go.'
             : 'Found: ' + d.name + ' — the last one!', 'found');
  refreshHud();
  if (left === 0) finishScene();
}

function popup(d, text, side) {
  const el = document.createElement('div');
  el.className = 'popup';
  el.textContent = text;
  el.style.left = (d.x / W) * 100 + '%';
  el.style.top = (d.y / H) * 100 + '%';
  layers[side].appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function markMiss(nx, ny, side, warm) {
  const el = document.createElement('div');
  el.className = 'miss-mark' + (warm ? ' warm' : '');
  el.textContent = warm ? '◎' : '✕';
  el.style.left = nx * 100 + '%';
  el.style.top = ny * 100 + '%';
  layers[side].appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function useHint() {
  if (complete || hintsLeft <= 0) return;
  AudioSys.ensure();
  const open = scene().diffs.map((d, i) => i).filter((i) => !found.has(i));
  if (!open.length) return;
  const i = open[Math.floor(Math.random() * open.length)];
  hintsLeft--;
  hintsUsed++;
  score = Math.max(scoreAtStart, score - 50);
  AudioSys.hint();
  document.querySelectorAll('.hint-glow').forEach((el) => el.remove());
  layers.forEach((layer) => layer.appendChild(ringEl(scene().diffs[i], 'hint-glow')));
  $('compass').classList.remove('spin');
  void $('compass').offsetWidth; // restart the spin animation
  $('compass').classList.add('spin');
  toast('The compass trembles toward ' + scene().diffs[i].name + '…', 'hint');
  refreshHud();
}

function starsFor() {
  if (elapsed <= scene().par && misses <= 3 && hintsUsed <= 1) return 3;
  if (elapsed <= scene().par * 1.8 && misses <= 8) return 2;
  return 1;
}

function finishScene() {
  complete = true;
  stopTimer();
  const bonus = Math.max(0, Math.min(300, (scene().par - elapsed) * 2));
  score += bonus;
  AudioSys.win();
  const stars = starsFor();
  $('overlay-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('overlay-title').textContent =
    sceneIdx === SCENES.length - 1 ? 'Atlas Complete!' : 'Picture Complete!';
  $('overlay-stats').textContent =
    scene().title + ' · ' + fmtTime(elapsed) + ' · ' + misses + ' misses · ' +
    hintsUsed + (hintsUsed === 1 ? ' hint' : ' hints') +
    ' · best streak ×' + bestStreak +
    (bonus ? ' · time bonus +' + bonus : '') + ' · score ' + score;
  $('next-btn').textContent =
    sceneIdx === SCENES.length - 1 ? 'Start the atlas again' : 'Next picture →';
  refreshHud();
  setTimeout(() => { $('overlay').hidden = false; }, shotMode ? 0 : 650);
}

// ---- input -------------------------------------------------------------

panels.forEach((canvas, side) => {
  canvas.addEventListener('pointerdown', (ev) => {
    const rect = canvas.getBoundingClientRect();
    cross.side = side;
    guess((ev.clientX - rect.left) / rect.width,
          (ev.clientY - rect.top) / rect.height, side);
  });
});

document.querySelectorAll('.scene-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    AudioSys.ensure();
    AudioSys.click();
    loadScene(Number(tab.dataset.scene), true);
  });
});
$('hint-btn').addEventListener('click', useHint);
$('restart-btn').addEventListener('click', () => {
  AudioSys.ensure();
  AudioSys.click();
  score = scoreAtStart;
  loadScene(sceneIdx, true);
});
$('mute-btn').addEventListener('click', () => {
  AudioSys.ensure();
  $('mute-btn').textContent = AudioSys.toggleMute() ? '🔇' : '🔊';
});
$('next-btn').addEventListener('click', () => {
  AudioSys.click();
  loadScene(sceneIdx + 1, sceneIdx !== SCENES.length - 1);
});
$('replay-btn').addEventListener('click', () => {
  score = scoreAtStart;
  loadScene(sceneIdx, true);
});
$('admire-btn').addEventListener('click', () => { $('overlay').hidden = true; });

document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  const step = ev.shiftKey ? 0.006 : 0.022;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    ev.preventDefault();
    cross.active = true;
    cross.x = Math.min(0.99, Math.max(0.01, cross.x + moves[key][0]));
    cross.y = Math.min(0.99, Math.max(0.01, cross.y + moves[key][1]));
    positionCrosshair();
  } else if (key === 'enter' || key === ' ') {
    ev.preventDefault();
    cross.active = true;
    positionCrosshair();
    guess(cross.x, cross.y, cross.side);
  } else if (key === 'tab') {
    ev.preventDefault();
    cross.active = true;
    cross.side = 1 - cross.side;
    positionCrosshair();
  } else if (key === 'h') {
    useHint();
  } else if (key === 'r') {
    score = scoreAtStart;
    loadScene(sceneIdx, true);
  } else if (key === 'm') {
    $('mute-btn').click();
  } else if (key >= '1' && key <= '3') {
    loadScene(Number(key) - 1, true);
  } else if (key === 'escape') {
    if (!$('overlay').hidden) $('overlay').hidden = true;
    else { cross.active = false; positionCrosshair(); }
  }
});

// ---- boot, screenshot presets, test hooks ------------------------------

function applyShotPreset(n) {
  // Deterministic scenes for the store screenshots:
  // 1: ridge, 3 found · 2: oasis, 4 found · 3: post office, 5 found + hint
  // 4: ridge complete with the star overlay.
  const plan = { 1: [0, 3, false], 2: [1, 4, false], 3: [2, 5, true], 4: [0, 99, false] };
  const [idx, count, hint] = plan[n] || plan[1];
  loadScene(idx, false);
  elapsed = [0, 83, 127, 164, 118][n] || 83;
  const total = scene().diffs.length;
  const upto = Math.min(count, total);
  for (let i = 0; i < upto; i++) {
    found.add(i);
    layers.forEach((layer) => layer.appendChild(ringEl(scene().diffs[i], 'ring')));
  }
  streak = upto;
  bestStreak = upto;
  score = upto * 110;
  if (hint) {
    hintsLeft = 2;
    hintsUsed = 1;
    layers.forEach((layer) =>
      layer.appendChild(ringEl(scene().diffs[upto], 'hint-glow')));
  }
  if (count >= total) {
    misses = 2;
    finishScene();
  }
  refreshHud();
  requestAnimationFrame(() => { window.__shotReady = true; });
}

window.__atlas = {
  state() {
    return {
      title: scene().title,
      scene: sceneIdx,
      found: found.size,
      remaining: scene().diffs.length - found.size,
      score,
      misses,
      streak,
      hintsLeft,
      complete,
      diffs: scene().diffs
        .filter((d, i) => !found.has(i))
        .map((d) => ({ x: d.x / W, y: d.y / H, name: d.name })),
    };
  },
};

if (shotMode) applyShotPreset(Number(shotMode));
else loadScene(0, false);
