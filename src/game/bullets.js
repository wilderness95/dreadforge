// A lövedékek és a bombák útja, és hogy mit találnak el.
// Az ellenfél golyója nem válogat: Koromot, a rabokat és a saját társait is eltalálja.
import { ITEMS } from '../../content/items/index.js';
import { SFX } from '../../content/sounds/effects.js';
import { CHARACTERS, isFoe } from '../core/characters.js';
import { ROOM_W, TILE } from '../core/constants.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { shootEye } from './beams.js';
import { shootBreakable } from './breakables.js';
import { boom, hitEnemy, hitInnocent, hurt, isInnocent } from './combat.js';
import { dodges } from './dodge.js';
import { updateDisc } from './enemies/overseer.js';
import { isOut } from './enemies/senses.js';
import { mark } from './marks.js';
import { dustPuff, spark } from './particles.js';
import { inRoom, solidP } from '../world/grid.js';

const { body, defense } = CHARACTERS.hero;

// world: a lelassult világ ideje; Korom golyóját a lassítás nem fogja (dodge.js)
export function updateBullets(own, world = own) {
  for (const b of game.bullets) {
    const dt = b.who ? world : own;
    for (let i = 0; i < 3 && b.l > 0; i++) {
      const from = b.from ?? b.x;
      b.from = undefined;
      b.x += (b.vx * dt) / 3;
      if (
        hitsWall(b) ||
        shootBreakable(b, from) ||
        (!b.who && shootEye(b, from)) ||
        (b.who && hitsPlayer(b)) ||
        hitsAnyone(b)
      )
        b.l = 0;
    }
    b.l -= dt;
  }
  game.bullets = game.bullets.filter((b) => b.l > 0);
}

function hitsWall(b) {
  const isInside = b.x >= game.cam.x && b.x <= game.cam.x + ROOM_W;
  if (isInside && !solidP(b.x, b.y)) return false;
  if (isInside) {
    const d = Math.sign(b.vx);
    spark(b.x - d * 3, b.y, 5, '#ffd98a');
    dustPuff(b.x - d * 3, b.y, 2);
    mark('hole', b.x + d * rnd(1, 4), b.y + rnd(-2, 2), b.pierce ? 2.6 : rnd(1.1, 1.8), 12);
    if (b.pierce) SFX.nail();
  }
  return true;
}

// Guggolva kisebb a célpont, de az ellenfelek fegyvere (27 képpont magasan) így is eléri; golyó elől lapulni kell.
const CROUCH_HEIGHT = 30;

function hitsPlayer(b) {
  const p = game.player,
    height = p.an === 'crouch' && p.out.hh < 10 ? Math.min(CROUCH_HEIGHT, body.hitHeight) : body.hitHeight;
  if (
    Math.abs(b.x - p.x) >= body.hitHalfWidth ||
    b.y <= p.y - height ||
    b.y >= p.y ||
    (defense.cover && p.st === 'cover') ||
    p.st === 'dead' ||
    dodges(b.who) ||
    p.inv > 0
  )
    return false;
  hurt(b.damage, undefined, b.who);
  return true;
}

function hitsAnyone(b) {
  const dir = Math.sign(b.vx);
  for (const e of game.entities) {
    if (e === b.who || !CHARACTERS[e.k]) continue;
    const { hitHalfWidth, hitHeight } = CHARACTERS[e.k].body,
      foot = e.y - (e.lift || 0);
    if (Math.abs(b.x - e.x) >= hitHalfWidth || b.y >= foot || b.y <= foot - (e.cower ? 20 : e.job && !e.free ? 42 : hitHeight)) continue;
    const close = !b.who && b.close && Math.abs(e.x - b.start) < b.close.range ? b.close : undefined,
      damage = b.damage * (close?.damage ?? 1);
    if (b.pierce && b.through?.includes(e)) continue;
    if (isFoe(e.k) && hitEnemy(e, damage, dir, b.who ? 'friendly' : undefined, { close, pierce: b.pierce })) {
      if (!(b.pierce > 1)) return true;
      // a szegecs továbbmegy a mögötte állóba
      b.pierce--;
      (b.through ??= []).push(e);
      continue;
    }
    if (isInnocent(e) && inRoom(e)) {
      hitInnocent(e, b.damage, dir, b.who);
      return true;
    }
  }
  return false;
}

export function updateBombs(dt) {
  for (const b of game.bombs) {
    b.t -= dt;
    (b.disc ? updateDisc : b.glides ? glide : fly)(b, dt);
    if (b.t <= 0 && !b.disc) boom(b);
  }
  game.bombs = game.bombs.filter((b) => b.t > 0);
}

// Ami földet érve szétcsapódik (attack.contact), az nem pattog.
function fly(b, dt) {
  b.vy += 330 * dt;
  let n = b.x + b.vx * dt;
  if (b.attack.contact && (solidP(n, b.y - 3) || touchesPlayer(b))) b.t = 0;
  else if (solidP(n, b.y - 3)) b.vx *= -0.35;
  else b.x = n;
  n = b.y + b.vy * dt;
  if (solidP(b.x, n) && b.attack.contact && b.vy > 0) {
    b.y = Math.floor(n / TILE) * TILE - 1;
    b.t = 0;
  } else if (solidP(b.x, n)) {
    b.vy *= -0.35;
    b.vx *= 0.6;
    if (Math.abs(b.vy) > 25) SFX.step();
  } else b.y = n;
}

const touchesPlayer = (b) =>
  Math.abs(b.x - game.player.x) < 9 && b.y < game.player.y && b.y > game.player.y - body.hitHeight && !dodges(b.from);

// A siklóbomba egyenesen halad, és bármihez ér, robban.
function glide(b, dt) {
  const { speed } = ITEMS.glider;
  b.vx += (b.dir * speed - b.vx) * Math.min(1, dt * 5);
  const x = b.x + b.vx * dt;
  if ((b.hum -= dt) <= 0) {
    b.hum = 0.16;
    SFX.buzz(0.35);
  }
  const target = game.entities.some(
    (e) =>
      isFoe(e.k) &&
      e.st !== 'dead' &&
      isOut(e) &&
      Math.abs(e.x - x) < CHARACTERS[e.k].body.hitHalfWidth + 3 &&
      Math.abs(e.y - (e.lift || 0) - b.y - 10) < 24,
  );
  if (target || solidP(x + b.dir * 6, b.y)) b.t = 0;
  else b.x = x;
}
