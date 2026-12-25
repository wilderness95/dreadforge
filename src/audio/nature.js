// A környezet hangjai a helyszínekhez (content/sounds/places/). Mindegyik: (t: mikor, v: erő, to: hová szól).
import { anvil, clank, noise, pickaxe, steam } from './acoustic.js';
import { bell } from './instruments.js';
import { sound } from './state.js';
import { envelope, filter, osc } from './synth.js';
import { rnd } from '../core/math.js';

// Egy hang, amely egyik magasságról a másikra csúszik.
function glide(t, type, from, to, d, v, out, attack = 0.004) {
  const o = osc(type, from, t, t + d + attack, envelope(t, v, attack, 0, d, out));
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  return o;
}

const times = (count, play) => {
  for (let i = 0; i < count; i++) play(i);
};

/* ---------- víz, tűz, kő, fa ---------- */
export function drip(t, v, to) {
  const f = rnd(620, 1300);
  glide(t, 'sine', f, f * 1.7, 0.07, v, to);
  glide(t + 0.05, 'sine', f * 1.35, f * 2.1, 0.05, v * 0.4, to);
}

export function pebbles(t, v, to) {
  let at = t;
  times(3 + rnd(6), (i) => {
    noise(at, 0.03, v * rnd(0.4, 1), 'bandpass', rnd(900, 2600), 3, { to });
    glide(at, 'sine', rnd(260, 480), 180, 0.04, v * 0.4, to);
    at += 0.05 + rnd(0.16) / (1 + i * 0.2);
  });
}

// faácsolat nyikorog
export function creak(t, v, to) {
  const d = rnd(0.5, 1.1),
    f = filter('bandpass', rnd(500, 900), 5, envelope(t, v * 1.6, d * 0.3, d * 0.3, d * 0.4, to)),
    o = osc('sawtooth', 40, t, t + d, f),
    low = rnd(34, 58);
  times(9, (i) => o.frequency.linearRampToValueAtTime(low * rnd(0.75, 1.45), t + (d * (i + 1)) / 9));
}

export function crackle(t, v, to) {
  let at = t;
  times(2 + rnd(7), () => {
    noise(at, rnd(0.006, 0.03), v * rnd(0.3, 1), 'bandpass', rnd(1400, 5200), 1.4, { attack: 0.001, to });
    at += rnd(0.02, 0.19);
  });
}

export function rumble(t, v, to) {
  const d = rnd(2.5, 4.5);
  noise(t, d, v, 'lowpass', rnd(90, 150), 0.6, { attack: 0.7, to });
}

/* ---------- munka, vas ---------- */
// egy csákányos néhányat csap, szabálytalan ütemben
export function digging(t, v, to) {
  let at = t;
  times(3 + rnd(4), () => {
    pickaxe(at, v * rnd(0.7, 1), 0, to);
    at += rnd(0.62, 0.82);
  });
}

export function hammering(t, v, to) {
  times(3 + rnd(3), (i) => anvil(t + i * 0.58 + rnd(0.03), v * (i % 2 ? 0.55 : 1), to));
}

export function chains(t, v, to) {
  let at = t;
  times(5 + rnd(6), () => {
    clank(at, v * rnd(0.3, 0.9), rnd(760, 1300), 0, to);
    at += rnd(0.05, 0.16);
  });
}

// terhelt vaslemez vagy cső nyög
export function groan(t, v, to) {
  const d = rnd(1.4, 2.6),
    f = rnd(58, 92),
    body = filter('bandpass', f * 4, 4, envelope(t, v * 1.3, d * 0.35, d * 0.2, d * 0.45, to));
  for (const k of [1, 1.41, 2.13]) {
    const o = osc('sawtooth', f * k, t, t + d, body);
    o.frequency.linearRampToValueAtTime(f * k * rnd(0.82, 0.94), t + d * 0.6);
    o.frequency.linearRampToValueAtTime(f * k * rnd(0.98, 1.08), t + d);
  }
}

export const vent = (t, v, to) => steam(t, rnd(0.7, 1.8), v, 0, to);

// nagy pörölyt ejtenek valahol lent
export function press(t, v, to) {
  glide(t, 'sine', 92, 34, 0.5, v * 1.5, to);
  noise(t, 0.3, v * 0.7, 'lowpass', 520, 0.8, { to });
  clank(t + 0.02, v * 0.5, 310, 0, to);
}

export function toll(t, v, to) {
  bell(t, 131, 5, v, 2.4, 1.6, to);
  bell(t, 311, 3, v * 0.3, 1.5, 1.2, to);
}

// páncélos csizmák a folyosón
export function patrol(t, v, to) {
  times(6 + rnd(5), (i) => {
    const at = t + i * 0.47 + rnd(0.02);
    glide(at, 'sine', 120, 62, 0.08, v * (i % 2 ? 0.8 : 1), to);
    noise(at, 0.06, v * 0.45, 'bandpass', 1500, 1, { to });
    if (i % 2) clank(at + 0.03, v * 0.18, 980, 0, to);
  });
}

