// Kanyon: gitár és füttyszó a tűző napon, harcban vágta. A-moll, andalúz zárlatokkal.
import { brass, cello, pluck, rim, shaker, taiko, whistle } from '../../../src/audio/acoustic.js';
import { DRUMS, choir, strings } from '../../../src/audio/instruments.js';
import { envelope, noteHz, osc } from '../../../src/audio/synth.js';
import { beats, kit, notesAt, riffAt } from './kit.js';

const CHORDS = [
  [45, 57, 60, 64],
  [45, 57, 60, 64],
  [43, 55, 59, 62],
  [43, 55, 59, 62],
  [41, 57, 60, 65],
  [41, 57, 60, 65],
  [40, 56, 59, 64],
  [40, 56, 59, 64],
  [45, 57, 60, 64],
  [36, 55, 60, 64],
  [43, 55, 59, 62],
  [38, 57, 62, 65],
  [41, 57, 60, 65],
  [45, 57, 60, 64],
  [40, 56, 59, 64],
  [40, 56, 59, 64],
];

const MELODY = [
  [
    [0, 76, 3],
    [3, 81, 10],
  ],
  [
    [0, 79, 2],
    [2, 76, 2],
    [4, 74, 2],
    [6, 76, 9],
  ],
  [
    [0, 74, 3],
    [3, 79, 10],
  ],
  [
    [0, 77, 2],
    [2, 74, 2],
    [4, 71, 10],
  ],
  [
    [0, 72, 3],
    [3, 77, 10],
  ],
  [
    [0, 76, 2],
    [2, 72, 2],
    [4, 69, 10],
  ],
  [
    [0, 71, 3],
    [3, 68, 3],
    [6, 64, 9],
  ],
  [[0, 68, 13]],
  [
    [0, 69, 3],
    [3, 72, 3],
    [6, 76, 9],
  ],
  [
    [0, 79, 6],
    [6, 76, 2],
    [8, 72, 7],
  ],
  [
    [0, 74, 6],
    [6, 71, 2],
    [8, 67, 7],
  ],
  [
    [0, 77, 6],
    [6, 74, 2],
    [8, 69, 7],
  ],
  [
    [0, 72, 4],
    [4, 69, 4],
    [8, 65, 7],
  ],
  [
    [0, 76, 4],
    [4, 72, 4],
    [8, 69, 7],
  ],
  [
    [0, 71, 4],
    [4, 74, 2],
    [6, 71, 2],
    [8, 68, 7],
  ],
  [[0, 64, 13]],
];

// végigpengeti az akkordot
const strum = (t, chord, v, up) =>
  (up ? [...chord].reverse() : chord).forEach((m, k) => pluck(t + k * 0.011, m, v * (1 - k * 0.12), { bright: 0.8, decay: 0.994, d: 0.7, side: 0.3 }));

export default {
  name: 'Déli harang',
  tempo: { explore: 92, fight: 126, boss: 120 },

  play(t, n, st, scene) {
    const i = n % 16,
      bar = Math.floor(n / 16) % 16,
      ride = Math.floor(n / 256) % 3, // 0: gitár, 1: füttyszó, 2: távoli vágta csellóval
      [root, ...chord] = CHORDS[bar];
    const boss = scene === 'boss';

    if (boss || scene === 'fight') {
      if (beats('x.xxx.xxx.xxx.xx', i)) strum(t, chord, i % 4 ? 0.06 : 0.11, i % 4 === 3);
      riffAt(t, i, st, root, boss ? '0.00.0110.00.055' : '0.00.0000.00.057', { guitarV: boss ? 0.1 : 0, bassV: 0.13, long: 4 });
      kit(t, i, { k: 'x..xx..xx..xx..x', s: '....x.......x...' });
      shaker(t, i % 4 === 2 ? 0.26 : 0.1);
      if (bar % 4 === 3 && i > 11) DRUMS.t(t, i % 3, 0.6);
      if (i === 0) strings(t, chord, st * 15.6, 0.016, 1700);
      if (i === 0 && (boss || bar % 8 > 3)) choir(t, chord, st * 14, boss ? 0.055 : 0.032);
      if (boss && i === 0 && bar % 8 === 0) DRUMS.g(t, 0.6);
      for (const [, m, len] of notesAt(MELODY, bar, i)) brass(t, m - (boss ? 12 : 0), len * st, 0.042, { bright: 2900, attack: 0.04 });
      return;
    }

    if (i === 0) {
      osc('triangle', noteHz(root), t, t + st * 16, envelope(t, 0.07, 0.2, st * 11, 0.5));
      strings(t, chord, st * 15.6, ride ? 0.013 : 0.008, 760);
      if (bar % 8 === 0) DRUMS.m(t, 0.3);
    }
    if (i === 0 || i === 8) pluck(t, i && bar % 2 ? root + 7 : root, 0.27, { bright: 0.45, decay: 0.997, side: -0.2 });
    const string = { 3: chord[0], 4: chord[1], 6: chord[2], 10: chord[1], 12: chord[2], 14: chord[1] }[i];
    if (string) pluck(t, string, 0.15, { bright: 0.62, side: 0.25 });
    if (bar % 8 === 7 && i > 7) strum(t, chord, 0.02 + (i - 8) * 0.006, i % 2); // tremoló a zárlat előtt
    if (i === 4 || i === 12) shaker(t, 0.05);
    if (i === 12 && bar % 2) rim(t, 0.12);
    if (ride === 2 && beats('x..xx..xx..xx...', i)) taiko(t, i % 4 ? 0.09 : 0.17, 1.4);
    notesAt(MELODY, bar, i).forEach(([at, m, len]) => {
      const before = MELODY[bar].findLast(([q]) => q < at)?.[1] ?? m - 2;
      if (ride === 1) whistle(t, m, len * st, 0.085, before);
      if (ride === 2) cello(t, m - 24, len * st, 0.06);
    });
  },
};
