// Mit lát az ellenfél, hova léphet, és mi mozgatja akarata ellenére.
import { cheat } from '../../core/cheats.js';
import { ROOM_W, TILE } from '../../core/constants.js';
import { game } from '../../core/state.js';
import { cell, isGround, solidP } from '../../world/grid.js';

// Látja-e Koromot. back: hátrafelé is figyel
export const sees = (e, back) => {
  const { player } = game,
    dx = player.x - e.x;
  if (cheat.unseen || 'dead,pass'.includes(player.st) || Math.abs(player.y - e.y) > 26 || (!back && Math.sign(dx) !== e.dir))
    return false;
  for (let x = Math.min(player.x, e.x); x < Math.max(player.x, e.x); x += 10) if (solidP(x, e.y - 20)) return false;
  return true;
};

export const inSight = (distance, ai) => ai.sight.range === null || distance < ai.sight.range;

export const canGo = (e, d, m = 9) => {
  const nx = e.x + d * m;
  return (
    Math.floor(nx / ROOM_W) === game.cam.rx &&
    !solidP(nx, e.y - 10) &&
    (solidP(nx, e.y + 2) || cell(Math.floor(nx / TILE), Math.floor((e.y + 2) / TILE)) === '#')
  );
};

// a kialvó sugárhíd elejti, aki rajta áll
export function fall(e, dt) {
  if (isGround(e.x, e.y) || cell(Math.floor(e.x / TILE), Math.floor(e.y / TILE)) === '^') {
    e.vy = 0;
    return;
  }
  e.vy = Math.min((e.vy || 0) + 500 * dt, 380);
  e.y += e.vy * dt;
}

// a lövés, az ütés hátralöki
export function slide(e, dt) {
  if (!e.kv) return;
  const n = e.x + e.kv * dt;
  if (canGo(e, Math.sign(e.kv), 8)) e.x = n;
  e.kv *= Math.pow(0.02, dt);
}

// Aki el tud rejtőzni (falban, vízben), az csak kinyúlva sebezhető. e.out: mennyire jött elő (0–1)
const HIDERS = ['F', 'b', '7'];
export const isOut = (e) => !HIDERS.includes(e.k) || e.out > 0.5;
