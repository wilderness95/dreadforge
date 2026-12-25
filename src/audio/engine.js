// A Web Audio lánc: főhangerő, zenecsatorna, visszhang, kórus, torzító.
import { startTrack } from './recorded-track.js';
import { sequence } from './sequencer.js';
import { sound } from './state.js';

export function startAudio() {
  if (sound.ctx) {
    sound.ctx.resume();
    return;
  }
  try {
    sound.ctx = new (window.AudioContext || webkitAudioContext)();
  } catch {
    return;
  }
  sound.master = sound.ctx.createGain();
  sound.master.gain.value = sound.muted ? 0 : 0.5;
  sound.master.connect(sound.ctx.destination);
  sound.music = sound.ctx.createGain();
  sound.music.gain.value = 0.74;
  const lp = sound.ctx.createBiquadFilter();
  lp.type = 'highshelf';
  lp.frequency.value = 1700;
  lp.gain.value = 4;
  const dl = sound.ctx.createDelay(1),
    fb = sound.ctx.createGain(),
    wet = sound.ctx.createGain(),
    dp = sound.ctx.createBiquadFilter();
  dl.delayTime.value = 0.31;
  fb.gain.value = 0.42;
  wet.gain.value = 0.3;
  dp.type = 'lowpass';
  dp.frequency.value = 1100;
  const cp0 = sound.ctx.createDynamicsCompressor();
  cp0.threshold.value = -17;
  cp0.ratio.value = 3.5;
  cp0.attack.value = 0.006;
  cp0.release.value = 0.16;
  cp0.connect(sound.master);
  sound.chorus = sound.ctx.createGain();
  sound.chorus.connect(sound.music);
  for (const [tm, rt2] of [
    [0.017, 0.43],
    [0.026, 0.31],
  ]) {
    const d = sound.ctx.createDelay(0.1),
      l = sound.ctx.createOscillator(),
      lg = sound.ctx.createGain(),
      w = sound.ctx.createGain();
    d.delayTime.value = tm;
    l.frequency.value = rt2;
    lg.gain.value = 0.0032;
    w.gain.value = 0.55;
    l.connect(lg).connect(d.delayTime);
    l.start();
    sound.chorus.connect(d).connect(w).connect(sound.music);
  }
  sound.distortion = sound.ctx.createWaveShaper();
  {
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      c[i] = Math.tanh(x * 9) * 0.8 + Math.tanh(x * 2) * 0.2;
    }
    sound.distortion.curve = c;
  }
  const dl2 = sound.ctx.createBiquadFilter(),
    dh = sound.ctx.createBiquadFilter(),
    dg2 = sound.ctx.createGain();
  dl2.type = 'lowpass';
  dl2.frequency.value = 3800;
  dh.type = 'highpass';
  dh.frequency.value = 95;
  dg2.gain.value = 0.17;
  sound.distortion.connect(dl2).connect(dh).connect(dg2).connect(sound.music);
  sound.music.connect(lp).connect(cp0);
  const cr = sound.ctx.createConvolver(),
    n0 = Math.floor(sound.ctx.sampleRate * 2.6),
    ib = sound.ctx.createBuffer(2, n0, sound.ctx.sampleRate),
    rv = sound.ctx.createGain();
  for (let c = 0; c < 2; c++) {
    const a = ib.getChannelData(c);
    let lpv = 0;
    for (let i = 0; i < n0; i++) {
      lpv += (Math.random() * 2 - 1 - lpv) * 0.35;
      a[i] = lpv * (1 - i / n0) ** 3.2;
    }
  }
  cr.buffer = ib;
  rv.gain.value = 0.55;
  sound.music.connect(cr).connect(rv).connect(sound.master);
  sound.music.connect(dl);
  dl.connect(dp).connect(fb).connect(dl);
  dp.connect(wet).connect(sound.master);
  setInterval(sequence, 50);
  startTrack();
}
