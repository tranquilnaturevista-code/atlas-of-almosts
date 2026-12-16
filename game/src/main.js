// Atlas of Almosts — game rules.
//
// Three hand-painted pictures, each with a twin that differs in a few
// deliberate places (see scenes.js). Click either panel where they
// differ: a golden ring marks the find on BOTH panels, the counter of
// what is still hiding drops, and the music box climbs a note.
// Consecutive finds build a streak that pays a growing bonus; a miss
// or a hint breaks it. Wrong clicks cost score and add five seconds,
// but a near miss answers "warmer" so the search narrows instead of
// stalling, and clicking a difference that is already ringed is never
// punished. Three compass hints per picture glow near — never exactly
// on — a remaining difference. Finish a picture for one to three
// stars, beat your saved best score, and unlock the next.
//
// Keyboard: arrows/WASD aim the crosshair, Tab switches picture,
// Enter marks, H hints, R restarts, M mutes, 1–3 jump between
// unlocked pictures. Progress (unlocks + stars) is kept locally.

import { LEVELS } from './scenes.js';
import { W, H, vignette } from './art.js';
import {
  startAudio, foundSound, missSound, warmerSound, hintSound, winSound,
  setMuted, isMuted,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const frames = [$('frame-left'), $('frame-right')];
const canvases = [$('panel-left'), $('panel-right')];

const HINTS_PER_PICTURE = 3;
const HINT_COOLDOWN_MS = 15000;
// A click this far past a difference's ring still counts as "warmer".
const NEAR_MISS_PAD = 42;
// Streak bonus: +15 for the second find in a row, +30 for the third…
const STREAK_STEP = 15;
const STREAK_CAP = 60;

let levelIndex = 0;
let found = new Set();
let score = 0;
let mistakes = 0;
let hintsLeft = HINTS_PER_PICTURE;
let hintsUsed = 0;
let hintReadyAt = 0;
let startedAt = null;
let penaltySec = 0;
let finished = false;
let timerId = null;
let streak = 0;        // finds in a row, no miss or hint between
let bestStreak = 0;
let pipSignature = ''; // pips only re-render when the found set moves

// Keyboard crosshair, in picture coordinates (560×420).
let aim = { panel: 0, x: W / 2, y: H / 2, visible: false };
let crosshairs = [null, null];

// Progress: { unlocked: n, stars: {levelId: 0..3}, best: {levelId: score} }
let progress = { unlocked: 1, stars: {}, best: {} };
try {
  const saved = JSON.parse(localStorage.getItem('atlas-of-almosts') || 'null');
  if (saved && typeof saved.unlocked === 'number') {
    progress = { stars: {}, best: {}, ...saved };
  }
} catch { /* private mode etc. — play without saving */ }

function saveProgress() {
  try { localStorage.setItem('atlas-of-almosts', JSON.stringify(progress)); } catch { /* ignore */ }
}

const level = () => LEVELS[levelIndex];
const remaining = () => level().diffs.length - found.size;

function elapsedSec() {
  if (!startedAt) return penaltySec;
  return Math.floor((Date.now() - startedAt) / 1000) + penaltySec;
}

function fmtTime(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function say(html) { $('message').innerHTML = html; }

/* ---------------- rendering ---------------- */

function paintPanels() {
  canvases.forEach((canvas, i) => {
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, W, H);
    level().paint(c, i === 1);
    vignette(c); // seats the picture in its frame, both panels alike
  });
}

function pct(v, total) { return `${(v / total) * 100}%`; }

// Markers live in the frame, positioned over the canvas by percentage
// (the frame has 9px padding, so offset into the canvas box).
function placeOver(el, x, y, sizePx) {
  const frame = el.parentElement;
  const canvas = frame.querySelector('canvas');
  const fx = canvas.offsetLeft + (x / W) * canvas.offsetWidth;
  const fy = canvas.offsetTop + (y / H) * canvas.offsetHeight;
  el.style.left = `${fx}px`;
  el.style.top = `${fy}px`;
  if (sizePx) {
    const scale = canvas.offsetWidth / W;
    el.style.width = `${sizePx * scale}px`;
    el.style.height = `${sizePx * scale}px`;
  }
}

function addMarker(diff) {
  frames.forEach((frame) => {
    const m = document.createElement('div');
    m.className = 'marker';
    frame.appendChild(m);
    placeOver(m, diff.x, diff.y, diff.r * 2);
  });
}

// A brief burst of gold sparks around a fresh ring, on both panels.
// Pure decoration: it removes itself and never intercepts clicks.
function sparkleBurst(diff) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  frames.forEach((frame) => {
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.5;
      const dist = diff.r * (0.9 + Math.random() * 0.7);
      s.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      frame.appendChild(s);
      placeOver(s, diff.x, diff.y);
      setTimeout(() => s.remove(), 750);
    }
  });
}

