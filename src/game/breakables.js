// Olajoshordó, láda, függő teher: mi történik velük, ha golyó, ütés vagy robbanás éri őket. A számaik: content/levels/breakables.js
import { BOX, BREAKABLES, DRUM, GENERATOR, LOAD, LOOT, RATION } from '../../content/levels/breakables.js';
import { SFX } from '../../content/sounds/effects.js';
import { hiss } from '../audio/synth.js';
import { isFoe } from '../core/characters.js';
import { TILE } from '../core/constants.js';
import { maxHp } from '../core/health.js';
import { hash, rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { boom, hitEnemy, hitInnocent, hurt, isInnocent } from './combat.js';
import { usesAmmo } from './guns.js';
import { dustPuff, flames, light, pieces, smoke, spark } from './particles.js';
import { mark } from './marks.js';
import { tasks } from './tasks.js';
import { hud, say } from '../ui/hud.js';
import { inRoom, wallBetween } from '../world/grid.js';

export const isBreakable = (e) => e.k in BREAKABLES;

/* ---------- golyó ---------- */

// Igaz, ha megfogta a golyót. from: ahonnan ebben a lépésben indult, hogy a cső mellett álló tárgyat se ugorja át
export function shootBreakable(b, from = b.x) {
  const left = Math.min(from, b.x),
    right = Math.max(from, b.x);
  for (const e of game.entities) {
    if (e.done || !isBreakable(e) || !inRoom(e)) continue;
    const { width, height } = BREAKABLES[e.k];
    if (e.k === LOAD) {
      if (e.falls || b.y > e.y || b.y < e.top) continue;
      const isChain = b.y < e.y - height,
        half = isChain ? 4 : 13;
      if (right < e.x - half || left > e.x + half) continue;
      spark(b.x, b.y, 7, '#ffe2a0');
      SFX.clang();
      if (isChain) release(e);
      else e.sway = 1;
      return true;
    }
    if (b.y > e.y || b.y < e.y - height || right < e.x - width || left > e.x + width) continue;
    if ((e.x - from) * Math.sign(b.vx) < 0) continue; // aki a túlsó felénél áll, annak a háta mögött van
    damageBreakable(e, b.damage, Math.sign(b.vx), b.who);
    return true;
  }
  return false;
}

// by: melyik ellenfél lőtte; ha Korom, üres
function damageBreakable(e, n, d, by) {
  if (BREAKABLES[e.k].blastOnly) {
    spark(e.x - d * 11, e.y - 22, 5, '#ffe2a0');
    SFX.clang();
    if (!by && !e.told) say('A golyó nem fogja. Fel kell robbantani.', 3);
    e.told = true;
    return;
  }
  e.hp = (e.hp ?? BREAKABLES[e.k].hp) - n;
  e.hit = 1;
  if (e.k === BOX) {
    if (e.hp <= 0) return breakBox(e, d);
    SFX.thud();
    return pieces('splinter', e.x - d * 9, e.y - 20, 2, -d);
  }
  e.by = by;
  spark(e.x - d * 8, e.y - 22, 6, '#ffb24a');
  SFX.clang();
  if (e.hp <= 0) return explode(e);
  ignite(e, BREAKABLES[DRUM].fuse);
}

/* ---------- ütés, robbanás ---------- */

// Puskatussal csak a láda törik be.
export function strikeBreakables(reach) {
  const p = game.player,
    boxes = game.entities.filter(
      (e) =>
        e.k === BOX &&
        !e.done &&
        Math.abs(e.y - p.y) < 6 &&
        (e.x - p.x) * p.dir > -9 &&
        (e.x - p.x) * p.dir < reach + 6 &&
        !wallBetween(p.x, e.x, p.y),
    );
  for (const e of boxes) breakBox(e, p.dir);
  return boxes.length > 0;
}

export function blastBreakables(b, radius) {
  for (const e of [...game.entities]) {
    if (e.done || !isBreakable(e)) continue;
    const nearY = e.k === LOAD ? Math.max(e.top, Math.min(e.y, b.y)) : e.y - 12;
    if (Math.hypot(e.x - b.x, nearY - b.y) > radius) continue;
    if (e.k === DRUM) {
      e.by = b.by ?? b.from;
      ignite(e, rnd(0.09, 0.17));
    } else if (e.k === BOX) breakBox(e, Math.sign(e.x - b.x) || 1);
    else if (e.k === GENERATOR) wreck(e);
    else release(e);
  }
}

// Láng nyaldossa: a hordó kigyullad, a láda egy kis idő múlva széthullik.
export function heatBreakables(from, to, y, dt, by) {
  const left = Math.min(from, to),
    right = Math.max(from, to);
  for (const e of [...game.entities]) {
    if (e.done || (e.k !== DRUM && e.k !== BOX) || Math.abs(e.y - y) > 14 || !inRoom(e)) continue;
    const { width } = BREAKABLES[e.k];
    if (e.x < left - width || e.x > right + width) continue;
    if (e.k === DRUM) {
      e.by = by;
      ignite(e, BREAKABLES[DRUM].fuse);
      continue;
    }
    e.heat = (e.heat || 0) + dt;
    if (Math.random() < dt * 20) flames(e.x, e.y - 4, 1);
    if (e.heat > 0.6) breakBox(e, Math.sign(to - from));
  }
}

/* ---------- hordó ---------- */

function ignite(e, fuse) {
  if (!e.burn) hiss(0.5, 0.4, 2600, 'bandpass');
  e.burn = Math.min(e.burn || Infinity, fuse);
}

function explode(e) {
  e.done = 1;
  e.burn = 0;
  const place = { x: e.x, y: e.y - 12 };
  pieces('scrap', place.x, place.y, 9, 0, 190);
  flames(e.x, e.y, 6);
  mark('scorch', e.x, e.y - 20, 30);
  game.hitStop = Math.max(game.hitStop, 0.05);
  boom({ ...place, attack: BREAKABLES[DRUM].attack, by: e.by, cause: 'drum' });
}

/* ---------- áramfejlesztő ---------- */

function wreck(e) {
  e.done = 1;
  pieces('scrap', e.x, e.y - 18, 11, 0, 170);
  flames(e.x, e.y, 4);
  spark(e.x, e.y - 30, 30, '#8fd8ff', 130);
  light(e.x, e.y - 30, 160, 0.3);
  mark('scorch', e.x, e.y - 22, 34);
  SFX.zap();
  game.shake = Math.max(game.shake, 0.4);
  hud();
  const { done, total } = tasks().find(({ name }) => name === 'Áramfejlesztő');
  say(done < total ? `Áramfejlesztő: ${done}/${total}.` : 'Leállt az utolsó áramfejlesztő is!', 3.5);
}

/* ---------- láda ---------- */

function breakBox(e, d) {
  e.done = 1;
  SFX.smash();
  pieces('splinter', e.x, e.y - 11, 12, d, 130);
  dustPuff(e.x, e.y - 6, 7, 1.6);
  const k = lootOf(e);
  if (k) game.entities.push({ k, x: e.x, y: e.y, t: 0, ph: 0, x0: 0, loot: true });
}

// A helyétől függ, ezért újratöltés után is ugyanaz van benne.
function lootOf({ x, y }) {
  const list = LOOT.filter(({ needs }) => !needs || usesAmmo());
  let at = hash(x / TILE, y / TILE, 23) * list.reduce((sum, { weight }) => sum + weight, 0);
  return list.find(({ weight }) => (at -= weight) < 0)?.k;
}

// Csak akkor veszi föl, ha szüksége van rá.
export function eatRation(e) {
  const p = game.player;
  if (p.hp >= maxHp()) return;
  e.done = 1;
  p.hp = Math.min(maxHp(), p.hp + RATION.heal);
  SFX.pick();
  light(p.x, p.y - 26, 50, 0.16);
  hud();
}

/* ---------- függő teher ---------- */

function release(e) {
  if (e.falls) return;
  e.falls = true;
  e.vy = 0;
  SFX.chain();
}

function land(e) {
  const { damage, self, width } = BREAKABLES[LOAD];
  e.done = 1;
  e.falls = false;
  e.y = e.floor;
  SFX.slam();
  SFX.thud();
  game.shake = Math.max(game.shake, 0.45);
  game.hitStop = Math.max(game.hitStop, 0.05);
  dustPuff(e.x - 12, e.y, 9, 2);
  dustPuff(e.x + 12, e.y, 9, 2);
  const isUnder = (q) => Math.abs(q.x - e.x) < width && Math.abs(q.y - e.floor) < 12;
  for (const q of [...game.entities]) {
    if (!isUnder(q)) continue;
    const d = Math.sign(q.x - e.x) || 1;
    if (isFoe(q.k) && q.st !== 'dead') hitEnemy(q, damage, d, 'bomb', { feat: 'load' });
    else if (isInnocent(q)) hitInnocent(q, damage, d);
    else if (q.k === GENERATOR && !q.done) wreck(q);
    else if (q.k === DRUM && !q.done) ignite(q, 0.1);
    else if (q.k === BOX && !q.done) breakBox(q, d);
  }
  if (isUnder(game.player)) hurt(self, 'Rád szakadt a teher.', 'load');
}

/* ---------- egy lépés ---------- */

export function updateBreakable(e, dt) {
  if (e.hit > 0) e.hit = Math.max(0, e.hit - dt * 5);
  if (e.sway > 0) e.sway = Math.max(0, e.sway - dt * 0.4);
  if (e.done) return;
  if (e.burn > 0) {
    if (Math.random() < dt * 14) smoke(e.x + rnd(-3, 4), e.y - 30, 1, 0, [58, 50, 48]);
    if ((e.burn -= dt) <= 0) explode(e);
  }
  if (e.falls) {
    e.vy += 720 * dt;
    e.y += e.vy * dt;
    if (e.y >= e.floor) land(e);
  }
}
