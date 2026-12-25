// Pengetős, fúvós, vonós és ütős hangszerek a helyszínek zenéihez (content/sounds/songs/).
// t: mikor (másodperc), m: hangmagasság (MIDI), d: hossz, v: erő, side: balra-jobbra (-1–1)
import { hash } from '../core/math.js';
import { bell, hit } from './instruments.js';
import { sound } from './state.js';
import { envelope, filter, noise1s, noiseBuf, noteHz, osc } from './synth.js';

const sides = new WeakMap(); // hangmotoronként a már elkészített irányok

export function toSide(side) {
  if (!side) return sound.music;
  const { ctx } = sound;
  if (!sides.has(ctx)) sides.set(ctx, new Map());
  const made = sides.get(ctx);
  if (!made.has(side)) {
    const panner = ctx.createStereoPanner();
    panner.pan.value = side;
    panner.connect(sound.music);
    made.set(side, panner);
  }
  return made.get(side);
}

// Zaj egy szűrőn át; attack: mennyi idő alatt éri el a teljes erejét
export function noise(t, d, v, type, freq, q = 0.8, { attack = 0.002, to } = {}) {
  noiseBuf();
  const source = sound.ctx.createBufferSource();
  source.buffer = noise1s;
  source.loop = true;
  source.connect(filter(type, freq, q, envelope(t, v, attack, 0, d, to)));
  source.start(t, Math.random() * 0.5);
  source.stop(t + attack + d + 0.02);
}

const vibrato = (t, e, rate, cents, after = 0) => {
  const lfo = sound.ctx.createOscillator(),
    depth = sound.ctx.createGain();
  lfo.frequency.value = rate;
  depth.gain.setValueAtTime(0, t + after);
  depth.gain.linearRampToValueAtTime(cents, t + after + 0.35);
  lfo.connect(depth);
  lfo.start(t);
  lfo.stop(e);
  return depth;
};

/* ---------- pengetett húr: egy rövid zaj, amely körbejár a húron, és közben tompul ---------- */
const plucked = new Map();

function pluckedString(m, bright, decay) {
  const rate = sound.ctx.sampleRate,
    id = [m, bright, decay, rate].join();
  if (plucked.has(id)) return plucked.get(id);
  const period = Math.max(2, Math.round(rate / noteHz(m) - 0.5)),
    buffer = sound.ctx.createBuffer(1, Math.floor(rate * 2.6), rate),
    a = buffer.getChannelData(0);
  let last = 0,
    sum = 0;
  for (let i = 0; i < period; i++) {
    last += (hash(i, m, 7) * 2 - 1 - last) * bright;
    a[i] = last;
    sum += last;
  }
  for (let i = 0; i < period; i++) a[i] -= sum / period;
  for (let i = period; i < a.length; i++)
    a[i] = decay * 0.5 * (a[i - period] + a[i - period - 1 < 0 ? 0 : i - period - 1]);
  const loudest = a.reduce((max, x) => Math.max(max, Math.abs(x)), 0) || 1;
  for (let i = 0; i < a.length; i++) a[i] /= loudest;
  // a húr hossza egész számú minta, a maradékot a lejátszás sebessége hozza helyre
  plucked.set(id, { buffer, speed: (noteHz(m) * (period + 0.5)) / rate });
  return plucked.get(id);
}

export function pluck(t, m, v, { bright = 0.5, decay = 0.996, d = 2.2, side = 0, to = toSide(side) } = {}) {
  const { buffer, speed } = pluckedString(m, bright, decay),
    source = sound.ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = speed;
  source.connect(envelope(t, v, 0.001, d * 0.6, d * 0.4, to));
  source.start(t);
  source.stop(t + d + 0.05);
}

/* ---------- fa és üveg ---------- */
export function marimba(t, m, v, side = 0) {
  const f = noteHz(m),
    d = 0.75 - Math.min(0.45, (m - 40) * 0.012),
    to = toSide(side);
  osc('sine', f, t, t + d, envelope(t, v * 1.7, 0.002, 0, d, to));
  osc('sine', f * 3.93, t, t + 0.12, envelope(t, v * 0.55, 0.001, 0, 0.1, to));
  hit(t, 1, 1, 0.03, 0, v * 0.3, 1800);
}

// ércdoboz, jeges csengő
export function celesta(t, m, v, d = 1.6) {
  bell(t, noteHz(m), d, v, 4.01, 0.9);
  osc('sine', noteHz(m + 12), t, t + d * 0.5, envelope(t, v * 0.3, 0.002, 0, d * 0.5, sound.chorus));
}

/* ---------- fúvósok ---------- */
export function flute(t, m, d, v, side = 0) {
  const f = noteHz(m),
    e = t + d + 0.25,
    to = envelope(t, v, 0.07, Math.max(0.05, d - 0.1), 0.2, toSide(side)),
    wobble = vibrato(t, e, 4.8, 14, 0.2);
  for (const [type, k, level] of [
    ['sine', 1, 1],
    ['triangle', 2, 0.16],
    ['sine', 3, 0.05],
  ]) {
    const part = sound.ctx.createGain();
    part.gain.value = level;
    part.connect(to);
    wobble.connect(osc(type, f * k, t, e, part).detune);
  }
  noise(t, d + 0.1, v * 0.5, 'bandpass', f * 2, 5, { attack: 0.05, to: toSide(side) });
}