function clearOverlays() {
  document.querySelectorAll('.marker,.miss-x,.hint-glow,.spark').forEach((el) => el.remove());
  crosshairs = frames.map((frame) => {
    let ch = frame.querySelector('.crosshair');
    if (!ch) {
      ch = document.createElement('div');
      ch.className = 'crosshair';
      frame.appendChild(ch);
    }
    ch.style.display = 'none';
    return ch;
  });
}

function renderHud() {
  $('remaining').textContent = remaining();
  $('found-count').textContent = `${found.size} / ${level().diffs.length}`;
  $('score').textContent = score;
  $('mistakes').textContent = mistakes;
  $('time').textContent = fmtTime(elapsedSec());
  // The hint button counts its own cooldown down, so a greyed-out
  // compass never looks broken.
  const cooling = Math.ceil((hintReadyAt - Date.now()) / 1000);
  $('hints-left').textContent = cooling > 0 && hintsLeft > 0
    ? `(${hintsLeft} · ${cooling}s)` : `(${hintsLeft})`;
  $('btn-hint').disabled = hintsLeft <= 0 || finished || cooling > 0;
  // Pips are rebuilt only when the found set actually changes; the
  // half-second HUD tick otherwise just moves the clock.
  const signature = `${levelIndex}:${[...found].sort((a, b) => a - b).join(',')}`;
  if (signature !== pipSignature) {
    pipSignature = signature;
    const pips = $('pips');
    pips.innerHTML = '';
    level().diffs.forEach((_, i) => {
      const pip = document.createElement('div');
      pip.className = 'pip' + (found.has(i) ? ' found' : '');
      pips.appendChild(pip);
    });
  }
}

function renderLevelButtons() {
  const nav = $('levels');
  nav.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement('button');
    const stars = progress.stars[lv.id] || 0;
    btn.innerHTML = `${i + 1}. ${lv.title}`
      + (stars ? `<span class="stars">${'★'.repeat(stars)}</span>` : '')
      + (i >= progress.unlocked ? ' 🔒' : '');
    btn.className = i === levelIndex ? 'active' : '';
    btn.disabled = i >= progress.unlocked;
    btn.addEventListener('click', () => { startAudio(); loadLevel(i); });
    nav.appendChild(btn);
  });
}

/* ---------------- game flow ---------------- */

function loadLevel(index, preset = null) {
  levelIndex = index;
  found = new Set(preset?.found ?? []);
  score = preset?.score ?? 0;
  mistakes = preset?.mistakes ?? 0;
  hintsLeft = preset?.hintsLeft ?? HINTS_PER_PICTURE;
  hintsUsed = HINTS_PER_PICTURE - hintsLeft;
  hintReadyAt = 0;
  penaltySec = preset?.penaltySec ?? 0;
  startedAt = preset ? Date.now() - (preset.elapsedSec ?? 0) * 1000 : null;
  finished = false;
  streak = 0;
  bestStreak = 0;
  pipSignature = '';
  aim = { panel: 0, x: W / 2, y: H / 2, visible: false };
  $('overlay').classList.remove('show');
  $('scene-left').textContent = level().subtitle;
  $('scene-right').textContent = `${level().diffs.length} details drifted`;
  paintPanels();
  clearOverlays();
  found.forEach((i) => addMarker(level().diffs[i]));
  renderLevelButtons();
  renderHud();
  if (!preset) {
    say(`<b>${level().title}</b> — ${level().diffs.length} details drifted between the original and its twin. Click where they differ.`);
  }
  clearInterval(timerId);
  timerId = setInterval(renderHud, 500);
}

