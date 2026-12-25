// Hangeffektek. Mind szintetizált, nincs hozzájuk hangfájl.
import { hiss, tone } from '../../src/audio/synth.js';

export const SFX = {
  shot() {
    hiss(0.32, 0.9, 3200);
    tone('square', 150, 38, 0.2, 0.35);
    setTimeout(() => hiss(0.05, 0.25, 4200, 'highpass'), 260);
  },
  pistol() {
    hiss(0.16, 0.75, 4400);
    tone('square', 260, 60, 0.1, 0.26);
  },
  burst() {
    hiss(0.12, 0.62, 2700);
    tone('square', 190, 52, 0.08, 0.26);
    tone('triangle', 1300, 700, 0.03, 0.08);
  },
  draw() {
    hiss(0.04, 0.3, 3800, 'highpass');
    setTimeout(() => tone('square', 700, 420, 0.04, 0.08), 90);
  },
  swing() {
    hiss(0.16, 0.3, 1500);
  },
  thud() {
    hiss(0.1, 0.8, 420);
    tone('sine', 130, 45, 0.16, 0.7);
    tone('square', 420, 180, 0.05, 0.1);
  },
  eshot() {
    hiss(0.2, 0.45, 2000);
    tone('square', 240, 70, 0.13, 0.16);
  },
  clang() {
    tone('square', 900, 480, 0.12, 0.08);
    tone('triangle', 1400, 900, 0.2, 0.1);
  },
  step() {
    hiss(0.05, 0.1, 500);
  },
  hurt() {
    tone('sawtooth', 210, 80, 0.25, 0.25);
  },
  boom() {
    hiss(0.9, 1.1, 1400);
    tone('sine', 90, 24, 0.8, 0.8);
  },
  pick() {
    tone('triangle', 520, 780, 0.14, 0.2);
    setTimeout(() => tone('triangle', 780, 1040, 0.2, 0.2), 90);
  },
  drink() {
    for (const i of [0, 1, 2]) setTimeout(() => tone('sine', 190 + i * 30, 330 + i * 30, 0.09, 0.2), i * 110);
  },
  // a Vasdongó szárnya; v: 0 lebeg, 1 teljes sebesség
  buzz(v) {
    tone('sawtooth', 105 + v * 45, 98 + v * 45, 0.12, 0.05);
  },
  gate() {
    hiss(0.7, 0.3, 700);
    tone('sawtooth', 70, 45, 0.7, 0.2);
  },
  grab() {
    hiss(0.08, 0.25, 900);
  },
  alert() {
    tone('square', 330, 440, 0.12, 0.1);
  },
  // sugárhíd, sugárkapu kigyullad
  beamOn() {
    tone('sawtooth', 60, 220, 0.45, 0.16);
    tone('sine', 180, 660, 0.4, 0.22);
    hiss(0.3, 0.16, 3600, 'highpass');
  },
  beamOff() {
    tone('sawtooth', 220, 48, 0.4, 0.15);
    tone('sine', 560, 110, 0.35, 0.2);
  },
  zap() {
    hiss(0.12, 0.45, 5200, 'highpass');
    tone('square', 1300, 160, 0.14, 0.12);
  },
  splash() {
    hiss(0.55, 0.5, 1700);
    hiss(0.35, 0.2, 5200, 'highpass');
  },
  secret() {
    [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone('triangle', f, f, 0.32, 0.2), 120 + i * 130));
  },
  squeal() {
    tone('sawtooth', 900, 240, 0.2, 0.12);
  },
};
