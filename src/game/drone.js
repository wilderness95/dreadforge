// A Vasdongó: távirányítós repülő bomba. Amíg repül, Korom egy helyben áll és védtelen.
import { ITEMS } from '../../content/items/index.js';
import { SFX } from '../../content/sounds/effects.js';
import { isFoe } from '../core/characters.js';
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { boom } from './combat.js';
import { isOut } from './enemies/wraith.js';
import { smoke } from './particles.js';
import { say } from '../ui/hud.js';
import { keys, take } from '../ui/input.js';
import { solidP } from '../world/grid.js';

const SIZE = 5; // ekkora helyen fér át (fél szélesség)

const blocked = (x, y) =>
  solidP(x - SIZE, y - SIZE) || solidP(x + SIZE, y - SIZE) || solidP(x - SIZE, y + SIZE) || solidP(x + SIZE, y + SIZE);

export function launchDrone() {
  const p = game.player,
    y = p.y - 34,
    x = blocked(p.x + p.dir * 12, y) ? p.x : p.x + p.dir * 12;
  p.st = 'pilot';
  p.vx = 0;
  p.crouch = false;
  game.drone = { x, y, vx: 0, vy: -30, dir: p.dir, fuel: ITEMS.drone.fuel, buzz: 0 };
  say('Nyilak: repülés. Q: robbantás.', 3);
}

export function updateDrone(dt) {
  const d = game.drone;
  if (!d) return;
  const { speed, accel } = ITEMS.drone,
    steered = game.player.st === 'pilot';
  // A vezérlés minden lenyomást elhasznál, hogy robbantás után Korom ne ugorjon vagy lőjön tőle.
  const trigger = ['item', 'fire', 'use'].map(take).some(Boolean);
  for (const k of ['up', 'down', 'back', 'crouch', 'next', 'gun', 'melee']) take(k);

  const wantX = steered ? ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * speed : 0,
    wantY = steered ? ((keys.down ? 1 : 0) - (keys.up ? 1 : 0)) * speed : 0;
  d.vx += clamp(wantX - d.vx, -accel * dt, accel * dt);
  d.vy += clamp(wantY - d.vy, -accel * dt, accel * dt);
  if (Math.abs(d.vx) > 8) d.dir = Math.sign(d.vx);

  // a jel csak a teremben ér el
  const x = clamp(d.x + d.vx * dt, game.cam.x + SIZE + 1, game.cam.x + ROOM_W - SIZE - 1),
    y = clamp(d.y + d.vy * dt, game.cam.y + SIZE + 1, game.cam.y + ROOM_H - SIZE - 1);
  if (blocked(x, d.y)) d.vx *= -0.3;
  else d.x = x;
  if (blocked(d.x, y)) d.vy *= -0.3;
  else d.y = y;

  d.fuel -= dt;
  if ((d.buzz -= dt) <= 0) {
    d.buzz = d.fuel < 2 ? 0.07 : 0.11;
    SFX.buzz(Math.hypot(d.vx, d.vy) / speed);
    smoke(d.x - d.dir * 4, d.y + 2, 1, -d.dir, [90, 84, 80]);
  }

  const enemy = game.entities.some(
    (e) =>
      isFoe(e.k) &&
      e.st !== 'dead' &&
      isOut(e) &&
      Math.abs(e.x - d.x) < 13 &&
      d.y < e.y + 2 &&
      d.y > e.y - ({ C: 14, Y: 26 }[e.k] ?? 48),
  );
  const bullet = game.bullets.find((b) => b.who && Math.abs(b.x - d.x) < 7 && Math.abs(b.y - d.y) < 7);
  if (bullet) bullet.l = 0;
  if (trigger || enemy || bullet || d.fuel <= 0 || !steered) {
    game.drone = null;
    if (steered) {
      game.player.st = 'free';
      game.player.cd = 0.3; // a lenyomva tartott tűzgomb ne süsse el rögtön a puskát
    }
    boom({ x: d.x, y: d.y, attack: ITEMS.drone.attack });
  }
}