function starsFor() {
  const t = elapsedSec();
  let stars = 3;
  if (t > 150 || mistakes >= 4 || hintsUsed >= 2) stars = 2;
  if (t > 300 || mistakes >= 9 || hintsUsed >= 3) stars = 1;
  return stars;
}

function finishPicture() {
  finished = true;
  const stars = starsFor();
  const bonus = Math.max(0, 600 - elapsedSec() * 2 - mistakes * 40 - hintsUsed * 60);
  score += bonus;
  const previousBest = progress.best[level().id] || 0;
  const newBest = score > previousBest;
  if (newBest) progress.best[level().id] = score;
  progress.stars[level().id] = Math.max(progress.stars[level().id] || 0, stars);
  progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, levelIndex + 2));
  saveProgress();
  winSound();
  renderHud();
  renderLevelButtons();
  const last = levelIndex === LEVELS.length - 1;
  $('win-title').textContent = last ? 'The atlas is complete!' : 'Picture complete!';
  $('win-stars').innerHTML = '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
  $('win-text').innerHTML =
    `Every drifted detail in <b>${level().title}</b> is ringed in gold — `
    + `${fmtTime(elapsedSec())}, ${mistakes} miss${mistakes === 1 ? '' : 'es'}, `
    + `${hintsUsed} hint${hintsUsed === 1 ? '' : 's'}`
    + (bestStreak >= 3 ? `, best streak ${bestStreak} in a row` : '') + '. '
    + `Time bonus +${bonus}. Score <b>${score}</b>`
    + (newBest && previousBest > 0 ? ' — a new best for this picture!'
      : previousBest > 0 ? ` (best ${previousBest}).` : '.')
    + (last ? ' All three pictures agree with their twins at last.' : ' The next picture is unlocked.');
  $('btn-next').textContent = last ? '↺ Back to picture 1' : 'Next picture →';
  say(`<b>Complete!</b> ${level().title} — all ${level().diffs.length} differences found.`);
  setTimeout(() => {
    $('overlay').classList.add('show');
    $('btn-next').focus(); // keyboard players land on the way onward
  }, 650);
}

