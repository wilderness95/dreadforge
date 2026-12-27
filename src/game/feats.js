// Fogáskönyv: melyik fogás hányszor sikerült, minden játékban összesen. A menüben a Fogások lap mutatja.
import { FEATS } from '../../content/feats.js';
import { isCheating } from '../core/cheats.js';
import { trial } from '../world/levels.js';

const KEY = 'hamuakna-fogasok';

let counts = read();

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export const countOf = (feat) => counts[feat] ?? 0;

export function noteFeat(feat) {
  if (trial || isCheating() || !FEATS[feat].name) return; // a szerkesztő próbái nem számítanak
  counts[feat] = countOf(feat) + 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(counts));
  } catch {}
}
