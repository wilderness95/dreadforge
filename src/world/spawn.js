// Új játékos és ellenfelek létrehozása.
import { CHARACTERS } from '../core/characters.js';
import { maxHp } from '../core/health.js';
import { rnd } from '../core/math.js';
import { inHand } from '../core/weapons.js';

export const newPlayer = (x, y) => ({
  x,
  y,
  vx: 0,
  vy: 0,
  dir: 1,
  st: 'free',
  crouch: false,
  t: 0,
  hp: maxHp(),
  g: true,
  ph: 0,
  cd: 0,
  inv: 0,
  fallY: y,
  aim: 0,
  back: 0,
  k: 'hero',
  ...inHand(),
  x0: 0,
});

export const newWorm = (x, y, ph = rnd(6)) => ({
  k: 'C',
  x,
  y,
  dir: 1,
  hp: CHARACTERS.C.body.hp,
  st: 'pat',
  t: 0,
  ph,
});

// minden ellenfél a vakférgen kívül
export const newSoldier = (k, x, y, dir) => ({
  k,
  x,
  y,
  hx: x,
  dir,
  hp: CHARACTERS[k].body.hp,
  max: CHARACTERS[k].body.hp,
  st: 'pat',
  t: rnd(1, 3),
  ph: rnd(1),
  x0: rnd(9),
  n: 0,
});

// Szabad túlélő. A leírása a pályafájl survivors mezőjéből jön (content/levels/README.md).
export const newSurvivor = ({ name = 'Túlélő', look = 'miner', lines = ['…'], gift = null, again } = {}, x, y) => ({
  k: 'N',
  x,
  y,
  dir: 1,
  hp: CHARACTERS.N.body.hp,
  st: 'free',
  t: 0,
  ph: rnd(1),
  x0: rnd(9),
  name,
  look,
  lines,
  gift,
  again,
});
