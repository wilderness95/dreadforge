// Akit Korom a kampóval magához ránt, vagy elrúg. Az elrúgott a peremen is túlrepül: a mélybe, a tüskék közé,
// a falnak, a társának vagy egy olajoshordónak.
import { SFX } from '../../../content/sounds/effects.js';
import { anim } from '../../animation/animator.js';
import { CHARACTERS, isBoss, isSoldier } from '../../core/characters.js';
import { lerp } from '../../core/math.js';
import { perk } from '../../core/perks.js';
import { game } from '../../core/state.js';
import { blastBreakables } from '../breakables.js';
import { hitEnemy } from '../combat.js';
import { dustPuff } from '../particles.js';
import { popup } from '../streak.js';
import { isGround, isWall } from '../../world/grid.js';

const YANK = 0.2; // ennyi idő alatt rántja oda
const FLIGHT = 0.42; // eddig repül a rúgástól
const SPEED = 270;

export function kick(e, dir) {
  e.flung = { t: FLIGHT * (perk('bika') ? 1.5 : 1), v: SPEED * dir, hit: [] };
  e.daze = 1.6;
  e.yank = null;
  popup('Rúgás!', e.x, e.y - 58, '#ffd98a', 11);
  SFX.thud();
  game.hitStop = Math.max(game.hitStop, 0.09);
  game.shake = Math.max(game.shake, 0.25);
  hitEnemy(e, 1, dir, 'bomb', { feat: 'kick' });
  dizzy(e);
}

// A találat a fedezékbe küldené, ahol nem fogja a golyó: aki repül vagy szédül, az ott nem bújhat el.
// Bármit csinált is, abbahagyja, és már tud Koromról.
export function dizzy(e) {
  const { ai } = CHARACTERS[e.k];
  if (e.st !== 'dead') Object.assign(e, { st: ai.reaim ? 'wind' : 'rec', t: ai.reaim ?? 0.3, lost: 0, beat: null });
}

// Igaz, ha ebben a lépésben nem ő mozgatja magát.
export function updateTossed(e, dt) {
  if (e.yank) {
    const y = e.yank;
    y.t += dt / YANK;
    e.x = lerp(y.from, y.to, Math.min(1, y.t));
    anim(e, 'hurt', dt);
    if (!isGround(e.x, e.y)) drop(e);
    else if (y.t >= 1) {
      e.daze = y.daze;
      e.yank = null;
      dustPuff(e.x, e.y, 4);
    }
    return true;
  }
  if (!e.flung) return false;
  const f = e.flung,
    dir = Math.sign(f.v),
    x = e.x + f.v * dt;
  anim(e, 'hurt', dt);
  if (isWall(x + dir * 8, e.y, 30)) {
    e.flung = null;
    SFX.slam();
    dustPuff(e.x + dir * 8, e.y, 7, 1.4);
    game.shake = Math.max(game.shake, 0.3);
    hitEnemy(e, perk('bika') ? Infinity : 2, dir, 'bomb', { feat: 'wall' });
    if (e.st !== 'dead') popup('Falnak csapva!', e.x, e.y - 50, '#ffc27a');
    dizzy(e);
    return true;
  }
  e.x = x;
  for (const o of game.entities)
    if (o !== e && isSoldier(o.k) && !isBoss(o.k) && o.st !== 'dead' && Math.abs(o.y - e.y) < 8)
      if (Math.abs(o.x - e.x) < 13 && !f.hit.includes(o)) {
        f.hit.push(o);
        o.daze = 1.3;
        hitEnemy(o, 1, dir, 'bomb', { feat: 'bowl' });
        if (o.st !== 'dead') popup('Tarolás!', o.x, o.y - 50, '#ffd98a');
        dizzy(o);
      }
  blastBreakables({ x: e.x + dir * 8, y: e.y - 12, by: null }, 9);
  if (!isGround(e.x, e.y)) drop(e);
  else if ((f.t -= dt) <= 0) e.flung = null;
  return true;
}

function drop(e) {
  e.yank = e.flung = null;
  hitEnemy(e, Infinity, e.dir, 'bomb', { feat: 'abyss' });
}
