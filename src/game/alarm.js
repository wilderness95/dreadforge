// A riadógong: az őr vagy a páncélos, aki meglátja Koromot, odafut a közeli gonghoz, és megkongatja. Ettől a
// szomszéd termekben is éberek lesznek (hátra is figyelnek, messzebbre látnak), és a sötétből még egy őr érkezik.
// Puskatussal előtte leverhető; a gongverőt egy találat is megállítja.
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { CHARACTERS, isBoss, isSoldier } from '../core/characters.js';
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { say } from '../ui/hud.js';
import { inRoom, isGround, isWall, wallBetween } from '../world/grid.js';
import { newSoldier } from '../world/spawn.js';
import { canGo } from './enemies/senses.js';
import { step } from './enemies/soldier.js';
import { dustPuff, spark } from './particles.js';
import { shout } from './speech.js';
import { gain } from './streak.js';

const RINGERS = 'GH';
const FAR = 220; // ilyen messzi gonghoz még elfut
const CLOSE = 46; // ha Korom ennél közelebb van, inkább harcol
const ARM = 12; // ennyire áll meg tőle
const HIT = 0.32; // a csapás ennyinél éri a gongot
const APART = 120; // az erősítés legalább ilyen messze jelenik meg Koromtól

const usable = (g) => g.k === 'Q' && !g.cut && !g.rung;

// járható-e végig a padló a gongig
const reachable = (e, g) => {
  const d = Math.sign(g.x - e.x) || 1;
  for (let n = 8; n < Math.abs(g.x - e.x) - ARM; n += 8) if (!canGo(e, d, n)) return false;
  return true;
};

const findGong = (e) =>
  game.entities.find(
    (g) =>
      usable(g) &&
      Math.abs(g.y - e.y) < 6 &&
      Math.abs(g.x - e.x) < FAR &&
      // egyszerre csak egy szalad érte
      !(g.by && g.by !== e && g.by.st === 'ring') &&
      reachable(e, g),
  );

// Igaz, ha ebben a lépésben a gonggal foglalkozik.
export function ringGong(e, dt) {
  if (e.st !== 'ring') {
    if (!RINGERS.includes(e.k) || !['wind', 'rec'].includes(e.st)) return false;
    if (Math.abs(game.player.x - e.x) < CLOSE || game.player.st === 'dead') return false;
    const gong = findGong(e);
    if (!gong) return false;
    Object.assign(e, { st: 'ring', gong, swing: 0, sh: false });
    gong.by = e;
    shout(e, 'Riadó!', 1.2);
  }
  const { gong } = e;
  if (!usable(gong)) {
    e.st = 'alert';
    e.t = 0.2;
    return false;
  }
  const d = Math.sign(gong.x - e.x) || e.dir,
    gap = Math.abs(gong.x - e.x) - ARM;
  e.dir = d;
  if (gap > 1 && !e.swing) {
    step(e, CHARACTERS[e.k].movement.walk * 2.2, d, dt);
    anim(e, 'walk', dt);
    return true;
  }
  const before = e.swing;
  e.swing += dt;
  anim(e, 'melee', dt);
  if (before < HIT && e.swing >= HIT) {
    ring(gong);
    e.st = 'alert';
    e.t = 0.4;
  }
  return true;
}

function ring(gong) {
  gong.rung = true;
  gong.struck = game.time;
  SFX.gong();
  spark(gong.x, gong.y - 19, 16, '#ffd98a', 80, 60);
  game.shake = Math.max(game.shake, 0.45);
  say('Riadó! Mindenki figyel, és erősítés jön.', 3.5);
  const rx = Math.floor(gong.x / ROOM_W),
    ry = Math.floor((gong.y - 20) / ROOM_H);
  for (const e of game.entities) {
    if (!isSoldier(e.k) || isBoss(e.k) || e.st === 'dead') continue;
    const dx = Math.abs(Math.floor(e.x / ROOM_W) - rx),
      dy = Math.abs(Math.floor((e.y - 20) / ROOM_H) - ry);
    if (dx + dy > 1) continue;
    e.vigil = true;
    if (e.st === 'pat' && inRoom(e)) e.hear = rnd(0.2, 0.7);
  }
  reinforce(gong);
}

// Még egy őr lép elő a sötétből: a gong szintjén, Koromtól a lehető legmesszebb.
function reinforce(gong) {
  const x0 = Math.floor(gong.x / ROOM_W) * ROOM_W,
    { x: px, y: py } = game.player,
    away = (x) => (Math.abs(py - gong.y) < 20 ? Math.abs(x - px) : Infinity);
  let spot = null;
  for (let x = x0 + 16; x < x0 + ROOM_W - 16; x += 8) {
    if (!isGround(x, gong.y) || isWall(x, gong.y, 36) || wallBetween(x, gong.x, gong.y)) continue;
    if (away(x) < APART) continue;
    if (spot === null || Math.abs(x - px) > Math.abs(spot - px)) spot = x;
  }
  if (spot === null) return;
  const guard = newSoldier('G', spot, gong.y, Math.sign(px - spot) || 1);
  Object.assign(guard, { born: game.time, vigil: true, hear: 0.9, sh: false });
  anim(guard, CHARACTERS.G.animations.idle, 0);
  dustPuff(spot, gong.y, 6, 1.2);
  game.entities.push(guard);
}

// Korom puskatussal üt (combat.js): a gong csendben a földre kerül.
export function cutGongs(reach) {
  const p = game.player;
  const hit = game.entities.filter(
    (g) =>
      usable(g) &&
      Math.abs(g.y - p.y) < 6 &&
      (g.x - p.x) * p.dir > -14 &&
      (g.x - p.x) * p.dir < reach + 10 &&
      !wallBetween(p.x, g.x, p.y),
  );
  for (const g of hit) {
    g.cut = true;
    g.struck = game.time;
    SFX.knock();
    dustPuff(g.x, g.y, 5);
    gain('Gong leverve', g.x, g.y, '#ffd98a');
  }
  return hit.length > 0;
}

// az első látásra megsúgja, mire jó
export function noticeGong(g) {
  if (g.hinted || !usable(g)) return;
  g.hinted = true;
  say('Riadógong. Üsd le puskatussal, mielőtt egy őr megkongatja!', 4);
}
