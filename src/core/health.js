// Mennyi életereje lehet Koromnak: az alap (characters.json), és amennyit a kiszabadított emberek adnak hozzá.
import { STRENGTH } from '../../content/rewards.js';
import { CHARACTERS } from './characters.js';
import { game } from './state.js';

export const FAINT = 2; // ennyi életerőnél már dobog a szíve, és vörösödik a kép széle

// a korábbi pályákon és ezen együtt
export const rescued = () => game.stats.saved + (game.entities ?? []).filter((e) => e.k === 'M' && e.free).length;

export const maxHp = () =>
  CHARACTERS.hero.body.hp +
  STRENGTH.filter((n) => rescued() >= n).length +
  (game.endless?.perks.filter((p) => p === 'sziv').length ?? 0);

// hány ember után nő legközelebb; undefined, ha már nem nő tovább
export const nextStrength = () => STRENGTH.find((n) => rescued() < n);
