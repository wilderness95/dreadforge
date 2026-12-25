// Hangeffektek. Mind szintetizált, nincs hozzájuk hangfájl.
import { hiss, tone } from '../../src/audio/synth.js';

export const SFX = {
  shot() {
    hiss(0.32, 0.9, 3200);
    tone('square', 150, 38, 0.2, 0.35);
    setTimeout(() => hiss(0.05, 0.25, 4200, 'highpass'), 260);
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
  squeal() {
    tone('sawtooth', 900, 240, 0.2, 0.12);
  },
};
