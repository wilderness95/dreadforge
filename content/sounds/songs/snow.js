// Havas hegység: 3/4-es, ritka és hideg. Jégcsengők, magas vonósok, magányos cselló. E-moll.
import { brass, celesta, cello, flute, spiccato, taiko } from '../../../src/audio/acoustic.js';
import { DRUMS, bass, bell, choir, strings } from '../../../src/audio/instruments.js';
import { envelope, noteHz, osc } from '../../../src/audio/synth.js';
import { beats, digit, notesAt } from './kit.js';

const CHORDS = [
  [40, 59, 64, 66],
  [36, 59, 64, 67],
  [43, 59, 62, 67],
  [38, 57, 62, 66],
  [40, 59, 64, 67],
  [35, 59, 62, 66],
  [36, 60, 64, 67],
  [35, 59, 63, 66],
  [33, 57, 60, 64],
  [40, 55, 59, 64],
  [36, 59, 64, 67],
  [43, 59, 62, 67],
  [33, 57, 60, 64],
  [42, 57, 60, 66],
  [35, 59, 63, 66],
  [35, 57, 63, 66],
];

const MELODY = [
  [
    [0, 64, 8],
    [8, 66, 4],
  ],
  [
    [0, 67, 8],
    [8, 64, 4],
  ],
  [[0, 62, 11]],
  [
    [0, 66, 4],
    [4, 64, 4],
    [8, 62, 4],
  ],
  [
    [0, 64, 8],
    [8, 59, 4],
  ],
  [[0, 62, 11]],
  [
    [0, 60, 8],
    [8, 64, 4],
  ],
  [[0, 63, 11]],
  [
    [0, 64, 4],
    [4, 60, 4],
    [8, 57, 4],
  ],
  [[0, 59, 11]],
  [
    [0, 67, 8],
    [8, 64, 4],
  ],
  [
    [0, 62, 8],
    [8, 59, 4],
  ],
  [
    [0, 60, 4],
    [4, 64, 4],
    [8, 69, 4],
  ],
  [
    [0, 66, 8],
    [8, 60, 4],
  ],
  [
    [0, 63, 4],
    [4, 66, 4],
    [8, 71, 4],
  ],
  [
    [0, 69, 6],
    [6, 66, 6],
  ],
];

export default {
  name: 'Fehér csend',
  loudness: 1.4,
  tempo: { explore: 68, fight: 118, boss: 108 },

  play(t, n, st, scene) {
    const i = n % 12,
      bar = Math.floor(n / 12) % 16,
      drift = Math.floor(n / 192) % 3, // 0: jégcsengők, 1: cselló, 2: fuvola és kórus
      [root, ...chord] = CHORDS[bar],
      low = root < 36 ? root + 12 : root;
    const boss = scene === 'boss';

    if (boss || scene === 'fight') {
      if (beats(boss ? 'x..x..x.x.xx' : 'x.....x..x..', i)) taiko(t, i ? 0.48 : 0.85, i ? 1.2 : 0.9);
      if (i === 4 || i === 8) DRUMS.s(t, i === 4 ? 0.7 : 0.45);
      const step = digit(boss ? '0.00.00.00.1' : '0.00.0..0.7.', i);
      if (step !== undefined) bass(t, low + step, st * 1.4, 0.15, i % 4 === 0);
      if (i % 2 === 0 || boss) spiccato(t, chord[[0, 2, 1][(i >> 1) % 3]], i % 4 ? 0.05 : 0.075, i % 4 ? 0.4 : -0.4);
      if (i % 4 === 0) celesta(t, chord[(i / 4) % 3] + 24, 0.03, 0.8);
      if (i === 0) {
        strings(t, chord, st * 11.6, 0.017, 1700);
        if (boss || bar % 8 > 3)
          choir(
            t,
            chord.map((m) => m - 12),
            st * 11,
            0.05,
            'o',
          );
        if (boss && bar % 8 === 0) DRUMS.g(t, 0.7);
      }
      for (const [, m, len] of notesAt(MELODY, bar, i)) brass(t, boss ? [m, m - 12] : m, len * st, 0.044, { bright: 2000 });
      return;
    }

    if (i === 0) {
      osc('triangle', noteHz(low), t, t + st * 12, envelope(t, 0.085, 0.4, st * 8, 0.8));
      strings(
        t,
        chord.map((m) => m + 12),
        st * 11.8,
        0.009,
        1500,
      );
      if (drift === 2) choir(t, chord, st * 11, 0.032, 'u');
      if (bar % 8 === 0) DRUMS.g(t, 0.22);
    }
    const ice = { 0: chord[0], 2: chord[1], 4: chord[2], 6: chord[0] + 12, 8: chord[2], 10: chord[1] }[i];
    if (ice && (drift === 0 || i % 4 === 0)) celesta(t, ice + 12, i ? 0.042 : 0.06);
    if (bar % 4 === 3 && i === 6) bell(t, noteHz(chord[1] + 31), 2.6, 0.016, 3.51, 1.2);
    for (const [, m, len] of notesAt(MELODY, bar, i)) {
      if (drift === 1) cello(t, m - 12, len * st, 0.07, -0.15);
      if (drift === 2) flute(t, m + 12, len * st, 0.055, 0.25);
    }
  },
};
