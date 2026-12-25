// Vasér: 96 BPM, d-moll. A szólamok közös tizenhatodrácson váltanak.
// Akkord: [basszus, három hang], dallam: [kezdet tizenhatodban, hang, hossz], ütemenként egy sor.
import { DRUMS, bass, bell, choir, guitar, hit, lead, strings } from '../../../src/audio/instruments.js';
import { envelope, noteHz, osc } from '../../../src/audio/synth.js';

const CHORDS_BY_BAR = [
  [38, 53, 57, 64],
  [38, 53, 60, 65],
  [34, 53, 57, 62],
  [36, 52, 55, 62],
  [38, 50, 57, 65],
  [39, 51, 58, 67],
  [34, 53, 57, 62],
  [33, 52, 55, 61],
  [31, 50, 58, 65],
  [34, 53, 60, 62],
  [38, 53, 57, 64],
  [38, 52, 57, 62],
  [39, 51, 55, 62],
  [36, 52, 55, 60],
  [33, 50, 52, 57],
  [33, 49, 55, 64],
];

const MELODY_BY_BAR = [
  [
    [0, 69, 5],
    [6, 65, 2],
    [8, 64, 6],
  ],
  [
    [2, 62, 8],
    [12, 60, 3],
  ],
  [
    [0, 62, 6],
    [7, 65, 3],
    [10, 69, 5],
  ],
  [
    [0, 67, 9],
    [12, 64, 3],
  ],
  [
    [0, 69, 5],
    [6, 72, 2],
    [8, 74, 7],
  ],
  [
    [0, 75, 6],
    [8, 70, 7],
  ],
  [
    [0, 69, 5],
    [6, 65, 3],
    [10, 62, 5],
  ],
  [[0, 61, 11]],
  [
    [0, 62, 6],
    [8, 58, 7],
  ],
  [
    [4, 60, 3],
    [8, 62, 6],
  ],
  [[0, 65, 10]],
  [
    [4, 64, 6],
    [12, 62, 3],
  ],
  [
    [0, 63, 5],
    [6, 67, 2],
    [8, 70, 6],
  ],
  [
    [0, 67, 6],
    [8, 64, 5],
  ],
  [[0, 62, 11]],
  [
    [0, 61, 6],
    [8, 57, 5],
    [14, 61, 2],
  ],
];

export function playVaser(t, n, st, scene) {
  const i = n % 16,
    bar = Math.floor(n / 16) % 16,
    [root, ...chord] = CHORDS_BY_BAR[bar];
  const boss = scene === 'boss',
    fight = boss || scene === 'fight',
    quiet = scene === 'cover',
    theme = scene === 'theme';
  if (scene === 'win') {
    if (n === 0) {
      DRUMS.g(t, 0.46);
      strings(t, [50, 57, 62, 66], st * 15, 0.035);
      DRUMS.t(t, 0, 0.8);
    }
    const note = { 0: 62, 3: 69, 6: 74, 8: 78 }[n];
    if (note) bell(t, noteHz(note), n === 8 ? 2.4 : 0.95, 0.16, 2, 1.7);
    return;
  }
  if (i === 0) {
    strings(t, chord, st * 15.6, quiet ? 0.012 : fight ? 0.019 : 0.028, quiet ? 540 : fight ? 1850 : 970);
    if (!fight) osc('triangle', noteHz(root), t, t + st * 16, envelope(t, quiet ? 0.085 : 0.13, 0.14, st * 12, 0.42));
    if ((theme && bar % 2 === 0) || boss) choir(t, chord, st * 15, 0.034);
    if (bar % 8 === 0 && !quiet) DRUMS.g(t, 0.48);
  }
  if (quiet) {
    if (i === 0 || i === 3 || i === 10) hit(t, 80, 42, 0.35, i === 3 ? 0.09 : 0.23, 0);
    if (i === 12 && bar % 2) bell(t, noteHz(chord[1] + 12), 1.8, 0.041, 3.04, 1.5);
    return;
  }
  for (const [beat, m, len] of MELODY_BY_BAR[bar])
    if (i === beat) {
      if (theme || fight) lead(t, m - (boss ? 12 : 0), len * st, 0.036);
      if (!fight && (theme || bar < 8 || beat === 0)) bell(t, noteHz(m), len * st + 0.84, 0.098, 2.01, 1.55);
    }
  if (fight || (theme && bar >= 4 && bar < 8)) {
    const riff = boss ? '00.0..0.00.07.30' : bar % 4 === 3 ? '0..07.0.0.30..7.' : '0..0..0.0..07.0.';
    if (riff[i] !== '.') {
      const m = root + Number(riff[i]),
        accent = i % 8 === 0;
      bass(t, m, st * (accent ? 2 : 1), 0.145, accent);
      guitar(t, m + 12, st * (accent ? 2.6 : 0.86), accent ? 0.25 : 0.105);
      if (accent || i === 6 || boss) DRUMS.k(t, 0.77);
    }
    if (i === 4 || i === 12) DRUMS.s(t, 0.87);
    if (i % 2 === 0 || boss) DRUMS.h(t, i % 2 ? 0.22 : 0.51);
    if (i === 10) DRUMS.m(t, 0.58);
    if (bar % 4 === 3 && i >= 13) DRUMS.t(t, 15 - i, 0.54);
  } else {
    if (i === 0 || (i === 10 && bar % 2)) DRUMS.t(t, 0, theme ? 0.66 : 0.4);
    if (i === 6 && bar % 2 === 0) DRUMS.m(t, 0.36);
    if (i === 0 || i === 6 || i === 12) bell(t, noteHz(root + (i === 6 ? 19 : 12)), 0.65, 0.105, 1.01, 1.25);
    if (theme && i === 8) DRUMS.s(t, 0.45);
  }
}
