// Olvasztó: gépzene. Dugattyú, gőz és egymásnak feleselő vasak, fölöttük mély rézfúvók. D-fríg.
import { anvil, brass, cello, clank, steam, taiko } from '../../../src/audio/acoustic.js';
import { DRUMS, bass, bell, choir, lead, strings } from '../../../src/audio/instruments.js';
import { noteHz } from '../../../src/audio/synth.js';
import { beats, digit, kit, notesAt, riffAt } from './kit.js';

const CHORDS = [
  [38, 50, 53, 57],
  [38, 50, 53, 57],
  [39, 51, 55, 58],
  [38, 50, 53, 57],
  [34, 50, 53, 58],
  [31, 50, 55, 58],
  [39, 51, 55, 58],
  [33, 49, 52, 57],
];

const MELODY = [
  [
    [0, 62, 4],
    [4, 63, 2],
    [6, 62, 2],
    [8, 57, 7],
  ],
  [
    [4, 53, 2],
    [6, 55, 2],
    [8, 57, 7],
  ],
  [
    [0, 58, 6],
    [6, 57, 2],
    [8, 55, 7],
  ],
  [
    [0, 57, 3],
    [3, 55, 3],
    [6, 53, 2],
    [8, 50, 7],
  ],
  [
    [0, 65, 6],
    [6, 62, 2],
    [8, 58, 7],
  ],
  [
    [0, 62, 4],
    [4, 60, 4],
    [8, 58, 4],
    [12, 55, 4],
  ],
  [
    [0, 63, 8],
    [8, 67, 7],
  ],
  [
    [0, 64, 6],
    [8, 61, 7],
  ],
];

const CLANKS = 'x..x..x...x..x..';

export default {
  name: 'Hengersor',
  loudness: 1.2,
  tempo: { explore: 104, fight: 126, boss: 96 },

  play(t, n, st, scene) {
    const i = n % 16,
      bar = Math.floor(n / 16) % 8,
      shift = Math.floor(n / 128) % 4, // 0: a gép egyedül, 1: rézfúvók, 2: cselló is, 3: minden
      [root, ...chord] = CHORDS[bar];

    if (scene === 'boss') {
      // fele olyan sűrű, kétszer olyan súlyos: minden negyedre lecsap a pöröly
      riffAt(t, i, st, 38, bar % 2 ? '0..0..6.5..0.1..' : '0..0..0.1..0.3..', { bassV: 0.18, guitarV: 0.14 });
      kit(t, i, { k: 'x..x....x.xx....', s: '........x.......', h: '..x...x...x...x.', level: 0.95 });
      if (i % 4 === 0) anvil(t, i === 8 ? 1 : 0.6);
      if (beats(CLANKS, i)) clank(t, 0.4, i % 4 ? 610 : 470, i % 2 ? 0.5 : -0.5);
      if (i === 0) {
        choir(t, chord, st * 13, 0.055, 'o');
        taiko(t, 0.6, 0.85);
        if (bar % 4 === 0) DRUMS.g(t, 0.6);
      }
      if (i === 0 || i === 6) brass(t, [chord[0], chord[2]], st * 4, 0.05, { bright: 1900 });
      for (const [, m, len] of notesAt(MELODY, bar, i)) lead(t, m, len * st, 0.032);
      return;
    }
    if (scene === 'fight') {
      riffAt(t, i, st, root, bar % 4 === 3 ? '0.00.0.0.33.1.1.' : '0.00.00.0.00.10.');
      kit(t, i, { k: 'x...x...x...x...', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx' });
      if (beats(CLANKS, i)) clank(t, 0.42, i % 4 ? 640 : 500, i % 2 ? 0.55 : -0.55);
      if (i === 8) steam(t, 0.35, 0.16, 0.6);
      if (i === 0) strings(t, chord, st * 15.6, 0.016, 1800);
      for (const [, m, len] of notesAt(MELODY, bar, i)) brass(t, [m, m - 12], len * st, 0.042, { bright: 2300 });
      return;
    }

    // a gép: dugattyú, gőz, vasak, alattuk lüktető basszus
    if (i === 0 || i === 8) DRUMS.k(t, i ? 0.34 : 0.46);
    if (i === 4) steam(t, 0.16, 0.085, -0.6);
    if (i === 12) steam(t, 0.5, 0.075, 0.6);
    if (beats(CLANKS, i)) clank(t, shift === 0 ? 0.2 : 0.14, i % 4 ? 590 : 440, i % 2 ? 0.5 : -0.5);
    if (i % 2 === 0) bass(t, root + (digit('0...0...0...1...', i) ?? 0), st * 1.5, i % 8 ? 0.055 : 0.085, i % 8 === 0);
    if (i === 0) {
      strings(t, chord, st * 15.6, 0.014, 700);
      if (shift) brass(t, chord, st * 11, 0.02, { bright: 720, attack: 0.9 });
      if (bar === 0) DRUMS.g(t, 0.34);
    }
    if (shift === 3 && (i === 0 || i === 10)) anvil(t, i ? 0.24 : 0.4);
    for (const [, m, len] of notesAt(MELODY, bar, i)) {
      if (shift > 1) cello(t, m - 12, len * st, 0.055);
      if (shift === 3 && len > 4) bell(t, noteHz(m + 12), 1.4, 0.045, 1.41, 1.4);
    }
  },
};
