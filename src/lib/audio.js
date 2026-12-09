// Original nostalgic lofi soundtrack + paper/pen sound effects, made live with Web Audio.
// No audio files, no samples, nothing copyrighted: every sound is synthesised here.

const BPM = 66;
const STEP = 60 / BPM / 4; // one 16th note
const SWING = 0.14; // late off-beats for a lazy feel

// A bittersweet 8-bar loop: Fmaj7 Em7 Am7 Dm7 | Bbmaj7 (the borrowed, wistful one) Am7 Gsus G
const CHORDS = [
  { bass: 41, notes: [53, 57, 60, 64] },
  { bass: 40, notes: [52, 55, 59, 62] },
  { bass: 45, notes: [55, 60, 64, 67] },
  { bass: 38, notes: [53, 57, 60, 62] },
  { bass: 46, notes: [53, 57, 58, 62] },
  { bass: 45, notes: [55, 60, 64, 67] },
  { bass: 43, notes: [55, 60, 62, 67] },
  { bass: 43, notes: [55, 59, 62, 67] },
];
// A recurring theme (step, midi, length in 16ths): familiar on every loop, which is what makes it nostalgic.
const THEME = [
  [[2, 81, 3], [5, 79, 3], [8, 76, 7]],
  [[2, 79, 3], [5, 76, 3], [8, 74, 7]],
  [[2, 76, 3], [5, 72, 3], [8, 71, 2], [10, 72, 6]],
  [[4, 74, 11]],
  [[2, 81, 3], [5, 77, 3], [8, 74, 7]],
  [[2, 76, 3], [5, 72, 3], [8, 76, 7]],
  [[2, 74, 6], [8, 72, 5]],
  [[4, 71, 3], [8, 74, 8]],
];
const KICK = [0, 10];
const SNARE = [4, 12];

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

let ctx = null;
let master;
let music;
let tone;
let verb;
let crackle;
let wobble;
let timer = null;
let nextTime = 0;
let step = 0;
let enabled = false;
let rng = 7;
const listeners = new Set();

const rand = () => {
  rng = (rng * 16807) % 2147483647;
  return rng / 2147483647;
};

function noiseBuffer(seconds = 1) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function impulse(seconds = 3.4) {
  const len = ctx.sampleRate * seconds;
  const b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return b;
}

function crackleBuffer() {
  const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = (Math.random() * 2 - 1) * 0.04; // hiss
    if (Math.random() < 0.0009) d[i] = (Math.random() * 2 - 1) * 0.9; // dust pops
  }
  return b;
}

function init() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3;
  master = ctx.createGain();
  master.gain.value = 0;
  comp.connect(master).connect(ctx.destination);

  tone = ctx.createBiquadFilter(); // warm, slightly muffled "tape" filter
  tone.type = 'lowpass';
  tone.frequency.value = 1400;
  tone.Q.value = 0.4;
  music = ctx.createGain();
  music.gain.value = 0.9;
  music.connect(tone).connect(comp);

  const conv = ctx.createConvolver();
  conv.buffer = impulse();
  verb = ctx.createGain();
  verb.gain.value = 0.5;
  verb.connect(conv).connect(tone);

  // Worn-tape wobble: a slow, slightly uneven pitch drift shared by every key.
  wobble = ctx.createGain();
  wobble.gain.value = 7;
  [0.42, 0.11].forEach((hz) => {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = hz;
    lfo.connect(wobble);
    lfo.start();
  });
}

function env(g, t, a, peak, d, sustain, r, end) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain), t + a + d);
  g.gain.setValueAtTime(Math.max(0.0001, sustain), end);
  g.gain.exponentialRampToValueAtTime(0.0001, end + r);
}

// Soft electric-piano voice: sine body + a gentle bell partial, slight detune wobble.
function keys(midi, t, dur, vel = 0.12, out = music) {
  const g = ctx.createGain();
  const o1 = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const bell = ctx.createGain();
  o1.type = 'sine';
  o2.type = 'sine';
  o1.frequency.value = mtof(midi);
  o2.frequency.value = mtof(midi) * 2.001;
  o1.detune.value = (rand() - 0.5) * 10;
  bell.gain.value = 0.14;
  wobble.connect(o1.detune);
  wobble.connect(o2.detune);
  o2.onended = () => {
    wobble.disconnect(o1.detune);
    wobble.disconnect(o2.detune);
  };
  o1.connect(g);
  o2.connect(bell).connect(g);
  g.connect(out);
  g.connect(verb);
  env(g, t, 0.012, vel, 0.4, vel * 0.35, 0.9, t + dur);
  o1.start(t);
  o2.start(t);
  o1.stop(t + dur + 1);
  o2.stop(t + dur + 1);
}

