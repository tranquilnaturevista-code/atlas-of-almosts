// Atlas of Almosts — gentle WebAudio music and effects.
// Everything is synthesised; there are no audio files. The context is
// created lazily on the first user gesture, as browsers require.
'use strict';

const AudioSys = (() => {
  let ctx = null;
  let master = null;
  let muted = false;
  let step = 0;
  let timer = null;

  // A slow pentatonic wander over Am – F – C – G.
  const CHORDS = [
    [110.0, 164.81, 261.63],
    [87.31, 130.81, 220.0],
    [130.81, 196.0, 261.63],
    [98.0, 146.83, 246.94],
  ];
  const MELODY = [440, 523.25, 659.25, 523.25, 440, 392, 440, 587.33,
                  523.25, 440, 392, 329.63, 392, 440, 0, 0];

  function tone(freq, delay, dur, type, vol) {
    if (!ctx || !freq) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function playStep() {
    const bar = Math.floor(step / 4) % 4;
    if (step % 4 === 0) {
      CHORDS[bar].forEach((f) => tone(f, 0, 2.4, 'triangle', 0.035));
    }
    const note = MELODY[step % MELODY.length];
    if (note) tone(note, 0, 0.9, 'sine', 0.05);
    if (step % 2 === 0) tone(note ? note / 2 : 220, 0.21, 0.5, 'sine', 0.02);
    step++;
  }

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    playStep();
    timer = setInterval(playStep, 430);
  }

  return {
    ensure,
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.9;
      return muted;
    },
    click() { tone(660, 0, 0.12, 'triangle', 0.06); },
    found(streak) {
      const lift = Math.min(streak || 0, 6) * 40;
      tone(880 + lift, 0, 0.35, 'sine', 0.14);
      tone(1318.5 + lift, 0.09, 0.45, 'sine', 0.12);
      tone(1760 + lift, 0.18, 0.5, 'sine', 0.07);
    },
    miss() {
      tone(196, 0, 0.28, 'triangle', 0.1);
      tone(147, 0.08, 0.34, 'triangle', 0.09);
    },
    warmer() {
      tone(587.33, 0, 0.25, 'sine', 0.09);
      tone(739.99, 0.12, 0.3, 'sine', 0.08);
    },
    hint() {
      [1046.5, 1318.5, 1568].forEach((f, i) => tone(f, i * 0.09, 0.5, 'sine', 0.09));
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        tone(f, i * 0.13, 0.9, 'triangle', 0.13));
      tone(261.63, 0, 1.8, 'triangle', 0.06);
      tone(392, 0.13, 1.8, 'triangle', 0.06);
    },
    stopMusic() {
      if (timer) clearInterval(timer);
      timer = null;
    },
  };
})();