/* ---------- állatok ---------- */
export function frog(t, v, to) {
  const f = rnd(150, 330),
    calls = 1 + Math.floor(rnd(3));
  times(calls, (c) => {
    const start = t + c * rnd(0.34, 0.5),
      body = filter('bandpass', f * 3.2, 4, to);
    times(5 + rnd(4), (i) =>
      glide(start + i * 0.026, 'sawtooth', f * (1 + i * 0.02), f * 0.92, 0.024, v * 1.5, body, 0.003),
    );
  });
}

export function crickets(t, v, to) {
  const f = rnd(3900, 4900);
  times(3 + rnd(4), (c) =>
    times(3, (i) =>
      osc(
        'sine',
        f,
        t + c * 0.3 + i * 0.034,
        t + c * 0.3 + i * 0.034 + 0.03,
        envelope(t + c * 0.3 + i * 0.034, v, 0.006, 0.008, 0.014, to),
      ),
    ),
  );
}

// éjjeli madár: két elnyújtott, eső hang
export function owl(t, v, to) {
  const f = rnd(330, 430);
  for (const [at, d] of [
    [0, 0.22],
    [0.42, 0.16],
    [0.62, 0.62],
  ])
    glide(t + at, 'sine', f * 1.04, f * 0.9, d, v, to, 0.06);
}

export function hawk(t, v, to) {
  const d = rnd(0.8, 1.2),
    o = osc('sawtooth', 2300, t, t + d, filter('bandpass', 2500, 5, envelope(t, v, 0.05, d * 0.35, d * 0.6, to)));
  o.frequency.setValueAtTime(1900, t);
  o.frequency.linearRampToValueAtTime(2650, t + 0.12);
  o.frequency.exponentialRampToValueAtTime(1450, t + d);
}

export function crow(t, v, to) {
  times(2 + rnd(2), (i) => {
    const at = t + i * rnd(0.36, 0.44),
      mouth = filter('bandpass', 1250, 2.4, envelope(at, v * 1.4, 0.03, 0.09, 0.12, to));
    for (const f of [410, 437])
      osc('sawtooth', f, at, at + 0.26, mouth).frequency.linearRampToValueAtTime(f * 0.8, at + 0.26);
  });
}

export function wolf(t, v, to) {
  const f = rnd(300, 380),
    d = rnd(2.4, 3.6),
    voice = filter('lowpass', 1100, 1, envelope(t, v, 0.5, d * 0.45, d * 0.45, to));
  for (const [type, k] of [
    ['sine', 1],
    ['triangle', 2],
  ]) {
    const o = osc(type, f * k, t, t + d + 0.4, voice);
    o.frequency.setValueAtTime(f * k * 0.7, t);
    o.frequency.exponentialRampToValueAtTime(f * k * 1.35, t + 0.7);
    o.frequency.linearRampToValueAtTime(f * k * 1.28, t + d * 0.65);
    o.frequency.exponentialRampToValueAtTime(f * k * 0.8, t + d + 0.3);
  }
}

export function bats(t, v, to) {
  let at = t;
  times(5 + rnd(8), () => {
    glide(at, 'sine', rnd(5200, 7200), rnd(3600, 4600), 0.03, v, to);
    at += rnd(0.04, 0.14);
  });
}

/* ---------- szél ---------- */
export function gust(t, v, to) {
  const d = rnd(3, 6),
    f = rnd(320, 620),
    source = sound.ctx.createBufferSource(),
    band = filter('bandpass', f, 2.2, envelope(t, v * 2, d * 0.45, d * 0.05, d * 0.5, to));
  noise(t, d * 0.6, v * 0.35, 'highpass', 2600, 0.6, { attack: d * 0.4, to });
  source.buffer = windBuffer();
  source.loop = true;
  source.connect(band);
  band.frequency.setValueAtTime(f, t);
  band.frequency.linearRampToValueAtTime(f * rnd(1.6, 2.3), t + d * 0.5);
  band.frequency.linearRampToValueAtTime(f * 0.8, t + d);
  source.start(t, rnd(3));
  source.stop(t + d + 0.1);
}

// Hosszabb zaj a folyamatos hangokhoz: egy másodpercnyi hurok kihallatszana.
const winds = new Map();
export function windBuffer() {
  const { ctx } = sound,
    rate = ctx.sampleRate;
  if (!winds.has(rate)) {
    const length = rate * 6,
      fade = rate / 2,
      buffer = ctx.createBuffer(2, length, rate);
    for (let side = 0; side < 2; side++) {
      const a = buffer.getChannelData(side);
      for (let i = 0; i < length; i++) a[i] = Math.random() * 2 - 1;
      // a vége átúszik az elejébe
      for (let i = 0; i < fade; i++) {
        const k = i / fade;
        a[length - fade + i] = a[length - fade + i] * Math.sqrt(1 - k) + a[i] * Math.sqrt(k);
      }
    }
    winds.set(rate, buffer);
  }
  return winds.get(rate);
}
