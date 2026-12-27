// A kiszabadított rab útja: megdörzsöli a csuklóját, feltápászkodik, megköszöni, elszalad, és elnyeli a sötét.
// Csak járható padlón fut: a falnál, a szakadék szélén hátat fordít, és a háttér homályába vész.
import { FLEE_GAIT } from '../../content/animations/gaits.js';
import { anim } from '../animation/animator.js';
import { CHARACTERS } from '../core/characters.js';
import { clamp, smooth } from '../core/math.js';
import { game } from '../core/state.js';
import { isGround, isWall } from '../world/grid.js';

export const GO = 2.1; // ennyi idő múlva indul futni (a „freed” mozdulat hossza)
const RAMP = 0.3; // ennyi idő alatt gyorsul fel
const EXIT = 0.9; // ennyi idő alatt nyeli el a sötét
const DEPTH = 19; // ilyen mélyre megy
const REACH = 96; // legfeljebb ennyit fut a padlón
const ENOUGH = 48; // ha Koromtól elfelé ennyi helye van, arra indul

// meddig mehet arra: amíg fal nem állja útját, és van a lába alatt talaj
function roomTowards(e, d) {
  let n = 0;
  while (n < REACH && isGround(e.x + d * (n + 10), e.y) && !isWall(e.x + d * (n + 10), e.y, 36)) n += 4;
  return n;
}

// a kiszabadításkor dől el, merre és meddig fut
export function planEscape(e) {
  const away = Math.sign(e.x - game.player.x) || 1,
    ahead = roomTowards(e, away),
    back = roomTowards(e, -away),
    turns = ahead < ENOUGH && back > ahead;
  e.away = { dir: turns ? -away : away, dist: turns ? back : ahead };
}

// hol tart: dx, z: elmozdulás; turn: mennyire fordult hátat (0 … −1); speed: ilyen gyorsan szedi a lábát
export function escapeOf(e) {
  if (e.revolt) return { dx: 0, z: 0, turn: 0, alpha: 1 }; // még itt van: a falat bontja
  if (!e.away) return { done: true }; // mentésből jött vissza: rég elment
  const t = e.t - GO;
  if (t < 0) return { dx: 0, z: 0, turn: 0, alpha: 1 };
  const top = CHARACTERS.M.movement.run,
    { dir, dist } = e.away,
    run = t < RAMP ? (top * t * t) / (2 * RAMP) : top * (t - RAMP / 2),
    k = clamp((run - dist) / top / EXIT, 0, 1);
  return {
    go: true,
    dx: dir * Math.min(run, dist),
    z: -DEPTH * smooth(k * 1.3),
    turn: -smooth(k * 2),
    alpha: 1 - smooth((k - 0.65) / 0.35),
    speed: k > 0 ? top * 0.5 : top * Math.min(1, t / RAMP),
    done: k >= 1,
  };
}

// a felkelés (revolt.js) után: innen ugyanúgy menekül, mint bárki; dir nélkül Koromtól elfelé
export function resumeEscape(e, dir) {
  if (dir) e.away = { dir, dist: roomTowards(e, dir) };
  else planEscape(e);
  e.revolt = null;
  e.t = GO;
}

export function updateFreed(e, dt) {
  const s = escapeOf(e);
  if (s.done) return;
  if (!s.go) {
    e.dir = Math.sign(game.player.x - e.x) || e.dir;
    return anim(e, 'freed', dt);
  }
  e.dir = e.away.dir;
  e.ph += (dt * s.speed) / (FLEE_GAIT.c * CHARACTERS.M.model.scale);
  anim(e, 'flee', dt);
}
