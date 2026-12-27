// A világ egy lépése (1/60 másodperc).
import { RUN_GAIT } from '../../content/animations/gaits.js';
import { ITEMS, PICKUPS } from '../../content/items/index.js';
import { SEAL } from '../../content/levels/breakables.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { CHARACTERS, isFoe } from '../core/characters.js';
import { TILE } from '../core/constants.js';
import { $ } from '../core/dom.js';
import { FAINT } from '../core/health.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { noticeBridge, updateBeam, updateEye, updateSwitch, updateTimer } from './beams.js';
import { eatRation, isBreakable, updateBreakable } from './breakables.js';
import { updateBombs, updateBullets } from './bullets.js';
import { updateDrone } from './drone.js';
import { updateEnemy } from './enemies/index.js';
import { isGunPickup, pickUpGun } from './guns.js';
import { pickUp } from './inventory.js';
import { noteLamp, tickRun } from './journal.js';
import { pickUpKey } from './keys.js';
import { noticeFall } from './passage.js';
import { updatePlayer } from './player.js';
import { storeLamp } from './save.js';
import { updateSurvivor } from './survivors.js';
import { tasks } from './tasks.js';
import { hud, say } from '../ui/hud.js';
import { keys, taps } from '../ui/input.js';
import { saveBeams } from '../world/beam-state.js';
import { setCam } from '../world/camera.js';
import { inRoom, liftAt, solidP } from '../world/grid.js';

const captive = CHARACTERS.M;

// a felvonó sebessége (képpont másodpercenként): Korommal, Korommal hosszú úton, illetve üresen, amikor hívják
const LIFT = { ride: 52, far: 95, call: 150 };

// Aki nyomva tartja a ↑ vagy a ↓ gombot, megállás nélkül, egyre gyorsabban megy tovább.
function rideOn(lift) {
  const next = lift.i + (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (next === lift.i || !lift.stops[next] || liftAt(game.player.x, game.player.y, 4) !== lift) return false;
  lift.i = next;
  lift.far = true;
  return true;
}

export function updateGame(dt) {
  game.time += dt;
  game.stats.t += dt;
  tickRun(dt);
  for (const k in taps) taps[k] -= dt;
  if (game.messageTime > 0 && (game.messageTime -= dt) <= 0) $('msg').hidden = true;
  game.shake = Math.max(0, game.shake - dt);
  game.fade = Math.max(0, game.fade - dt * 2.4);
  const id = game.levelIndex;
  updatePlayer(dt);
  beatHeart(dt);
  if (game.mode !== 'play' || id !== game.levelIndex) return;
  setCam();
  updateDrone(dt);
  for (const e of game.entities) {
    if (e.k === 'E') {
      const ty = e.stops[e.i] * TILE;
      if (Math.abs(ty - e.y) > 0.5) {
        const on = game.player.g && game.player.st !== 'climb' && liftAt(game.player.x, game.player.y);
        const speed = e.own ? ITEMS.levitator.speed : on !== e ? LIFT.call : e.far ? LIFT.far : LIFT.ride,
          m = clamp(ty - e.y, -speed * dt, speed * dt);
        e.y += m;
        if (on) game.player.y = e.y;
        // a keskeny lebegtetőn középre húzza, hogy ne súrolja a falat
        if (on === e && e.own) game.player.x += clamp(e.x + 12 - game.player.x, -40 * dt, 40 * dt);
      } else if (e.mv && rideOn(e)) e.y = ty;
      else {
        e.y = ty;
        e.mv = 0;
        e.far = false;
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
    // az időzár akkor is jár, ha Korom már másik teremben van
    if (e.k === 'timer') updateTimer(e, dt);
    else if (e.k === 'eye') updateEye(e, dt);
    if (!inRoom(e)) continue;
    if (e.k === 'S') e.near &&= Math.abs(e.x - game.player.x) < 26;
    if (e.k === 'bridge') noticeBridge(e);
    else if (e.k === 'switch') updateSwitch(e, dt);
    else if (e.k === 'fall') noticeFall(e, dt);
    if (isBreakable(e)) {
      updateBreakable(e, dt);
      continue;
    }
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
      if (e.k === SEAL) takeSeal(e);
      if (e.k === 'ration') eatRation(e);
      if (e.k === 'K') pickUpKey(e);
      if (PICKUPS[e.k]) pickUp(e);
      if (isGunPickup(e.k)) pickUpGun(e);
      if (e.k === 'S' && !e.near) reachLamp(e);
      if (e.k === 'B' && !e.seen) {
        e.seen = 1;
        say('Bombák vannak benne.', 2.5);
      }
    }
  }
  updateBullets(dt);
  updateBombs(dt);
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

function takeSeal(e) {
  e.done = 1;
  SFX.pick();
  hud();
  const { done, total } = tasks().find(({ name }) => name === 'Pecsét');
  say(done < total ? `Pecsét: ${done}/${total}.` : 'Megvan az összes pecsét!', 3);
}

// Aki alig él, annak hallani a szívét; minél kevesebb van hátra, annál szaporább.
function beatHeart(dt) {
  const p = game.player;
  if (p.hp > FAINT || p.st === 'dead') return void (p.beat = undefined);
  p.beat = (p.beat ?? 9) + dt;
  if (p.beat < (p.hp <= 1 ? 0.72 : 1.05)) return;
  p.beat = 0;
  SFX.heart();
}

// Minden odaéréskor ment, de csak akkor szól, ha nem ez volt az utolsó lámpás.
function reachLamp(e) {
  const isNew = game.checkpoint.x !== e.x || game.checkpoint.y !== e.y;
  e.near = true;
  game.checkpoint = { x: e.x, y: e.y, beams: saveBeams() };
  storeLamp();
  noteLamp();
  if (!isNew) return;
  SFX.pick();
  say('A lámpás ég. Innen folytathatod.', 2.5);
}
