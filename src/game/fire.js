// A Lángszóró tüze: a csóva, és akin rajta marad. Aki ég, fejvesztve rohan, és meggyújtja a társát, a hordót, a ládát.
// A rabokat a láng elkerüli: annyira szűk helyen állnak, hogy lehetetlen lenne vigyázni rájuk.
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { isBoss, isFoe, isSoldier } from '../core/characters.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { heatBreakables } from './breakables.js';
import { hitEnemy } from './combat.js';
import { step } from './enemies/soldier.js';
import { canGo, isOut } from './enemies/senses.js';
import { count } from './journal.js';
import { light, smoke } from './particles.js';
import { speak } from './speech.js';
import { inRoom, poolAt, solidP } from '../world/grid.js';

const TICK = 0.4; // akin rajta maradt a tűz, azt ennyi időnként égeti
const RUSH = 92; // ilyen gyorsan rohan, aki ég
const ICY = 'h9'; // a jég népének kétszer annyira fáj

// Egy lobbanás a csőből. weapon.flame: a csóva számai (characters.json)
export function spray(x, y, d, weapon) {
  const { range, height, burn } = weapon.flame,
    p = game.player,
    reach = reachOf(p.x, y, d, range);
  count('shots', game.gun);
  jet(x, y, d, p.x + d * reach);
  heatBreakables(p.x, p.x + d * reach, p.y, 0.09, null);
  let hits = 0;
  for (const e of game.entities) {
    const ahead = (e.x - p.x) * d;
    if (!isFoe(e.k) || e.st === 'dead' || e.safe || !isOut(e) || ahead < -4 || ahead > reach + 6) continue;
    if (Math.abs(e.y - (e.lift || 0) - p.y) > height) continue;
    hits = 1;
    hitEnemy(e, weapon.damage * (ICY.includes(e.k) ? 2 : 1), d, 'flame');
    if (!(e.fire > 0) && canGo(e, d)) e.dir = d; // elfelé rohan
    ignite(e, burn);
  }
  if (hits) count('hits', game.gun);
}

// eddig ér a csóva: a fal, a zárt ajtó megfogja
function reachOf(x, y, d, range) {
  for (let far = 8; far < range; far += 6) if (solidP(x + d * far, y)) return far;
  return range;
}

function jet(x, y, d, end) {
  for (let i = 0; i < 5; i++) {
    const vx = d * rnd(190, 270),
      l = Math.min(rnd(0.3, 0.46), Math.max(0.08, (end - x) / vx));
    game.particles.push({ k: 'j', x: x + d * i * 3, y, vx, vy: rnd(-13, 13), l, l0: l, g: -60, r: rnd(11, 16), sd: rnd(9), lit: !i });
  }
  if (Math.random() < 0.3) smoke(end - d * 10, y - 12, 1, d, [70, 62, 58]);
  light(x + d * 8, y + 4, 36, 0.05);
}

export function ignite(e, time) {
  if (!(e.fire > 0) && e.st !== 'dead') {
    e.singe = TICK;
    speak(e, 'burning', 0.6);
  }
  e.fire = Math.max(e.fire || 0, time);
}

// Igaz, ha a tűz elől rohan, és ebben a lépésben nem azt teszi, amit magától tenne.
export function updateFire(e, dt) {
  if (!(e.fire > 0)) return false;
  e.fire -= dt;
  const top = e.y - (e.lift || 0);
  if (Math.random() < dt * 26) {
    const l = rnd(0.3, 0.6);
    game.particles.push({ k: 'f', x: e.x + rnd(-7, 7), y: top - rnd(2, 34), vx: 0, vy: -24, l, l0: l, g: 0, r: rnd(4, 8), sd: rnd(9) });
  }
  if (poolAt(e.x, e.y)) {
    e.fire = 0;
    smoke(e.x, top - 12, 8);
    return false;
  }
  if ((e.singe -= dt) <= 0) {
    e.singe = TICK;
    hitEnemy(e, 0.5, e.dir, 'flame');
    if (e.st === 'dead') return true;
  }
  if (!isSoldier(e.k) || isBoss(e.k)) return false;
  for (const o of game.entities)
    if (o !== e && isFoe(o.k) && o.st !== 'dead' && !(o.fire > 0) && isOut(o) && Math.abs(o.x - e.x) < 14 && Math.abs(o.y - e.y) < 10)
      ignite(o, 2.6);
  heatBreakables(e.x - 8, e.x + 8, e.y, dt, null);
  e.sh = false;
  if (e.st === 'cov') e.st = 'rec';
  if (!canGo(e, e.dir)) e.dir = -e.dir;
  if (canGo(e, e.dir)) step(e, RUSH, e.dir, dt);
  anim(e, 'panic', dt);
  if (e.fire <= 0) Object.assign(e, { st: 'rec', t: 0.5, lost: 0, beat: null });
  return true;
}

// sercegés, amíg a teremben valaki ég
let crackle = 0;
export function updateCrackle(dt) {
  if ((crackle -= dt) > 0 || !game.entities.some((e) => e.fire > 0 && e.st !== 'dead' && inRoom(e))) return;
  crackle = rnd(0.09, 0.2);
  SFX.crackle();
}