function markAt(panel, x, y) {
  if (finished) return;
  startAudio();
  if (!startedAt) startedAt = Date.now();
  const diffs = level().diffs;
  // Clicking a difference that is already ringed is a memory slip,
  // not a mistake: remind, never punish, and keep the streak alive.
  const already = diffs.findIndex((d, i) =>
    found.has(i) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
  if (already >= 0) {
    say(`Already ringed — ${diffs[already].label.toLowerCase()}. `
      + `<b>${remaining()}</b> still hiding.`);
    return;
  }
  let best = -1, bestDist = Infinity, nearestOpen = Infinity;
  diffs.forEach((d, i) => {
    if (found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    nearestOpen = Math.min(nearestOpen, dist - d.r);
    if (dist <= d.r + 10 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    found.add(best);
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    const streakBonus = Math.min(STREAK_CAP, (streak - 1) * STREAK_STEP);
    const gained = 100 + Math.max(0, 40 - Math.floor(bestDist)) + streakBonus;
    score += gained;
    addMarker(diffs[best]);
    sparkleBurst(diffs[best]);
    foundSound(found.size, streak);
    if (remaining() === 0) {
      renderHud();
      finishPicture();
    } else {
      say(`<b>Found!</b> ${diffs[best].label}. <b>${remaining()}</b> still hiding. (+${gained}`
        + (streakBonus ? `, streak ×${streak} +${streakBonus}` : '') + ')');
      renderHud();
    }
  } else {
    mistakes++;
    penaltySec += 5;
    score = Math.max(0, score - 25);
    streak = 0;
    // Near miss: close enough that "warmer" genuinely narrows the
    // search. Same penalty, kinder information.
    const warmer = nearestOpen <= NEAR_MISS_PAD;
    if (warmer) warmerSound(); else missSound();
    const xEl = document.createElement('div');
    xEl.className = 'miss-x' + (warmer ? ' warm' : '');
    xEl.textContent = warmer ? '◎' : '✕';
    frames[panel].appendChild(xEl);
    placeOver(xEl, x, y);
    setTimeout(() => xEl.remove(), 850);
    say(warmer
      ? `Warmer — something drifted near that spot. <b>−25</b>, five seconds, streak reset.`
      : `Not there — the twins agree on that spot. <b>−25</b> and five seconds on the clock.`);
    renderHud();
  }
}

function useHint() {
  if (finished || hintsLeft <= 0 || Date.now() < hintReadyAt) return;
  startAudio();
  const open = level().diffs.map((d, i) => i).filter((i) => !found.has(i));
  if (!open.length) return;
  const diff = level().diffs[open[Math.floor(Math.random() * open.length)]];
  hintsLeft--;
  hintsUsed++;
  streak = 0; // the compass helps, but it breaks a finding streak
  hintReadyAt = Date.now() + HINT_COOLDOWN_MS;
  score = Math.max(0, score - 30);
  hintSound();
  // The compass glows NEAR the difference, offset so it never gives
  // the exact spot away; shown on both panels.
  const angle = Math.random() * Math.PI * 2;
  const hx = Math.min(W - 30, Math.max(30, diff.x + Math.cos(angle) * 46));
  const hy = Math.min(H - 30, Math.max(30, diff.y + Math.sin(angle) * 40));
  frames.forEach((frame) => {
    const glowEl = document.createElement('div');
    glowEl.className = 'hint-glow';
    frame.appendChild(glowEl);
    placeOver(glowEl, hx, hy, 150);
    setTimeout(() => glowEl.remove(), 3100);
  });
  say(`The compass needle trembles… something drifted near the glow. <b>−30</b>`);
  renderHud();
  setTimeout(renderHud, HINT_COOLDOWN_MS + 60);
}

/* ---------------- input ---------------- */

canvases.forEach((canvas, panel) => {
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    aim = { panel, x, y, visible: aim.visible };
    markAt(panel, x, y);
  });
});

function showAim() {
  crosshairs.forEach((ch, i) => {
    if (!ch) return;
    ch.style.display = aim.visible && aim.panel === i ? 'block' : 'none';
    if (aim.panel === i) placeOver(ch, aim.x, aim.y);
  });
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const step = e.shiftKey ? 6 : 18;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === 'arrowleft' || key === 'a') { aim.x = Math.max(0, aim.x - step); aim.visible = true; }
  else if (key === 'arrowright' || key === 'd') { aim.x = Math.min(W, aim.x + step); aim.visible = true; }
  else if (key === 'arrowup' || key === 'w') { aim.y = Math.max(0, aim.y - step); aim.visible = true; }
  else if (key === 'arrowdown' || key === 's') { aim.y = Math.min(H, aim.y + step); aim.visible = true; }
  else if (key === 'tab') { e.preventDefault(); aim.panel = 1 - aim.panel; aim.visible = true; }
  else if (key === 'enter' || key === ' ') { aim.visible = true; markAt(aim.panel, aim.x, aim.y); }
  else if (key === 'escape') $('overlay').classList.remove('show');
  else if (key === 'h') useHint();
  else if (key === 'r') loadLevel(levelIndex);
  else if (key === 'm') toggleMute();
  else if (['1', '2', '3'].includes(key)) {
    const i = Number(key) - 1;
    if (i < progress.unlocked) loadLevel(i);
  } else return;
  showAim();
});

