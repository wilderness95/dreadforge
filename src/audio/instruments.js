// Hangszerek: basszus, vonósok, kórus, dallam, gitár, harang, dobok.
import { sound } from './state.js';
import { envelope, filter, noise1s, noiseBuf, noteHz, osc } from './synth.js';

export function bass(t, m, d, v, ac) {
  const e = t + d + 0.1,
    g0 = envelope(t, v, 0.004, d * 0.45, d * 0.55),
    f = filter('lowpass', 200, 7, g0),
    h = noteHz(m);
  f.frequency.setValueAtTime(ac ? 2300 : 1300, t);
  f.frequency.exponentialRampToValueAtTime(190, t + d * 0.8);
  osc('sawtooth', h, t, e, f, -7);
  osc('sawtooth', h, t, e, f, 8);
  const s = sound.ctx.createGain();
  s.gain.value = 0.9;
  s.connect(g0);
  osc('sine', h < 62 ? h * 2 : h, t, e, s);
}

export function strings(t, ms, d, v, br = 1500) {
  const at = Math.min(0.5, d * 0.25),
    g0 = envelope(t, v, at, d - at, 0.5, sound.chorus),
    f = filter('lowpass', 500, 0.8, g0);
  f.frequency.setValueAtTime(420, t);
  f.frequency.linearRampToValueAtTime(br, t + d * 0.6);
  f.frequency.linearRampToValueAtTime(500, t + d + 0.4);
  for (const m of ms) for (const x of [-11, 9]) osc('sawtooth', noteHz(m), t, t + d + 0.55, f, x);
}

// A kórus magánhangzói: [frekvencia, élesség, erő]
export const VOWELS = {
  a: [
    [650, 7, 1],
    [1080, 9, 0.55],
    [2650, 11, 0.26],
  ],
  o: [
    [400, 5, 1],
    [760, 8, 0.5],
    [2400, 11, 0.1],
  ],
  u: [
    [310, 5, 1],
    [820, 9, 0.2],
    [2250, 11, 0.05],
  ],
};

export function choir(t, ms, d, v, vowel = 'a') {
  const rise = Math.min(0.45, d * 0.35),
    g0 = envelope(t, v, rise, Math.max(0.05, d - rise), 0.6, sound.chorus),
    e = t + d + 0.65,
    b = sound.ctx.createGain();
  b.gain.value = 1;
  for (const [f, q, a] of VOWELS[vowel]) {
    const w = sound.ctx.createGain();
    w.gain.value = a * 2.6;
    w.connect(g0);
    b.connect(filter('bandpass', f, q, w));
  }
  const lf = sound.ctx.createOscillator(),
    lg = sound.ctx.createGain();
  lf.frequency.value = 5.1;
  lg.gain.value = 9;
  lf.connect(lg);
  lf.start(t);
  lf.stop(e);
  for (const m of ms) for (const x of [-9, 7]) lg.connect(osc('sawtooth', noteHz(m), t, e, b, x).detune);
}

export function lead(t, m, d, v) {
  const g0 = envelope(t, v, 0.03, d * 0.7, 0.35, sound.chorus),
    e = t + d + 0.4,
    f = filter('lowpass', 2600, 2, g0),
    lf = sound.ctx.createOscillator(),
    lg = sound.ctx.createGain();
  lf.frequency.value = 5.6;
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(14, t + Math.min(0.5, d));
  lf.connect(lg);
  lf.start(t);
  lf.stop(e);
  for (const [ty, o, x] of [
    ['sawtooth', 0, -6],
    ['square', 0, 6],
    ['sawtooth', -12, 0],
  ])
    lg.connect(osc(ty, noteHz(m + o), t, e, f, x).detune);
}

export function guitar(t, m, d, v) {
  const g0 = envelope(t, v, 0.003, d * 0.5, d * 0.4, sound.distortion),
    e = t + d;
  for (const [o, x] of [
    [0, -5],
    [0, 6],
    [7, 2],
    [12, -3],
  ])
    osc('sawtooth', noteHz(m + o), t, e, g0, x);
}

export function bell(t, f, d, v, ra, ix, to = sound.chorus) {
  const c = sound.ctx.createOscillator(),
    m = sound.ctx.createOscillator(),
    mg = sound.ctx.createGain(),
    q = envelope(t, v, 0.002, 0, d, to);
  c.frequency.value = f;
  m.frequency.value = f * ra;
  mg.gain.setValueAtTime(f * ix, t);
  mg.gain.exponentialRampToValueAtTime(f * ix * 0.06, t + d * 0.7);
  m.connect(mg).connect(c.frequency);
  c.connect(q);
  c.start(t);
  m.start(t);
  c.stop(t + d + 0.05);
  m.stop(t + d + 0.05);
}

export function hit(t, a, b, d, v, nz, fr, ty = 'bandpass', q0 = 0.8) {
  if (v > 0.001) {
    const q = envelope(t, v, 0.002, 0, d),
      o = osc('sine', a, t, t + d, q);
    o.frequency.setValueAtTime(a, t);
    o.frequency.exponentialRampToValueAtTime(b, t + d * 0.55);
  }
  if (nz && noiseBuf()) {
    const s = sound.ctx.createBufferSource(),
      q = envelope(t, nz, 0.001, 0, d * 0.75);
    s.buffer = noise1s;
    s.loop = true;
    s.connect(filter(ty, fr, q0, q));
    s.start(t, Math.random() * 0.5);
    s.stop(t + d);
  }
}

export const DRUMS = {
  k: (t, v = 1) => hit(t, 155, 41, 0.3, 0.95 * v, 0.22 * v, 2600, 'lowpass'),
  s: (t, v = 1) => {
    hit(t, 215, 150, 0.16, 0.34 * v, 0.62 * v, 2100, 'bandpass', 0.5);
    hit(t, 1, 1, 0.22, 0, 0.26 * v, 5200, 'highpass');
  },
  t: (t, i, v = 1) => hit(t, [92, 122, 168][i] * 1.55, [92, 122, 168][i] * 0.78, 0.46, 0.62 * v, 0.17 * v, 900),
  h: (t, v = 1) => hit(t, 1, 1, 0.055, 0, 0.3 * v, 8200, 'highpass'),
  o: (t, v = 1) => hit(t, 1, 1, 0.26, 0, 0.2 * v, 7000, 'highpass'),
  m: (t, v = 1) => {
    bell(t, 372, 0.55, 0.15 * v, 1.414, 5.5);
    bell(t, 911, 0.28, 0.07 * v, 2.76, 4);
    hit(t, 1, 1, 0.12, 0, 0.24 * v, 3400);
  },
  g: (t, v = 1) => {
    bell(t, 57, 4.2, 0.3 * v, 1.47, 3.6);
    bell(t, 171, 3.2, 0.1 * v, 2.33, 2.6);
    hit(t, 1, 1, 1.6, 0, 0.1 * v, 2600);
  },
};
