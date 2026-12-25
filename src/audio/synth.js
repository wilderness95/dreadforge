// Hangszintézis alapelemei.
import { sound } from './state.js';
import { rnd } from '../core/math.js';

export const noteHz = (m) => 440 * 2 ** ((m - 69) / 12);

export const envelope = (t, v, at, hold, rel, to) => {
  const q = sound.ctx.createGain();
  q.gain.setValueAtTime(0.0001, t);
  q.gain.linearRampToValueAtTime(v, t + at);
  q.gain.setValueAtTime(v, t + at + hold);
  q.gain.exponentialRampToValueAtTime(0.0001, t + at + hold + rel);
  q.connect(to || sound.music);
  return q;
};

export const osc = (ty, f, t, e, to, det = 0) => {
  const o = sound.ctx.createOscillator();
  o.type = ty;
  o.frequency.value = f;
  o.detune.value = det;
  o.connect(to);
  o.start(t);
  o.stop(e + 0.05);
  return o;
};

export const filter = (ty, f, q, to) => {
  const o = sound.ctx.createBiquadFilter();
  o.type = ty;
  o.frequency.value = f;
  o.Q.value = q;
  o.connect(to);
  return o;
};

export let noise1s;

export const noiseBuf = () => {
  if (!noise1s) {
    noise1s = sound.ctx.createBuffer(1, sound.ctx.sampleRate, sound.ctx.sampleRate);
    const a = noise1s.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  return noise1s;
};

// Az effektek két alaphangja. after: ennyi másodperc múlva szóljon
export function tone(type, a, b, d, v, after = 0) {
  if (!sound.ctx || sound.muted) return;
  const t = sound.ctx.currentTime + after,
    o = sound.ctx.createOscillator(),
    q = sound.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(a, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(b, 20), t + d);
  q.gain.setValueAtTime(0.0001, t);
  q.gain.linearRampToValueAtTime(v, t + 0.008);
  q.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(q).connect(sound.effects);
  o.start(t);
  o.stop(t + d + 0.05);
}

export function hiss(d, v, fr, ty = 'lowpass', after = 0) {
  if (!sound.ctx || sound.muted) return;
  noiseBuf();
  const t = sound.ctx.currentTime + after,
    s = sound.ctx.createBufferSource(),
    f = sound.ctx.createBiquadFilter(),
    q = sound.ctx.createGain();
  s.buffer = noise1s;
  s.loop = true;
  f.type = ty;
  f.frequency.setValueAtTime(fr, t);
  f.frequency.exponentialRampToValueAtTime(fr / 5, t + d);
  q.gain.setValueAtTime(v, t);
  q.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(q).connect(sound.effects);
  s.start(t, rnd(0.5));
  s.stop(t + d);
}