function bass(midi, t, dur) {
  const g = ctx.createGain();
  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.value = mtof(midi);
  o.connect(g).connect(music);
  env(g, t, 0.01, 0.22, 0.2, 0.12, 0.2, t + dur);
  o.start(t);
  o.stop(t + dur + 0.4);
}

function kick(t) {
  const g = ctx.createGain();
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  o.connect(g).connect(music);
  g.gain.setValueAtTime(0.32, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.start(t);
  o.stop(t + 0.4);
}

function noiseHit(t, { freq, type = 'bandpass', q = 1, gain = 0.1, dur = 0.12, out = music }) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(0.4);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
  src.stop(t + dur + 0.05);
}

function schedule(t, s) {
  const bar = Math.floor(s / 16) % CHORDS.length;
  const loop = Math.floor(s / (16 * CHORDS.length));
  const pos = s % 16;
  const { bass: root, notes } = CHORDS[bar];

  // slow rolled chord, like fingers on an old upright
  if (pos === 0) notes.forEach((n, i) => keys(n, t + i * 0.045, STEP * 15, 0.065));
  if (pos === 10 && rand() < 0.5) notes.slice(1).forEach((n, i) => keys(n + 12, t + i * 0.05, STEP * 5, 0.03));
  if (pos === 0) bass(root, t, STEP * 7);
  if (pos === 8) bass(root + 7, t, STEP * 6);
  // the drums only join after the first loop, and stay brushed and quiet
  if (loop > 0) {
    if (KICK.includes(pos)) kick(t);
    if (SNARE.includes(pos)) noiseHit(t, { freq: 1300, q: 0.6, gain: 0.06, dur: 0.24 });
    if (pos % 4 === 2) noiseHit(t, { freq: 7000, type: 'highpass', gain: 0.014, dur: 0.05 });
  }
  // the theme: whole on the first loop, then gently remembered with gaps and an octave echo
  THEME[bar].forEach(([p, midi, len]) => {
    if (p !== pos) return;
    if (loop > 0 && rand() < 0.2) return;
    keys(midi, t, STEP * len, 0.055);
    if (loop > 0 && rand() < 0.25) keys(midi + 12, t + STEP * 3, STEP * len, 0.018);
  });
}

function tick() {
  while (nextTime < ctx.currentTime + 0.15) {
    const swing = step % 2 === 1 ? STEP * SWING : 0;
    schedule(nextTime + swing, step);
    nextTime += STEP;
    step++;
  }
}

function startCrackle() {
  crackle = ctx.createBufferSource();
  crackle.buffer = crackleBuffer();
  crackle.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 3000;
  f.Q.value = 0.3;
  const g = ctx.createGain();
  g.gain.value = 0.12;
  crackle.connect(f).connect(g).connect(master);
  crackle.start();
}

const emit = () => listeners.forEach((fn) => fn(enabled));

export const sound = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get enabled() {
    return enabled;
  },
  async start() {
    init();
    await ctx.resume();
    if (enabled) return;
    enabled = true;
    nextTime = ctx.currentTime + 0.1;
    step = 0;
    startCrackle();
    timer = setInterval(tick, 25);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.6, ctx.currentTime, 0.8);
    emit();
  },
  stop() {
    if (!ctx || !enabled) return;
    enabled = false;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    const c = crackle;
    setTimeout(() => {
      clearInterval(timer);
      c?.stop();
    }, 900);
    emit();
  },
  toggle() {
    return enabled ? this.stop() : this.start();
  },
  // Scroll opens the "tape" filter: muffled on the cover, bright at the wall.
  setBrightness(p) {
    if (!ctx) return;
    tone.frequency.setTargetAtTime(1200 + p * 2000, ctx.currentTime, 0.3);
  },

  // ---- effects (only when sound is on) ----
  flip() {
    if (!enabled) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(0.5);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(500, t);
    f.frequency.exponentialRampToValueAtTime(3200, t + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + 0.4);
  },
  scratch() {
    if (!enabled) return;
    noiseHit(ctx.currentTime, { freq: 2600 + Math.random() * 1600, q: 2, gain: 0.05, dur: 0.06, out: master });
  },
  tap() {
    if (!enabled) return;
    const t = ctx.currentTime;
    keys(84 + Math.floor(Math.random() * 3) * 2, t, 0.05, 0.08, master);
  },
  pin() {
    if (!enabled) return;
    const t = ctx.currentTime;
    [72, 76, 79, 84].forEach((n, i) => keys(n, t + i * 0.07, 0.25, 0.1, master));
  },
};
