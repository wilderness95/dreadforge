// Átjáró a vízesés mögött: Korom hátat fordít, besétál a víz mögé, és a párjánál lép elő.
import { WALK_GAIT } from '../../content/animations/gaits.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { clamp, lerp, smooth } from '../core/math.js';
import { game } from '../core/state.js';
import { say } from '../ui/hud.js';
import { setCam } from '../world/camera.js';

const TIME = 0.8; // ennyi ideig tart be, és ennyi ideig ki
const DEPTH = 19; // ilyen mélyre megy a víz mögé

export const fallAt = (p) =>
  game.entities.find((e) => e.k === 'fall' && Math.abs(e.x - p.x) < 14 && Math.abs(e.y - p.y) < 4);

export function enterFall(fall) {
  const p = game.player;
  p.st = 'pass';
  p.t = 0;
  p.vx = 0;
  p.crouch = false;
  p.pass = { from: fall, x: p.x, out: false };
  SFX.splash();
}

export function updatePassage(dt) {
  const p = game.player,
    { pass } = p,
    k = clamp((p.t += dt) / TIME, 0, 1);
  p.inv = Math.max(p.inv, 0.05);
  p.ph += (dt * 46) / WALK_GAIT.c;
  if (!pass.out) {
    p.x = lerp(pass.x, pass.from.x, smooth(k * 1.6));
    p.turn = -smooth(k * 2.4);
    p.z = -DEPTH * smooth(k * 1.25 - 0.25);
    game.fade = Math.max(game.fade, clamp((k - 0.62) / 0.34, 0, 1));
    if (k >= 1) cross(p, pass);
  } else {
    p.turn = 1 - smooth(k * 2.2 - 1.2);
    p.z = -DEPTH * (1 - smooth(k * 1.3));
    if (k >= 1) {
      p.st = 'free';
      p.z = p.turn = 0;
      p.pass = null;
    }
  }
  anim(p, 'walk', dt);
}

function cross(p, pass) {
  const { from } = pass,
    { to } = from;
  pass.out = true;
  p.t = 0;
  p.x = to.x;
  p.y = p.fallY = to.y;
  game.fade = 1;
  setCam();
  SFX.splash();
  if (from.found || !from.secret) return;
  from.found = true;
  game.stats.secrets++;
  SFX.secret();
  say('Titkos helyet találtál a víz mögött.', 4);
}

// Aki megáll a víz előtt, megérezheti, hogy van mögötte valami.
export function noticeFall(e, dt) {
  const p = game.player;
  if (e.found || e.hinted || !e.secret) return;
  e.near = p.st === 'free' && Math.abs(p.vx) < 5 && fallAt(p) === e ? (e.near || 0) + dt : 0;
  if (e.near < 1.6) return;
  e.hinted = true;
  say('Huzat jön a víz mögül.', 3);
}
