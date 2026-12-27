// A lendület hallatszik: ahogy nő a sorozat (game/streak.js), a zene alá rétegenként lép be az ütősszólam. Lüktetésre
// vált, hogy ne essen ki az ütemből; ha a lendület odavan, elhallgat.
import { game } from '../core/state.js';
import { DRUMS } from './instruments.js';

const STEPS = [3, 5, 8]; // ennyiedik tagtól: cintányér; lábdob; pergő és üstdob

let level = 0;

const wanted = () => (game.mode === 'play' && game.streak.t > 0 ? STEPS.filter((n) => game.streak.n >= n).length : 0);

export const driveLevel = () => level;

// i: hányadik lépés az ütemben, beat: egy lüktetés hány lépés
export function playDrive(t, i, beat) {
  const onBeat = i % beat === 0,
    turn = Math.floor(i / beat) % 2;
  if (onBeat) {
    const next = wanted();
    if (next > level) DRUMS.o(t);
    level = next;
  }
  if (!level) return;
  const half = Math.floor(beat / 2);
  if (i % beat === half) DRUMS.h(t, 0.8);
  else if (level > 1 || onBeat) DRUMS.h(t, 0.4);
  if (level > 1 && onBeat) DRUMS.k(t);
  if (level < 3) return;
  if (onBeat && turn) DRUMS.s(t, 0.6);
  if (i >= beat * 3 + half) DRUMS.t(t, 2 - (i % 3), 0.7); // az ütem végén pergetés vezet át
}
