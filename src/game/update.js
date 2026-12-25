// A világ egy lépése (1/60 másodperc).
import { RUN_GAIT } from '../../content/animations/gaits.js';
import { ITEMS, PICKUPS } from '../../content/items/index.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { CHARACTERS, isFoe } from '../core/characters.js';
import { ROOM_W, TILE } from '../core/constants.js';
import { $ } from '../core/dom.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { noticeBridge, updateBeam, updateSwitch } from './beams.js';
import { boom, hitEnemy, hitInnocent, hurt, isDodging, isInnocent } from './combat.js';
import { updateDrone } from './drone.js';
import { updateEnemy } from './enemies/index.js';
import { isGunPickup, pickUpGun } from './guns.js';
import { pickUp } from './inventory.js';
import { spark } from './particles.js';
import { noticeFall } from './passage.js';
import { updatePlayer } from './player.js';
import { updateSurvivor } from './survivors.js';
import { hud, say } from '../ui/hud.js';
import { taps } from '../ui/input.js';
import { saveBeams } from '../world/beam-state.js';
import { setCam } from '../world/camera.js';
import { inRoom, liftAt, solidP } from '../world/grid.js';

const { body, defense } = CHARACTERS.hero;
const captive = CHARACTERS.M;

export function updateGame(dt) {
  game.time += dt;
  game.stats.t += dt;
  for (const k in taps) taps[k] -= dt;
  if (game.messageTime > 0 && (game.messageTime -= dt) <= 0) $('msg').hidden = true;
  game.shake = Math.max(0, game.shake - dt);
  game.fade = Math.max(0, game.fade - dt * 2.4);
  const id = game.levelIndex;
  updatePlayer(dt);
  if (game.mode !== 'play' || id !== game.levelIndex) return;
  setCam();
  updateDrone(dt);
  for (const e of game.entities) {
    if (e.k === 'E') {
      const ty = e.stops[e.i] * TILE;
      if (Math.abs(ty - e.y) > 0.5) {
        const speed = e.own ? ITEMS.levitator.speed : 52;
        const m = clamp(ty - e.y, -speed * dt, speed * dt),
          on = game.player.g && game.player.st !== 'climb' && liftAt(game.player.x, game.player.y);
        e.y += m;
        if (on) game.player.y = e.y;
        // a keskeny lebegtetőn középre húzza, hogy ne súrolja a falat
        if (on === e && e.own) game.player.x += clamp(e.x + 12 - game.player.x, -40 * dt, 40 * dt);
      } else {
        e.y = ty;
        e.mv = 0;
        if (
          game.player.g &&
          !liftAt(game.player.x, game.player.y) &&
          game.player.x > e.x - 44 &&
          game.player.x < e.x + e.w + 44
        ) {
          const i = e.stops.indexOf(Math.round(game.player.y / TILE));
          if (i >= 0 && i !== e.i) {
            e.i = i;
            e.mv = 1;
            SFX.gate();
          }
        }
      }
      continue;
    }
    if ('DW6'.includes(e.k)) {
      if (!e.closed) e.open = Math.min(1, e.open + dt * 1.6);
      continue;
    }
    if (e.k === 'bridge' || e.k === 'barrier') updateBeam(e, dt);
    if (!inRoom(e)) continue;
    if (e.k === 'bridge') noticeBridge(e);
    else if (e.k === 'switch') updateSwitch(e, dt);
    else if (e.k === 'fall') noticeFall(e, dt);
    if (isFoe(e.k)) updateEnemy(e, dt);
    else if (e.k === 'N') updateSurvivor(e, dt);
    else if (e.k === 'M') {
      if (e.free || e.dead) e.t += dt;
      if (e.free && e.t > 0.85) {
        e.ph += (dt * captive.movement.run) / RUN_GAIT.c;
        e.dir = 1;
      } else if (!e.dead && !e.free) e.dir = Math.sign(game.player.x - e.x) || 1;
      anim(e, e.dead ? 'slain' : e.free ? (e.t > 0.85 ? 'run' : 'freed') : 'bound', dt);
    } else if (
      Math.abs(e.x - game.player.x) < 13 &&
      Math.abs(e.y - game.player.y) < 8 &&
      !e.done &&
      game.player.st !== 'dead'
    ) {
      if (e.k === 'K') {
        e.done = 1;
        game.keyCount++;
        SFX.pick();
        say('Megvan a kulcs.', 3);
        hud();
      }
      if (PICKUPS[e.k]) pickUp(e);
      if (isGunPickup(e.k)) pickUpGun(e);
      if (e.k === 'S' && !(game.checkpoint.x === e.x && game.checkpoint.y === e.y)) {
        game.checkpoint = { x: e.x, y: e.y, beams: saveBeams() };
        SFX.pick();
        say('A lámpás ég. Innen folytathatod.', 2.5);
      }
      if (e.k === 'B' && !e.seen) {
        e.seen = 1;
        say('Bombák vannak benne.', 2.5);
      }
    }
  }
  for (const b of game.bullets) {
    for (let i = 0; i < 3 && b.l > 0; i++) {
      b.x += (b.vx * dt) / 3;
      if (solidP(b.x, b.y) || b.x < game.cam.x || b.x > game.cam.x + ROOM_W) {
        b.l = 0;
        if (b.x >= game.cam.x && b.x <= game.cam.x + ROOM_W) {
          spark(b.x - Math.sign(b.vx) * 3, b.y, 5, '#ffd98a');
        }
        break;
      }
      if (b.who) {
        if (
          Math.abs(b.x - game.player.x) < body.hitHalfWidth &&
          b.y >
            game.player.y -
              (game.player.an === 'crouch' && game.player.out.hh < 10
                ? Math.min(26, body.hitHeight)
                : body.hitHeight) &&
          b.y < game.player.y &&
          !(defense.cover && game.player.st === 'cover') &&
          !isDodging() &&
          game.player.st !== 'dead' &&
          game.player.inv <= 0
        ) {
          b.l = 0;
          hurt(b.damage, undefined, b.who);
        }
      } else
        for (const e of game.entities)
          if (
            isFoe(e.k) &&
            e.st !== 'dead' &&
            Math.abs(b.x - e.x) < CHARACTERS[e.k].body.hitHalfWidth &&
            b.y < e.y - (e.lift || 0) &&
            b.y > e.y - (e.lift || 0) - CHARACTERS[e.k].body.hitHeight &&
            hitEnemy(e, b.damage, Math.sign(b.vx))
          ) {
            b.l = 0;
            break;
          } else if (
            isInnocent(e) &&
            inRoom(e) &&
            Math.abs(b.x - e.x) < CHARACTERS[e.k].body.hitHalfWidth &&
            b.y < e.y &&
            b.y > e.y - (e.cower ? 20 : CHARACTERS[e.k].body.hitHeight)
          ) {
            hitInnocent(e, b.damage, Math.sign(b.vx));
            b.l = 0;
            break;
          }
    }
    b.l -= dt;
  }
  game.bullets = game.bullets.filter((b) => b.l > 0);
  for (const b of game.bombs) {
    b.t -= dt;
    b.vy += 330 * dt;
    let n = b.x + b.vx * dt;
    if (solidP(n, b.y - 3)) b.vx *= -0.35;
    else b.x = n;
    n = b.y + b.vy * dt;
    if (solidP(b.x, n)) {
      b.vy *= -0.35;
      b.vx *= 0.6;
      if (Math.abs(b.vy) > 25) SFX.step();
    } else b.y = n;
    if (b.t <= 0) boom(b);
  }
  game.bombs = game.bombs.filter((b) => b.t > 0);
  for (const q of game.particles) {
    q.l -= dt;
    q.vy += q.g * dt;
    if (q.k === 'd') {
      q.vx *= 1 - 2.6 * dt;
      q.vy *= 1 - 1.2 * dt;
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    if (q.va) q.a += q.va * dt;
    if (q.g > 0 && solidP(q.x, q.y)) {
      q.vx *= 0.4;
      q.vy *= -0.32;
      q.y -= 2;
      if (q.va) q.va *= 0.4;
    }
  }
  game.particles = game.particles.filter((q) => q.l > 0);
  for (const f of game.flashes) f.l -= dt;
  game.flashes = game.flashes.filter((f) => f.l > 0);
}
