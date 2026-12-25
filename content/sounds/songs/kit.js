// Közös segédek a helyszínek zenéihez.
import { DRUMS, bass, guitar } from '../../../src/audio/instruments.js';

// Egy dallam ütemenként egy sor: [kezdet lépésben, hang, hossz lépésben]. Visszaadja, ami most szólal meg.
export const notesAt = (melody, bar, i) => melody[bar % melody.length].filter(([at]) => at === i);

// 'x..x' alakú ritmus: szól-e most; a számjegyes ritmusnál a szám (különben undefined)
export const beats = (pattern, i) => pattern[i % pattern.length] === 'x';
export const digit = (pattern, i) => {
  const sign = pattern[i % pattern.length];
  return sign === '.' ? undefined : parseInt(sign, 16);
};

// Harci alap: basszus és torzított gitár ugyanazon a rifen. A riff számai félhangok az alaphang fölött.
export function riffAt(t, i, st, root, riff, { bassV = 0.15, guitarV = 0.11, long = 8 } = {}) {
  const step = digit(riff, i);
  if (step === undefined) return;
  const accent = i % long === 0,
    low = root < 33 ? root + 12 : root;
  bass(t, low + step, st * (accent ? 2 : 1), bassV, accent);
  if (guitarV) guitar(t, low + 12 + step, st * (accent ? 2.4 : 0.88), accent ? guitarV * 2 : guitarV);
}

export const kit = (t, i, { k, s, h, level = 0.8 }) => {
  if (k && beats(k, i)) DRUMS.k(t, level);
  if (s && beats(s, i)) DRUMS.s(t, level);
  if (h && beats(h, i)) DRUMS.h(t, i % 4 ? 0.28 : 0.5);
};
