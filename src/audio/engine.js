// A hangok útja: a zene, az effektek és a háttérhangok csatornája, a visszhangok, a kórus, a torzító, a főhangerő.
import { startAmbience } from './ambience.js';
import { startTrack } from './recorded-track.js';
import { sequence } from './sequencer.js';
import { sound } from './state.js';
import { applyVolume } from './volume.js';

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
  buildChannels();
  setInterval(sequence, 50);
  startAmbience();
  startTrack();
}

const gain = (value) => {
  const node = sound.ctx.createGain();
  node.gain.value = value;
  return node;
};
const equalizer = (type, frequency, boost = 0) => {
  const node = sound.ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.gain.value = boost;
  return node;
};

// Egy terem visszhangja: elhaló zaj. dark: mennyire tompa (0–1, a kisebb a tompább)
function reverb(seconds, dark, fall) {
  const { ctx } = sound,
    length = Math.floor(ctx.sampleRate * seconds),
    buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const a = buffer.getChannelData(side);
    let last = 0;
    for (let i = 0; i < length; i++) {
      last += (Math.random() * 2 - 1 - last) * dark;
      a[i] = last * (1 - i / length) ** fall;
    }
  }
  const node = ctx.createConvolver();
  node.buffer = buffer;
  return node;
}

// Visszaverődés: ugyanaz újra és újra, egyre tompábban
function echo(delay, feedback, tone, wet) {
  const line = sound.ctx.createDelay(1),
    dampen = equalizer('lowpass', tone);
  line.delayTime.value = delay;
  line.connect(dampen).connect(gain(feedback)).connect(line);
  dampen.connect(wet).connect(sound.master);
  return line;
}

export function buildChannels() {
  const { ctx } = sound;
  sound.master = gain(1);
  sound.master.connect(ctx.destination);
  buildMusic();
  buildEffects();
  applyVolume();
}

function buildMusic() {
  const { ctx } = sound;
  sound.music = gain(1);
  sound.muffle = equalizer('lowpass', 20000); // fedezékben tompább
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -17;
  glue.ratio.value = 3.5;
  glue.attack.value = 0.006;
  glue.release.value = 0.16;
  sound.trim = gain(1);
  sound.music.connect(sound.trim).connect(sound.muffle);
  sound.muffle
    .connect(equalizer('highshelf', 1700, 4))
    .connect(glue)
    .connect(sound.master);
  sound.muffle
    .connect(reverb(2.6, 0.35, 3.2))
    .connect(gain(0.55))
    .connect(sound.master);
  sound.muffle.connect(echo(0.31, 0.42, 1100, gain(0.3)));

  sound.chorus = gain(1);
  sound.chorus.connect(sound.music);
  for (const [delay, speed] of [
    [0.017, 0.43],
    [0.026, 0.31],
  ]) {
    const line = ctx.createDelay(0.1),
      sway = ctx.createOscillator();
    line.delayTime.value = delay;
    sway.frequency.value = speed;
    sway.connect(gain(0.0032)).connect(line.delayTime);
    sway.start();
    sound.chorus.connect(line).connect(gain(0.55)).connect(sound.music);
  }

  sound.distortion = ctx.createWaveShaper();
  sound.distortion.curve = Float32Array.from({ length: 1024 }, (_, i) => {
    const x = i / 511.5 - 1;
    return Math.tanh(x * 9) * 0.8 + Math.tanh(x * 2) * 0.2;
  });
  sound.distortion
    .connect(equalizer('lowpass', 3800))
    .connect(equalizer('highpass', 95))
    .connect(gain(0.17))
    .connect(sound.music);
}

// Az effektek és a háttérhangok ugyanabban a teremben szólnak. A visszhang erejét az ambience.js állítja.
function buildEffects() {
  sound.effects = gain(1);
  sound.ambience = gain(0);
  sound.hall = gain(0); // csarnok, barlang
  sound.slap = gain(0); // szemközti sziklafal
  const hall = reverb(3.2, 0.22, 3.6),
    slap = echo(0.36, 0.38, 1300, sound.slap);
  hall.connect(sound.hall).connect(sound.master);
  for (const channel of [sound.effects, sound.ambience]) {
    channel.connect(sound.master);
    channel.connect(hall);
    channel.connect(slap);
  }
}
