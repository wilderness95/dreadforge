// Mocsár: 12/8-os, ringatózó. Fahangok, mély fuvola, hajladozó félhangok. A-moll.
import { brass, cello, flute, marimba, shaker, taiko } from '../../../src/audio/acoustic.js';
import { DRUMS, bass, bell, choir, strings } from '../../../src/audio/instruments.js';
import { envelope, noteHz, osc } from '../../../src/audio/synth.js';
import { beats, digit, notesAt } from './kit.js';

const CHORDS = [
  [33, 52, 57, 60],
  [33, 52, 57, 60],
  [34, 53, 58, 62],
  [33, 52, 57, 60],
  [41, 53, 57, 60],
  [38, 53, 57, 62],
  [35, 53, 59, 62],
  [40, 52, 56, 59],
];

const MELODY = [
  [
    [0, 69, 5],
    [6, 72, 2],
    [8, 71, 4],
  ],
  [[0, 69, 8]],
  [
    [0, 70, 5],
    [6, 74, 2],
    [8, 72, 1],
    [9, 70, 3],
  ],
  [
    [0, 69, 3],
    [4, 64, 7],
  ],
  [
    [0, 72, 5],
    [6, 69, 2],
    [8, 65, 4],
  ],
  [
    [0, 74, 5],
    [6, 72, 2],
    [8, 69, 4],
  ],
  [
    [0, 71, 5],
    [6, 65, 6],
  ],
  [
    [0, 64, 3],
    [3, 68, 8],
  ],
];

export default {
  name: 'Lidércfény',
  beat: 3, // három lépés egy lüktetés
  loudness: 1.45,
  tempo: { explore: 58, fight: 92, boss: 84 },

  play(t, n, st, scene) {
    const i = n % 12,
      bar = Math.floor(n / 12) % 8,
      mist = Math.floor(n / 96) % 4, // 0: csak a fahangok, 1: fuvola, 2: kórus a ködben, 3: cselló
      [root, ...chord] = CHORDS[bar],
      low = root < 36 ? root + 12 : root;
    const boss = scene === 'boss';

    if (boss || scene === 'fight') {
      const step = digit(boss ? '0.00.10.00.6' : '0.00.30.00.5', i);
      if (step !== undefined) bass(t, low + step, st * 1.3, 0.16, i % 6 === 0);
      if (beats('x..x.xx..x.x', i)) taiko(t, i % 6 ? 0.42 : 0.72, i % 6 ? 1.35 : 0.95);
      if (i === 3 || i === 9) DRUMS.s(t, boss ? 0.75 : 0.6);
      shaker(t, i % 3 ? 0.1 : 0.2);
      marimba(t, chord[[0, 2, 1][i % 3]] + 12, i % 3 ? 0.085 : 0.14, i % 2 ? 0.4 : -0.4);
      if (i === 0) {
        strings(t, chord, st * 11.6, 0.018, 1500);
        if (boss) choir(t, chord, st * 11, 0.05, bar % 2 ? 'o' : 'u');
        if (boss && bar % 4 === 0) DRUMS.g(t, 0.6);
      }
      for (const [, m, len] of notesAt(MELODY, bar, i)) brass(t, m - 12, len * st, 0.05, { bright: 1700 });
      return;
    }

    if (i === 0) {
      osc('triangle', noteHz(low), t, t + st * 12, envelope(t, 0.1, 0.3, st * 9, 0.6));
      strings(t, chord, st * 11.6, 0.013, 620);
      if (mist === 2) choir(t, chord, st * 10.5, 0.036, 'u');
      if (bar === 0) DRUMS.g(t, 0.28);
    }
    const tone = { 0: low, 2: chord[0], 3: chord[1], 5: chord[2], 6: chord[1], 8: chord[0], 11: chord[2] }[i];
    if (tone) marimba(t, tone, i ? 0.1 : 0.19, i % 2 ? 0.45 : -0.35);
    if (i === 3 || i === 9) shaker(t, i === 3 ? 0.055 : 0.035);
    if (i === 7 && bar % 2) taiko(t, 0.2, 1.3);
    if (bar % 4 === 2 && i === 10) bell(t, noteHz(chord[2] + 25), 2.2, 0.018, 2.7, 1.6); // elhangolt csengés
    for (const [, m, len] of notesAt(MELODY, bar, i)) {
      if (mist === 1 || (mist === 2 && bar > 3)) flute(t, m, len * st, 0.085, 0.2);
      if (mist === 3) cello(t, m - 12, len * st, 0.06, -0.2);
    }
  },
};