// füttyszó; from: erről a hangról csúszik rá
export function whistle(t, m, d, v, from = m) {
  const e = t + d + 0.3,
    to = envelope(t, v, 0.05, Math.max(0.05, d - 0.08), 0.22),
    o = osc('sine', noteHz(m), t, e, to);
  o.frequency.setValueAtTime(noteHz(from), t);
  o.frequency.exponentialRampToValueAtTime(noteHz(m), t + 0.07);
  vibrato(t, e, 5.8, 22, 0.22).connect(o.detune);
  osc('sine', noteHz(m + 12), t + 0.05, e, envelope(t + 0.05, v * 0.07, 0.05, Math.max(0.02, d - 0.1), 0.2));
  noise(t, d, v * 0.16, 'bandpass', noteHz(m) * 1.5, 3, { attack: 0.04 });
}

// rézfúvós: lökés után fényesedik ki; ms: több hang is lehet
export function brass(t, ms, d, v, { bright = 1500, attack = 0.07, side = 0 } = {}) {
  const e = t + d + 0.3,
    f = filter('lowpass', 300, 1.2, envelope(t, v, attack, Math.max(0.03, d - attack), 0.22, toSide(side)));
  f.frequency.setValueAtTime(260, t);
  f.frequency.exponentialRampToValueAtTime(bright, t + attack * 1.6);
  f.frequency.exponentialRampToValueAtTime(bright * 0.6, t + attack * 1.6 + d * 0.6);
  const wobble = vibrato(t, e, 5.2, 9, 0.3);
  for (const m of [ms].flat()) for (const x of [-6, 6]) wobble.connect(osc('sawtooth', noteHz(m), t, e, f, x).detune);
}

/* ---------- vonós, orgona ---------- */
export function cello(t, m, d, v, side = 0) {
  const e = t + d + 0.35,
    to = envelope(t, v, Math.min(0.14, d * 0.3), Math.max(0.05, d * 0.8), 0.28, toSide(side)),
    wobble = vibrato(t, e, 5.3, 13, 0.18),
    body = sound.ctx.createGain();
  for (const [f, q, level] of [
    [240, 1.6, 1],
    [520, 2, 0.8],
    [1250, 2.4, 0.45],
  ]) {
    const w = sound.ctx.createGain();
    w.gain.value = level * 1.5;
    w.connect(to);
    body.connect(filter('bandpass', f, q, w));
  }
  for (const x of [-4, 5]) wobble.connect(osc('sawtooth', noteHz(m), t, e, body, x).detune);
}

// rövid, vonóval ütött hang
export function spiccato(t, m, v, side = 0) {
  const f = filter('lowpass', 1900, 1, envelope(t, v * 1.5, 0.006, 0.05, 0.11, toSide(side)));
  for (const x of [-7, 7]) osc('sawtooth', noteHz(m), t, t + 0.2, f, x);
}

const PIPES = [0, 1, 0.62, 0.3, 0.36, 0.05, 0.16, 0.02, 0.14]; // az orgonasípok aránya
const pipes = new WeakMap();

export function organ(t, ms, d, v) {
  const { ctx } = sound;
  if (!pipes.has(ctx)) pipes.set(ctx, ctx.createPeriodicWave(new Float32Array(PIPES.length), new Float32Array(PIPES)));
  const to = envelope(t, v, 0.09, d, 0.4, sound.chorus);
  for (const m of ms)
    for (const x of [-3, 4]) osc('sine', noteHz(m), t, t + d + 0.5, to, x).setPeriodicWave(pipes.get(ctx));
}

/* ---------- ütősök ---------- */
export const taiko = (t, v, low = 1) => {
  hit(t, 128 * low, 46 * low, 0.75, v, v * 0.16, 700, 'lowpass');
  hit(t, 1, 1, 0.05, 0, v * 0.12, 2400);
};
export const shaker = (t, v) => hit(t, 1, 1, 0.07, 0, v * 1.4, 6800, 'highpass');
export const rim = (t, v) => {
  hit(t, 1750, 1500, 0.035, v * 0.5, v * 0.5, 2600);
};
export const timpani = (t, m, v) => {
  const f = noteHz(m);
  hit(t, f * 1.12, f, 1.1, v, v * 0.2, 420, 'lowpass');
  hit(t, f * 1.5, f * 1.5, 0.5, v * 0.3, 0);
};
// csákány a kövön: éles koppanás, rövid fémes csengéssel
export const pickaxe = (t, v, side = 0, to = toSide(side)) => {
  noise(t, 0.045, v * 0.9, 'highpass', 2600, 0.7, { to });
  bell(t, 2140, 0.32, v * 0.1, 1.53, 2.2, to);
  osc('sine', 330, t, t + 0.07, envelope(t, v * 0.32, 0.001, 0, 0.06, to));
};
// kalapács az üllőn
export const anvil = (t, v, to = sound.chorus) => {
  bell(t, 1187, 1.1, v * 0.14, 1.41, 2.6, to);
  bell(t, 2731, 0.55, v * 0.07, 1.27, 2, to);
  noise(t, 0.045, v * 0.5, 'highpass', 4200, 0.8, { to });
};
// két vas összeverődik
export const clank = (t, v, f = 520, side = 0, to = toSide(side)) => {
  bell(t, f, 0.22, v * 0.32, 1.73, 4.5, to);
  noise(t, 0.07, v * 0.7, 'bandpass', f * 4.2, 2.5, { to });
};
export const steam = (t, d, v, side = 0, to = toSide(side)) =>
  noise(t, d, v, 'bandpass', 4300, 0.7, { attack: 0.03, to });
