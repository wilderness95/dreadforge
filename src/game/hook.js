// A láncos kampó. Ha ellenfél áll előtte, magához rántja, az elszédül, és el lehet rúgni. Ha szakadék vagy egy
// emelettel magasabb perem van előtte, átlendül rá. Rajzolása: render/scene/objects.js
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { isBoss, isSoldier } from '../core/characters.js';
import { TILE } from '../core/constants.js';
import { clamp, lerp, smooth } from '../core/math.js';
import { perk } from '../core/perks.js';
import { game } from '../core/state.js';
import { dizzy } from './enemies/tossed.js';
import { dustPuff, spark } from './particles.js';
import { busy } from './inventory.js';
import { say } from '../ui/hud.js';
import { inRoom, isBridge, isGround, liftAt, solidP, wallBetween } from '../world/grid.js';

const RANGE = 130; // ilyen messzire ér el a lánc
const SPEED = 270; // ennyivel húzza magát (képpont/mp)

const reachOf = () => RANGE * (perk('lanc') ? 1.6 : 1);

// a legközelebbi ellenfél előtte, egy szinten, fal nélkül
function foeAhead(p) {
  return game.entities
    .filter((e) => {
      const ahead = (e.x - p.x) * p.dir;
      return (
        isSoldier(e.k) &&
        !isBoss(e.k) &&
        e.st !== 'dead' &&
        inRoom(e) &&
        Math.abs(e.y - p.y) < 8 &&
        ahead > 26 &&
        ahead < reachOf() &&
        !wallBetween(p.x, e.x, p.y)
      );
    })
    .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
}

// a röppálya egy pontja (másodfokú Bézier-görbe)
const along = (h, k) => [
  lerp(lerp(h.x0, h.cx, k), lerp(h.cx, h.x1, k), k),
  lerp(lerp(h.y0, h.cy, k), lerp(h.cy, h.y1, k), k),
];

// elfér-e végig: sehol nem megy falon, padlón át
function isFree(h) {
  for (let k = 0.05; k < 0.96; k += 0.05) {
    const [x, y] = along(h, k);
    if (solidP(x, y - 6) || solidP(x, y - 24)) return false;
  }
  return true;
}

const canStand = (x, y) => isGround(x, y) && !solidP(x, y - 8) && !solidP(x, y - 28);

const STOREY = 3 * TILE;

// Melyik padló szintjén áll. A levegőben, felvonón a legközelebbié (a termek 3., 6. és 9. sora), hogy ne a padlóba érkezzen.
const floorOf = (p) =>
  p.g && !liftAt(p.x, p.y) ? p.y : Math.round((p.y - 2 * TILE) / STOREY) * STOREY + 2 * TILE;

// Túlpart egy rés vagy tüske mögött, ugyanazon a szinten. Ahová sugárhíd való, ott nem visz át: azt a kapcsoló gyújtja.
function across(p, y) {
  let gap = !isGround(p.x, y);
  for (let d = 12; d <= reachOf(); d += 6) {
    const x = p.x + p.dir * d;
    if (solidP(x, y - 8) || isBridge(Math.floor(x / TILE), Math.floor((y + 1) / TILE))) return null;
    if (!isGround(x, y)) gap = true;
    else if (gap && canStand(x + p.dir * 8, y)) {
      const x1 = x + p.dir * 8;
      return { x1, y1: y, cx: (p.x + x1) / 2, cy: y - 14, ax: (p.x + x1) / 2, ay: y - 46 };
    }
  }
  return null;
}

// egy emelettel följebb lévő perem, amely alatt nyílás van
function upward(p, y) {
  const y1 = y - STOREY;
  for (let d = 10; d <= reachOf() * 0.8; d += 6) {
    const x = p.x + p.dir * d;
    if (!canStand(x, y1) || solidP(x - p.dir * 14, y1 + 8)) continue;
    const x1 = x + p.dir * 6,
      way = { x1, y1, cx: x - p.dir * 18, cy: y1 - 26, ax: x, ay: y1 - 2 };
    if (canStand(x1, y1) && isFree({ x0: p.x, y0: p.y, ...way })) return way;
  }
  return null;
}

// Igaz, ha a gombnyomást elhasználta. Állva vagy levegőben hívható.
export function throwHook() {
  const p = game.player,
    foe = p.g && foeAhead(p);
  if (foe) {
    const heavy = foe.k === 'H';
    // a páncélost nem bírja elmozdítani, csak megtántorítja
    foe.yank = { from: foe.x, to: heavy ? foe.x - p.dir * 14 : p.x + p.dir * 22, t: 0, daze: heavy ? 0.7 : 1.5 };
    dizzy(foe);
    foe.dir = -p.dir;
    foe.flung = null;
    game.chain = { foe, until: game.time + 0.3 };
    SFX.swing();
    SFX.clang();
    busy('aim', 0.28, () => {});
    return true;
  }
  const y = floorOf(p),
    side = across(p, y),
    way = side && isFree({ x0: p.x, y0: p.y, ...side }) ? side : upward(p, y);
  if (!way) {
    if (p.g) say('Nincs mibe akasztani a kampót.', 1.2);
    return false;
  }
  const hk = { x0: p.x, y0: p.y, ...way };
  hk.time = clamp(Math.hypot(hk.x1 - hk.x0, hk.y1 - hk.y0) / SPEED, 0.3, 0.7);
  Object.assign(p, { hk, st: 'hook', t: 0, vx: 0, vy: 0, g: false, crouch: false });
  SFX.swing();
  SFX.clang();
  spark(way.ax, way.ay, 8, '#ffe2a0', 60, 120);
  return true;
}

export function updateHook(dt) {
  const p = game.player,
    { hk } = p;
  p.t += dt;
  const k = smooth(Math.min(1, p.t / hk.time));
  [p.x, p.y] = along(hk, k);
  anim(p, k < 0.6 ? 'jump' : 'fall', dt);
  if (p.t < hk.time) return;
  Object.assign(p, { st: 'free', g: true, x: hk.x1, y: hk.y1, fallY: hk.y1, vx: 0, vy: 0, ld: 0.5 });
  SFX.thud();
  dustPuff(p.x, p.y, 4);
}
