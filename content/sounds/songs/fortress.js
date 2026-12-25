// Fellegvár: orgona, csembaló és dobpergés. C-moll.
import { brass, cello, organ, pluck, spiccato, timpani } from '../../../src/audio/acoustic.js';
import { DRUMS, bell, choir, hit, strings } from '../../../src/audio/instruments.js';
import { noteHz } from '../../../src/audio/synth.js';
import { beats, kit, notesAt, riffAt } from './kit.js';

const CHORDS = [
  [36, 51, 55, 60],
  [41, 53, 56, 60],
  [34, 53, 58, 62],
  [39, 51, 55, 58],
  [32, 51, 56, 60],
  [38, 50, 53, 56],
  [31, 50, 55, 59],
  [31, 50, 53, 59],
  [36, 51, 55, 60],
  [32, 51, 56, 60],
  [41, 53, 56, 60],
  [31, 50, 55, 59],
  [36, 51, 55, 60],
  [37, 53, 56, 61],
  [31, 50, 55, 59],
  [36, 51, 55, 60],
];

const MELODY = [
  [
    [0, 72, 6],
    [6, 74, 2],
    [8, 75, 7],
  ],
  [
    [0, 77, 4],
    [4, 75, 2],
    [6, 74, 2],
    [8, 72, 7],
  ],
  [
    [0, 74, 6],
    [6, 70, 2],
    [8, 77, 7],
  ],
  [
    [0, 75, 8],
    [8, 70, 7],
  ],
  [
    [0, 72, 6],
    [6, 75, 2],
    [8, 80, 7],
  ],
  [
    [0, 77, 6],
    [6, 74, 2],
    [8, 68, 7],
  ],
  [
    [0, 71, 8],
    [8, 74, 7],
  ],
  [
    [0, 77, 4],
    [4, 74, 4],
    [8, 71, 7],
  ],
  [
    [0, 72, 4],
    [4, 67, 4],
    [8, 75, 7],
  ],
  [
    [0, 75, 4],
    [4, 72, 4],
    [8, 68, 7],
  ],
  [
    [0, 77, 4],
    [4, 72, 4],
    [8, 80, 7],
  ],
  [
    [0, 79, 11],
    [12, 77, 3],
  ],
  [
    [0, 75, 6],
    [6, 74, 2],
    [8, 72, 7],
  ],
  [
    [0, 73, 8],
    [8, 77, 7],
  ],
  [
    [0, 74, 6],
    [6, 71, 2],
    [8, 67, 7],
  ],
  [[0, 72, 14]],
];

const MARCH = 'x..xx.x.x..xx.xx';
const snare = (t, v) => hit(t, 205, 160, 0.09, 0.16 * v, 0.42 * v, 2500, 'bandpass', 0.5);

export default {
  name: 'A trón árnyéka',
  loudness: 1.12,
  tempo: { explore: 92, fight: 116, boss: 112 },

  play(t, n, st, scene) {
    const i = n % 16,
      bar = Math.floor(n / 16) % 16,
      part = Math.floor(n / 256) % 3, // 0: orgona és csembaló, 1: cselló, 2: induló kórussal
      [root, ...chord] = CHORDS[bar];
    const boss = scene === 'boss';

    if (boss || scene === 'fight') {
      spiccato(t, [chord[0], chord[2], chord[1], chord[2]][i % 4] + 12, i % 4 ? 0.036 : 0.055, i % 2 ? 0.35 : -0.35);
      if (beats(MARCH, i)) snare(t, i % 8 === 4 || i % 8 === 0 ? 0.95 : 0.5);
      if (i === 0 || i === 8 || (i === 14 && bar % 2)) timpani(t, i === 8 ? chord[2] - 24 : root < 36 ? root + 12 : root, 0.42);
      if (i === 0) organ(t, chord, st * 14.5, 0.03);
      riffAt(t, i, st, root, boss ? '0.00..0.0.00.7.8' : '0..0..0.0..0....', { guitarV: boss ? 0.12 : 0, bassV: 0.13 });
      if (boss) {
        kit(t, i, { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' });
        if (i === 0 || i === 10) choir(t, [...chord, chord[0] + 12], st * (i ? 5 : 8), 0.062);
        if (i === 0 && bar % 8 === 0) DRUMS.g(t, 0.7);
      }
      for (const [, m, len] of notesAt(MELODY, bar, i)) brass(t, boss ? [m - 12, m - 24] : m - 12, len * st, 0.046, { bright: 2100 });
      return;
    }

    if (i === 0) {
      organ(t, [root < 36 ? root + 12 : root, ...chord], st * 14.5, part === 2 ? 0.034 : 0.026);
      if (bar % 4 === 0) timpani(t, root < 36 ? root + 12 : root, 0.3);
      if (bar % 8 === 0) DRUMS.g(t, 0.32);
      if (part) strings(t, chord, st * 15.6, 0.015, 900);
      if (part === 2) choir(t, chord, st * 14, 0.034, bar % 4 > 1 ? 'a' : 'o');
    }
    // csembaló: tört akkord
    if (i % 2 === 0 && (part !== 1 || i % 4 === 0)) {
      const order = [0, 1, 2, 3, 2, 1, 2, 1][i / 2],
        m = [chord[0], chord[1], chord[2], chord[0] + 12][order] + 12;
      pluck(t, m, i % 8 ? 0.13 : 0.19, { bright: 0.95, decay: 0.992, d: 1.2, side: 0.3 - order * 0.2 });
    }
    if (part === 2 && beats(MARCH, i)) snare(t, i % 8 ? 0.13 : 0.24);
    for (const [, m, len] of notesAt(MELODY, bar, i)) {
      if (part === 1) cello(t, m - 12, len * st, 0.06);
      if (part === 2) organ(t, [m], len * st, 0.024);
      if (part === 0 && bar % 2 === 0 && i === 0) bell(t, noteHz(m), 2.4, 0.035, 2.76, 1.4);
    }
  },
};
