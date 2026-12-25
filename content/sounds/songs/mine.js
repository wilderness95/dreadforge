// Bánya: munkadal. A csákányok adják az ütemet, a bányászok dúdolják a dallamot. E-moll.
import { anvil, cello, celesta, pickaxe, pluck, taiko } from '../../../src/audio/acoustic.js';
import { DRUMS, bell, choir, lead, strings } from '../../../src/audio/instruments.js';
import { envelope, noteHz, osc } from '../../../src/audio/synth.js';
import { kit, notesAt, riffAt } from './kit.js';

const CHORDS = [
  [40, 52, 55, 59],
  [40, 52, 55, 59],
  [36, 52, 55, 60],
  [38, 50, 54, 57],
  [40, 52, 55, 59],
  [43, 50, 55, 59],
  [33, 52, 57, 60],
  [35, 51, 54, 59],
  [36, 52, 55, 60],
  [43, 50, 55, 59],
  [33, 52, 57, 60],
  [40, 52, 55, 59],
  [36, 52, 55, 60],
  [33, 52, 57, 60],
  [35, 52, 54, 59],
  [35, 51, 54, 59],
];

const MELODY = [
  [
    [0, 64, 6],
    [6, 62, 2],
    [8, 59, 7],
  ],
  [
    [4, 55, 4],
    [8, 57, 4],
    [12, 59, 4],
  ],
  [
    [0, 60, 6],
    [6, 59, 2],
    [8, 55, 7],
  ],
  [
    [0, 57, 4],
    [4, 54, 4],
    [8, 50, 7],
  ],
  [
    [0, 64, 6],
    [6, 66, 2],
    [8, 67, 7],
  ],
  [
    [0, 67, 4],
    [4, 66, 2],
    [6, 64, 2],
    [8, 62, 7],
  ],
  [
    [0, 64, 6],
    [8, 60, 4],
    [12, 57, 4],
  ],
  [[0, 59, 13]],
  [
    [0, 67, 6],
    [6, 64, 2],
    [8, 60, 7],
  ],
  [
    [0, 62, 6],
    [6, 59, 2],
    [8, 55, 7],
  ],
  [
    [0, 57, 4],
    [4, 60, 4],
    [8, 64, 7],
  ],
  [
    [0, 59, 6],
    [8, 55, 7],
  ],
  [
    [0, 64, 4],
    [4, 60, 4],
    [8, 55, 7],
  ],
  [
    [0, 60, 4],
    [4, 57, 4],
    [8, 52, 7],
  ],
  [
    [0, 54, 6],
    [8, 59, 7],
  ],
  [[0, 63, 11]],
];

export default {
  name: 'Hó-ruk',
  tempo: { explore: 88, fight: 108, boss: 104 },

  play(t, n, st, scene) {
    const i = n % 16,
      bar = Math.floor(n / 16) % 16,
      verse = Math.floor(n / 256) % 3, // 0: csak a munka zaja, 1: dúdolás, 2: a húrok éneklik
      [root, ...chord] = CHORDS[bar];
    const boss = scene === 'boss';

    if (boss || scene === 'fight') {
      riffAt(t, i, st, root, boss ? '00.0..0.0.0.3.2.' : bar % 4 === 3 ? '0..0.0..7.7.5.3.' : '0..0..0.0..3..0.');
      kit(t, i, { k: boss ? 'x..x..x.x..x....' : 'x.....x.x..x....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' });
      if (i === 4 || i === 12) anvil(t, 0.75);
      if (bar % 4 === 3 && i > 11) DRUMS.t(t, 15 - i > 2 ? 2 : 15 - i, 0.6);
      if (i === 0) strings(t, chord, st * 15.6, 0.017, 1700);
      if (i === 0 && (boss || bar % 8 > 3)) choir(t, chord, st * 14, 0.04, 'o');
      for (const [, m, len] of notesAt(MELODY, bar, i)) lead(t, m, len * st, 0.036);
      return;
    }

    if (i === 0) {
      osc('triangle', noteHz(root), t, t + st * 16, envelope(t, 0.12, 0.2, st * 12, 0.5));
      strings(t, chord, st * 15.6, verse === 0 ? 0.013 : 0.02, 780);
      taiko(t, 0.26);
      if (bar % 8 === 0) DRUMS.g(t, 0.3);
    }
    // két csákány felelget: az egyik közel, a másik a tárna túlsó végén
    if (i === 4) pickaxe(t, 0.5, -0.35);
    if (i === 12) pickaxe(t, 0.3, 0.55);
    if (bar % 4 === 3 && i === 14) pickaxe(t, 0.18, 0.7);
    const string = { 0: root + 12, 3: chord[1], 6: chord[2], 8: chord[0], 11: chord[2], 14: chord[1] }[i];
    if (string && (verse !== 1 || i === 0 || i === 8)) pluck(t, string, i ? 0.16 : 0.24, { bright: 0.35, side: i % 8 ? 0.25 : -0.15 });
    for (const [, m, len] of notesAt(MELODY, bar, i)) {
      if (verse === 1) choir(t, [m - 12, m], len * st, 0.05, bar % 2 ? 'u' : 'o');
      if (verse === 2) {
        cello(t, m - 12, len * st, 0.05);
        if (i % 8 === 0) celesta(t, m + 12, 0.035);
      }
    }
    if (verse === 0 && bar % 4 === 1 && i === 8) bell(t, noteHz(chord[2] + 24), 1.8, 0.03, 3.01, 1.3);
  },
};
