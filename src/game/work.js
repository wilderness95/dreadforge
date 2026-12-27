// A dolgozó rab: fejt, követ tör, vasat önt. Ha a hajcsár lecsap rá, összerándul, aztán egy ideig szaporázza.
import { JOBS } from '../../content/levels/jobs.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { isGround, isWall } from '../world/grid.js';
import { spark } from './particles.js';

const OUCH = 0.9; // ennyi ideig görnyed az ütés után
const RUSH = 4.5; // ennyi ideig dolgozik utána gyorsabban
const HASTE = 1.45;

// merre áll a munkadarabja: ahol van neki hely a padlón
export function workSide(e) {
  const clear = (d) => [16, 28].every((n) => isGround(e.x + d * n, e.y) && !isWall(e.x + d * n, e.y, 30));
  const usual = Math.floor(e.x / 24) % 2 ? 1 : -1;
  if (clear(usual)) return usual;
  return clear(-usual) ? -usual : usual;
}

// megütötték
export function flog(e) {
  if (!e.job) return;
  e.ouch = OUCH;
  e.rush = RUSH;
  e.an = ''; // két egymás utáni ütésre kétszer rándul össze
}

export function updateWorker(e, dt) {
  if (e.ouch > 0) {
    e.ouch -= dt;
    return anim(e, 'cringe', dt);
  }
  const job = JOBS[e.job];
  e.rush = Math.max(0, (e.rush || 0) - dt);
  const before = (e.clock ?? e.x0) % job.period;
  e.clock = (e.clock ?? e.x0) + dt * (e.rush ? HASTE : 1);
  const now = e.clock % job.period,
    passed = (at) => before < at && now >= at;
  anim(e, job.clip, dt);

  const x = e.x + e.dir * job.at[0],
    y = e.y - job.at[1];
  if (passed(job.hit)) {
    SFX[job.sound]();
    spark(x, y, 6, job.chips, 55, 220);
  }
  if (passed(job.toss))
    for (let i = 0; i < 9; i++)
      game.particles.push({
        x: x + rnd(-3, 3),
        y: y - 24 + rnd(-2, 2),
        vx: e.dir * rnd(8, 48),
        vy: rnd(-40, 4),
        l: rnd(0.35, 0.6),
        c: job.chips,
        g: 260,
      });
  if (job.pour) {
    const [from, to] = job.pour;
    if (passed(from)) SFX[job.sound]();
    if (now > from + 0.15 && now < to && Math.random() < dt * 16) spark(x, y, 1, job.chips, 42, 160);
  }
}
