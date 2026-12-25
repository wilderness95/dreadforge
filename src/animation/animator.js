// Kiválasztja és átvezeti az animációt, majd ráadja a visszarúgást, találatot, földet érést.
import { CLIPS } from '../../content/animations/clips.js';
import { holdOf } from '../../content/models/weapons/holds.js';
import { mixPose } from './pose.js';
import { bodyTilt, pose3d } from './pose3d.js';
import { ANIMATIONS, CHARACTERS, WEAPONS } from '../core/characters.js';
import { TAU, clamp, lerp, smooth } from '../core/math.js';
import { transform } from '../core/matrix.js';
import { game } from '../core/state.js';

// a testet mindig pontosan a talajra fekteti: a legmélyebb testrész alja éri a padlót
function fitGround(e, k) {
  const p = e.out,
    F = pose3d(e, k).F,
    c = [Math.cos(p.rt), Math.sin(p.rt)];
  let lo = 1e9;
  const pt = (f, q, r) => {
    const v = transform(bodyTilt(p), transform(F[f], q)),
      y = -v[0] * c[1] + (v[1] - p.pv) * c[0] + p.pv;
    lo = Math.min(lo, y - r);
  };
  for (const [f, q, r] of [
    [0, [0, 0, 0], 2.7],
    [0, [-1.2, -0.5, 2], 2.2],
    [0, [-1.2, -0.5, -2], 2.2],
    [1, [-0.8, 3, 0], 2.3],
    [2, [-1, 2.5, 0], 2.6],
    [2, [-0.6, 5, 3.6], 1.9],
    [2, [-0.6, 5, -3.6], 1.9],
    [2, [1, 3.5, 0], 2.4],
    [4, [-0.2, 3, 0], 2.35],
    [4, [-1.6, 1.4, 0], 1.7],
    [5, [0, 3, 0], 1.4],
    [7, [0, 3, 0], 1.4],
    [6, [0, 0, 0], 1.1],
    [8, [0, 0, 0], 1.1],
    [6, [0, 6.6, 0], 0.9],
    [8, [0, 6.6, 0], 0.9],
    [10, [0, 0, 0], 1.5],
    [13, [0, 0, 0], 1.5],
    [10, [-0.4, 5, 0], 1.3],
    [13, [-0.4, 5, 0], 1.3],
  ])
    pt(f, q, r);
  for (const f of [11, 14]) for (const x of [-1.4, 1.5, 4]) pt(f, [x, -1.2, 0], 0.7);
  p.ly = -lo;
}

export function anim(e, n, dt) {
  if (e.an !== n) {
    e.fr = e.pose && { ...e.pose, rt: Math.abs(e.pose.rt - TAU) < Math.PI ? e.pose.rt - TAU : e.pose.rt };
    e.bt = e.fr ? 0 : 9;
    e.an = n;
    e.at = 0;
  } else {
    e.at += dt;
    e.bt += dt;
  }
  e.k === 'O' && (e.shw = lerp(e.shw ?? 1, e.sh && !e.bare ? 1 : 0, Math.min(1, dt * 12)));
  const T0 = CLIPS[n](e),
    q = smooth(e.bt / ANIMATIONS[n].blend);
  e.pose = q >= 1 ? T0 : mixPose(e.fr, T0, q);
  const armed = e === game.player && WEAPONS[e.weapon];
  if (armed && (n === 'run' || n === 'walk' || n === 'skid')) {
    e.pose.nw = e.pose.ow = 1;
    // futás közben is előretartja azt a fegyvert, amivel közben lőni tud
    if (armed.stand === 0)
      Object.assign(
        e.pose,
        mixPose(e.pose, { ...e.pose, gx: 3.6, gh: -2.4, ga: 0.02, tl: 0.16 }, clamp(e.aim / 0.15, 0, 1)),
      );
  }
  // ráadás: visszarúgás, pumpálás, találat, földet érés
  e.rc = Math.max(0, (e.rc || 0) - dt * 5.2);
  e.fl = Math.max(0, (e.fl || 0) - dt * 4.5);
  e.ld = Math.max(0, (e.ld || 0) - dt * 5);
  e.sg = (e.sg ?? 9) + dt;
  const o = (e.out = { ...e.pose }),
    r = e.rc * e.rc,
    f = Math.sin((e.fl * Math.PI) / 2),
    pm = armed && holdOf(e).pump && e.sg < 0.46 ? Math.sin(clamp((e.sg - 0.17) / 0.27, 0, 1) * Math.PI) : 0,
    bk = Math.cos(o.ga) < 0 ? -1 : 1;
  o.gx -= 3.1 * r * bk;
  o.ga += lerp(0.34, 0.06, o.rear) * r * bk + pm * 0.13 * (1 - o.rear);
  o.tl -= lerp(0.2, 0.045, o.rear) * r * bk + 0.42 * f + pm * 0.03;
  o.hr += 0.2 * r - 0.35 * f;
  o.pu = -3.4 * pm;
  o.gh -= pm * 0.6;
  o.hh -= 5.2 * smooth(e.ld) + f * 1.4;
  o.tl += 0.3 * smooth(e.ld);
  o.hx -= r * 0.9 * bk;
  // fegyverváltás: leengedi, és a másikat emeli fel
  e.swap = Math.max(0, (e.swap || 0) - dt * 4);
  o.gh -= 7 * Math.sin(e.swap * Math.PI) * (1 - o.rear);
  o.ga -= 0.8 * Math.sin(e.swap * Math.PI) * (1 - o.rear);
  if (e.k === 'hero') {
    const follow = 1 - Math.exp(-8 * dt);
    e.hairSpeed = lerp(e.hairSpeed || 0, Math.min(1, Math.abs(e.vx || 0) / CHARACTERS.hero.movement.run), follow);
    e.hairLook = lerp(e.hairLook || 0, o.look, follow);
  }
  if (n === 'roll' || (e === game.player && Math.abs(o.rt) > 0.02 && n !== 'die')) fitGround(e, e.k);
  const w = e.dir - (e.fs ?? e.dir);
  e.fs = (e.fs ?? e.dir) + clamp(w, -dt * 19, dt * 19);
}
