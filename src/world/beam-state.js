// Melyik sugár ég. Színenként egy állás van (game.beams): átváltotta-e a kapcsolója.
import { BEAMS } from '../../content/levels/beams.js';
import { game } from '../core/state.js';

export const isBeam = (e) => e.k === 'bridge' || e.k === 'barrier';

// closed: a sugár ég, tehát szilárd (world/grid.js)
export function applyBeams() {
  for (const e of game.entities) if (isBeam(e)) e.closed = (e.k === 'barrier') !== game.beams[e.color];
}

export function resetBeams() {
  game.beams = Object.fromEntries(Object.keys(BEAMS).map((color) => [color, false]));
  applyBeams();
  for (const e of game.entities) if (isBeam(e)) e.v = e.closed ? 1 : 0;
}

// Mentés a lámpásnál: az újraéledő Korom ugyanazt a kapcsolóállást kapja vissza, amellyel a lámpáshoz ért, így nem
// rekedhet egy kapu mögé.
export const saveBeams = () => ({ ...game.beams });

export function restoreBeams(saved) {
  game.beams = { ...saved };
  applyBeams();
}
