// Synthesized sound for Atlas of Almosts — no audio files.
// A soft music-box arpeggio under the game; finds climb a pentatonic
// ladder (higher still while a streak lasts), misses knock like wood,
// near misses answer with a warmer two-note "getting closer", and
// hints shimmer. Everything runs through a gentle compressor so a
// find, a hint and the waltz landing together never clip.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];
const WALTZ = [0, 2, 4, 2, 3, 5, 4, 2, 1, 3, 4, 3, 2, 4, 6, 4];

function ensure() {
  if (ctx) return true;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -20;
    glue.ratio.value = 6;
    glue.attack.value = 0.004;
    glue.release.value = 0.18;
    master.connect(glue);
    glue.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

function tone(freq, at, dur, type, vol) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(at); osc.stop(at + dur + 0.05);
}

export function startAudio() {
  if (!ensure() || muted) return;
  if (ctx.state === 'suspended') ctx.resume();
  if (musicTimer) return;
  const tick = () => {
    if (!muted && ctx) {
      const note = SCALE[WALTZ[step % WALTZ.length] % SCALE.length];
      tone(note / 2, ctx.currentTime, 1.6, 'sine', 0.045);
      if (step % 4 === 0) tone(note / 4, ctx.currentTime, 2.4, 'triangle', 0.05);
      step++;
    }
    musicTimer = setTimeout(tick, 620);
  };
  tick();
}

export function foundSound(foundCount, streak = 1) {
  if (!ensure() || muted) return;
  // The ladder climbs with finds; a live streak lifts it a rung or
  // two further, so a run of finds audibly sparkles more.
  const rung = Math.min(foundCount + Math.max(0, streak - 1), SCALE.length - 1);
  const base = SCALE[rung];
  tone(base, ctx.currentTime, 0.9, 'sine', 0.16);
  tone(base * 2, ctx.currentTime + 0.02, 0.6, 'sine', 0.05);
  tone(base * 1.5, ctx.currentTime + 0.09, 0.8, 'triangle', 0.08);
  if (streak >= 3) tone(base * 2.5, ctx.currentTime + 0.16, 0.7, 'sine', 0.045);
}

// Near miss: not a knock — two warm notes leaning upward, the game's
// way of saying "warmer, look again around here".
export function warmerSound() {
  if (!ensure() || muted) return;
  tone(SCALE[2], ctx.currentTime, 0.5, 'triangle', 0.09);
  tone(SCALE[4], ctx.currentTime + 0.13, 0.65, 'triangle', 0.09);
}

export function missSound() {
  if (!ensure() || muted) return;
  tone(146.83, ctx.currentTime, 0.22, 'triangle', 0.14);
  tone(110, ctx.currentTime + 0.03, 0.28, 'sine', 0.12);
}

export function hintSound() {
  if (!ensure() || muted) return;
  for (let i = 0; i < 3; i++) {
    tone(SCALE[4 + i] * 1.5, ctx.currentTime + i * 0.11, 0.7, 'sine', 0.07);
  }
}

export function winSound() {
  if (!ensure() || muted) return;
  [0, 2, 4, 5, 7, 9].forEach((n, i) => {
    tone(SCALE[n], ctx.currentTime + i * 0.14, 1.2, 'sine', 0.13);
    tone(SCALE[n] / 2, ctx.currentTime + i * 0.14, 1.4, 'triangle', 0.06);
  });
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() { return muted; }