function toggleMute() {
  const nowMuted = setMuted(!isMuted());
  $('btn-mute').textContent = nowMuted ? '♪̸ Muted' : '♪ Sound';
  if (!nowMuted) startAudio();
}

$('btn-hint').addEventListener('click', useHint);
$('btn-restart').addEventListener('click', () => { startAudio(); loadLevel(levelIndex); });
$('btn-mute').addEventListener('click', toggleMute);
$('btn-replay').addEventListener('click', () => loadLevel(levelIndex));
$('btn-next').addEventListener('click', () => {
  loadLevel(levelIndex === LEVELS.length - 1 ? 0 : levelIndex + 1);
});
window.addEventListener('resize', () => {
  // Re-place markers after a resize so rings stay on their details.
  document.querySelectorAll('.marker').forEach((m) => m.remove());
  found.forEach((i) => addMarker(level().diffs[i]));
  showAim();
});

/* ---------------- screenshot presets (?shot=N) ---------------- */
// Real game states, staged for the entry screenshots: markers on the
// found differences, several still unfound, the counter mid-count.
const SHOTS = {
  1: { level: 0, found: [0, 2, 6], score: 385, mistakes: 1, hintsLeft: 3, elapsedSec: 74,
       message: '<b>Found!</b> The pine lost its star. <b>5</b> still hiding.' },
  2: { level: 1, found: [0, 2, 3, 7], score: 520, mistakes: 2, hintsLeft: 2, elapsedSec: 118,
       message: '<b>Found!</b> The duck paddled away. <b>5</b> still hiding.' },
  3: { level: 2, found: [0, 2, 4, 6, 8], score: 690, mistakes: 1, hintsLeft: 2, elapsedSec: 143,
       message: 'The compass needle trembles… something drifted near the glow.' },
  4: { level: 0, found: [0, 1, 2, 3, 4, 5, 6, 7], score: 1240, mistakes: 2, hintsLeft: 2, elapsedSec: 132,
       complete: true },
};

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam && SHOTS[shotParam]) {
  const preset = SHOTS[shotParam];
  progress = { unlocked: 3, stars: { observatory: 3, oasis: 2 }, best: {} };
  loadLevel(preset.level, preset);
  if (preset.message) say(preset.message);
  if (shotParam === '3') {
    // Stage the hint glow near the octopus clerk's missing cap.
    const diff = level().diffs[1];
    frames.forEach((frame) => {
      const glowEl = document.createElement('div');
      glowEl.className = 'hint-glow';
      frame.appendChild(glowEl);
      placeOver(glowEl, diff.x - 42, diff.y + 30, 150);
    });
  }
  if (preset.complete) {
    finished = true;
    progress.stars[level().id] = 3;
    renderHud(); renderLevelButtons();
    $('win-title').textContent = 'Picture complete!';
    $('win-stars').innerHTML = '★★★';
    $('win-text').innerHTML =
      `Every drifted detail in <b>${level().title}</b> is ringed in gold — `
      + `2:12, 2 misses, 1 hint. Time bonus +${Math.max(0, 600 - 132 * 2 - 80 - 60)}. `
      + `Score <b>${score}</b>. The next picture is unlocked.`;
    $('overlay').classList.add('show');
    say('<b>Complete!</b> Observatory Ridge — all 8 differences found.');
  }
  requestAnimationFrame(() => { window.__shotReady = true; });
} else {
  loadLevel(0);
}

// Small handle for automated playtests (state only, no cheats in UI).
window.__atlas = {
  state: () => ({
    level: levelIndex,
    title: level().title,
    found: found.size,
    remaining: remaining(),
    score, mistakes, hintsLeft, finished, streak, bestStreak,
    diffs: level().diffs.map((d) => ({ x: d.x / W, y: d.y / H, label: d.label })),
  }),
};
