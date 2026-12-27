// Az összes mozdulat. Egy mozdulat = egy függvény, ami pózt ad vissza.
import { FLEE_GAIT, RUN_GAIT, WALK_GAIT } from './gaits.js';
import { ROLL_KEYS } from './roll.js';
import { footCycle } from '../../src/animation/gait.js';
import { hermiteKeys, keyframes, mixPose, pose } from '../../src/animation/pose.js';
import { JOBS } from '../levels/jobs.js';
import { holdOf } from '../models/weapons/holds.js';
import { CHARACTERS, isHuge } from '../../src/core/characters.js';
import { TAU, clamp, lerp, smooth } from '../../src/core/math.js';
import { game } from '../../src/core/state.js';

// A Hajcsár egy kézzel tartja a korbácsot, a másik ökle a csípője mellett van.
const whipHand = (e, q, sway = 0) => (e.k === 'J' ? Object.assign(q, { gx: 2.4 + sway, gh: -10.6, ga: -0.7, gz: 6, ow: 0, ox: 2.2 - sway, oh: -11.4 }) : q);

// szabad kéz: nincs benne fegyver
const BARE = { nw: 0, ow: 0 };

// A dolgozó rabok körbe-körbe ismétlődő mozdulata. A szerszám a fegyver helyén van (gx, gh, ga),
// a két keze a nyelét fogja. e.clock: a saját órája, ettől nem egyszerre csapnak le.
const working = (e, job, keys) => keyframes((e.clock || 0) % JOBS[job].period, keys.map(([t, q]) => [t, pose({ fx: 7, bx: -6.4, br: -0.2, ...q })]));

export const CLIPS = {
  idle(e) {
    const b = Math.sin(game.time * 2.2 + (e.x0 || 0)),
      q = pose({ hh: 19.75 + b * 0.12, tl: 0.03 + b * 0.012, gh: -8.6 + b * 0.35, ga: -0.42 + b * 0.02, hr: Math.sin(game.time * 0.6 + (e.x0 || 0)) * 0.1 });
    if (e.k !== 'hero') return whipHand(e, q);
    const t = e.at % 9,
      glance = smooth((t - 2.3) / 0.64) - smooth((t - 3.7) / 0.82),
      up = smooth((t - 6) / 0.75) - smooth((t - 7.1) / 0.66);
    const rest = pose({
      hh: 19.96 + b * 0.1,
      hx: -0.36,
      tl: -0.065 + b * 0.014,
      tb: 0.105,
      tw: -0.52,
      fx: -2.1,
      bx: 2.55,
      gx: 5.2,
      gh: -0.35 + b * 0.08,
      gz: 4.65,
      ga: 2.66 + b * 0.01,
      ow: 0,
      ox: 2.23,
      oh: -14.53,
      look: glance * 1.22 - up * 0.34,
      hr: 0.05 + 0.08 * glance - 0.24 * up + b * 0.025,
      ...holdOf(e).rest,
    });
    if (holdOf(e).rest)
      return keyframes(e.at, [
        [0.2, q],
        [0.6, rest],
      ]);
    return keyframes(e.at, [
      [0.32, q],
      [0.64, pose({ gx: 6, gh: -6, gz: 3.8, ga: 1.28, ow: 0.25, ox: 4, oh: -10 })],
      [1.04, rest],
    ]);
  },
  run(e) {
    const f = e.ph,
      A = footCycle(RUN_GAIT, f),
      B = footCycle(RUN_GAIT, f + 0.5),
      s = Math.sin(TAU * f),
      c = Math.cos(2 * TAU * (f - 0.14)),
      o = pose({
        hh: 17.9 - c * 1.4,
        hx: 0.6,
        tl: 0.27 + c * 0.03,
        tb: 0.13,
        hr: -0.24,
        tw: -Math.cos(TAU * f) * 1.7,
        fx: A[0],
        fh: A[1],
        fr: A[2],
        bx: B[0],
        bh: B[1],
        br: B[2],
        gx: 1.9 + s * 1.1,
        gh: -8.2 + c * 0.7,
        ga: 0.62 + c * 0.05 - s * 0.06,
      });
    if (e.k === 'M')
      Object.assign(o, { nw: 0, ow: 0, nx: -Math.cos(TAU * f) * 8 + 1, nh: -7 + Math.abs(s) * 2, ox: Math.cos(TAU * f) * 8 + 2, oh: -7 + Math.abs(s) * 2 });
    return o;
  },
  walk(e) {
    const f = e.ph,
      A = footCycle(WALK_GAIT, f),
      B = footCycle(WALK_GAIT, f + 0.5),
      c = Math.cos(2 * TAU * (f - 0.05)),
      hv = isHuge(e.k);
    const q = pose({
      hh: 19.1 - c * (hv ? 0.8 : 0.45),
      tl: (hv ? 0.16 : 0.09) + Math.sin(TAU * f) * (hv ? 0.05 : 0.02),
      tb: 0.08,
      tw: -Math.cos(TAU * f) * (hv ? 1.5 : 0.9),
      fx: A[0],
      fh: A[1] * (hv ? 1.25 : 1),
      fr: A[2],
      bx: B[0],
      bh: B[1] * (hv ? 1.25 : 1),
      br: B[2],
      gx: 1.8,
      gh: -8.4 + c * 0.3,
      ga: -0.4 + Math.sin(TAU * f) * 0.04,
      hr: Math.sin(game.time * 0.9 + (e.x0 || 0)) * 0.14,
    });
    return whipHand(e, q, -Math.cos(TAU * f) * 2.2);
  },
  skid() {
    return pose({ hh: 16.4, hx: -1.4, tl: -0.16, fx: 8.5, fr: 0.28, bx: -4, gx: 2.6, gh: -7, ga: 0.5, hr: 0.1 });
  },
  aim() {
    const b = Math.sin(game.time * 2.6);
    return pose({ hh: 18.5 + b * 0.08, tl: 0.1, tb: 0.1, hr: -0.02, fx: 5.8, bx: -6.2, br: -0.08, gx: 3.6, gh: -2.4 + b * 0.12, ga: b * 0.012, tw: -0.6 });
  },
  back() {
    return pose({ rear: 1, hh: 16.5, tl: 0.06, tb: -0.1, hr: 0.02, look: 0.28, fx: -7.2, bx: 7.2, ga: Math.PI, ow: 0, ox: 8, oh: -11.65 });
  },
  crouch(e) {
    const moving = Math.abs(e.vx) > 12,
      A = moving ? footCycle(WALK_GAIT, e.ph) : [8, 0],
      B = moving ? footCycle(WALK_GAIT, e.ph + 0.5) : [-9, 0];
    const legs = { hh: 7.9 + 0.12 * Math.sin(game.time * 3), hx: -3, fx: A[0] * 0.8, fh: A[1] * 0.55, bx: B[0] * 0.8, bh: B[1] * 0.55 };
    const low = pose({ ...legs, tl: 0.66, tb: -0.24, hr: -0.12, gx: 3.2, gh: e.aim > 0 ? -2.8 : -5.3, ga: e.aim > 0 ? 0 : 0.22 });
    if (e.back <= 0) return low;
    const rear = { ...CLIPS.back(), ...legs, tl: 0.43, tb: -0.48, ox: 8, oh: -7 };
    return mixPose(low, rear, smooth(e.back / 0.14));
  },
  cover() {
    const b = Math.sin(game.time * 3.4);
    return pose({ cv: 1, hh: 18.6 + b * 0.1, tl: 0, tb: 0, tw: 2.125, fx: 0, bx: 0, gx: 5, gh: -6 + b * 0.12, ga: Math.PI / 2 });
  },
  reload(e) {
    const u = (e.at * 1.7) % 1;
    return pose({
      hh: 18.2,
      tl: -0.05,
      tb: 0.1,
      hr: 0.35,
      fx: 4,
      bx: -3.8,
      gx: 1.4,
      gh: -8,
      ga: 0.75,
      ow: u < 0.55 ? 0 : 1,
      ox: lerp(2, 6, smooth(u * 2)),
      oh: lerp(-13, -7, smooth(u * 2)),
    });
  },
  jump() {
    return pose({ hh: 19.4, hx: 0.5, tl: 0.3, tb: 0.12, hr: -0.22, fx: 8.6, fh: 7.4, fr: 0.1, bx: -11, bh: 3, br: -1.2, gx: 3, gh: -5.6, ga: 0.85, tw: -1.2 });
  },
  fall(e) {
    const w = Math.sin(e.at * 13) * 0.8;
    return pose({
      hh: 19,
      tl: 0.06,
      hr: 0.22,
      fx: 5.5,
      fh: 4 + w,
      fr: -0.3,
      bx: -5.5,
      bh: 6 - w,
      br: -0.9,
      gx: 3.6,
      gh: -3.4 + w * 0.4,
      ga: 1.05,
      ow: 0,
      ox: -7,
      oh: 1.5 + w,
    });
  },
  roll() {
    return hermiteKeys(clamp(game.player.t / CHARACTERS.hero.movement.roll.time, 0, 1), ROLL_KEYS);
  },
  climb() {
    const c = game.player.cl,
      u = c.down ? 1 - game.player.t : game.player.t,
      H = { nw: 0, ow: 0 };
    return keyframes(u, [
      [0, pose({ ...H, hh: 13, tl: 0.42, nx: 3, nh: -10, ox: 4, oh: -9, hr: -0.4 })],
      [0.1, pose({ ...H, hh: 12, tl: 0.45, nx: -4, nh: -10, ox: -2, oh: -10, hr: -0.5 })],
      [0.22, pose({ ...H, hh: 19.8, tl: 0.02, fx: 2, bx: -3, br: -0.9, fr: -0.9, nx: 3, nh: 12, ox: 4, oh: 12, hr: -0.45 })],
      [0.42, pose({ ...H, hh: 19.7, tl: 0.05, fx: 4, fh: 2, fr: -0.8, bx: -4.5, bh: 1, br: -1, hr: -0.4, nx: 3, nh: 12, ox: 4, oh: 12 })],
      [0.56, pose({ ...H, hh: 19.5, tl: -0.05, fx: -1.5, fh: 0.5, fr: -0.9, bx: -4, bh: 3, br: -1.1, hr: -0.4, nx: 3, nh: 12, ox: 4, oh: 12 })],
      [0.7, pose({ ...H, hh: 19, tl: 0.4, tb: 0.2, fx: 4.6, fh: 5.5, fr: -0.2, bx: -3, bh: 0, br: -1, hr: -0.2, nx: 6, nh: -4, ox: 7, oh: -4 })],
      [0.84, pose({ ...H, hh: 12.5, hx: -1, tl: 0.85, tb: 0.3, fx: 5.6, fh: 0.4, bx: -7, bh: 2.5, br: -1, hr: -0.5, nx: 4, nh: -11, ox: 6, oh: -11 })],
      [1, pose({ ...H, hh: 16, tl: 0.32, fx: 5, bx: -4.6, nx: 2, nh: -11.5, ox: 3, oh: -11 })],
    ]);
  },
  act(e) {
    const j = Math.sin(e.at * 26) * 0.7;
    return keyframes(e.at, [
      [0, pose({ nw: 0, ow: 0, hh: 16, tl: 0.3 })],
      [0.14, pose({ nw: 0, ow: 0, hh: 14.6, tl: 0.4, fx: 7, bx: -6, nx: 8.6, nh: -1 + j, ox: 9.6, oh: 1 - j, hr: -0.15 })],
      [0.4, pose({ nw: 0, ow: 0, hh: 14.2, tl: 0.42, fx: 7, bx: -6, nx: 9 + j * 0.5, nh: -1, ox: 10 - j * 0.5, oh: 1, hr: -0.15 })],
      [0.55, pose({ nw: 0, ow: 0, hh: 16.4, tl: -0.12, fx: 7, bx: -6.4, nx: 4, nh: -3, ox: 5, oh: -1.6, hr: 0 })],
    ]);
  },
  drink(e) {
    const gulp = Math.sin(e.at * 20) * 0.03;
    return keyframes(e.at, [
      [0, pose({ hh: 19, tl: 0.06, ow: 0, ox: 2, oh: -12, gx: 1.4, gh: -9, ga: -0.5 })],
      [0.22, pose({ hh: 19, tl: 0, hr: -0.1, ow: 0, ox: 4.6, oh: 2.6, gx: 1.4, gh: -9, ga: -0.5 })],
      [0.34, pose({ hh: 19.2, tl: -0.1, hr: -0.42 + gulp, ow: 0, ox: 4.2, oh: 4.6, gx: 1.4, gh: -9, ga: -0.5 })],
      [0.76, pose({ hh: 19.2, tl: -0.12, hr: -0.46 + gulp, ow: 0, ox: 4.2, oh: 4.8, gx: 1.4, gh: -9, ga: -0.5 })],
      [0.9, pose({ hh: 19, tl: 0.06, hr: 0, ow: 0, ox: 4, oh: -9, gx: 1.4, gh: -9, ga: -0.5 })],
    ]);
  },
  pilot() {
    const b = Math.sin(game.time * 2.4),
      { drone, player } = game;
    const up = drone ? clamp((player.y - 34 - drone.y) / 160, -0.3, 0.5) : 0;
    return pose({
      hh: 18.6 + b * 0.1,
      tl: 0.1,
      tb: 0.12,
      hr: 0.1 - up,
      fx: 4.8,
      bx: -4.6,
      nw: 0,
      ow: 0,
      nx: 6.6,
      nh: -5.4 + b * 0.15,
      ox: 7,
      oh: -5.2 - b * 0.15,
    });
  },
  toss(e) {
    return keyframes(e.at, [
      [0, pose({ hh: 17, tl: -0.16, fx: 6, bx: -6, ow: 0, ox: -9, oh: 5, tw: 1.6, gh: -10 })],
      [0.09, pose({ hh: 16.6, tl: -0.2, fx: 6, bx: -6, ow: 0, ox: -9.4, oh: 6.5, tw: 1.8, gh: -10 })],
      [0.2, pose({ hh: 17, tl: 0.42, fx: 8, bx: -6, br: -0.5, ow: 0, ox: 11, oh: 4, tw: -2, gh: -10 })],
      [0.36, pose({ hh: 17, tl: 0.4, fx: 8, bx: -6, ow: 0, ox: 8, oh: -6, tw: -1.6, gh: -10 })],
    ]);
  },
  hurt() {
    return pose({ hh: 16.8, hx: -1.6, tl: -0.3, tb: -0.1, hr: -0.4, fx: 7, fr: 0.25, bx: -5, gx: 4, gh: -5, ga: 0.7, ow: 0, ox: -6, oh: -2 });
  },
  melee(e) {
    return keyframes(e.at, [
      [0, pose({ hh: 17, tl: -0.1, gx: -2, gh: -3, ga: 1 })],
      [0.2, pose({ hh: 17.4, tl: -0.26, fx: 6, bx: -6, gx: -4, gh: 0, ga: 1.5, tw: 1.6 })],
      [0.31, pose({ hh: 16, tl: 0.46, fx: 10, bx: -7, br: -0.5, gx: 7.4, gh: -1.5, ga: 1.15, tw: -1.8 })],
      [0.6, pose({ hh: 16.6, tl: 0.3, fx: 9, bx: -6, gx: 5, gh: -5, ga: 0.7 })],
    ]);
  },
  // Korom ütése: a tus alulról, előre lendül, a cső közben a túlsó válla fölé fordul. A pisztollyal fentről sújt le.
  butt(e) {
    if (e.weapon === 'pistol')
      return keyframes(e.at, [
        [0, pose({ hh: 17.6, tl: 0, gx: 3, gh: -3, gz: 4.6, ga: 0.9, ow: 0, ox: 6, oh: -6 })],
        [0.1, pose({ hh: 18, tl: -0.12, fx: 5, bx: -6, gx: 3.2, gh: 0.2, gz: 7, ga: 1.2, tw: 1.6, ow: 0, ox: 8, oh: -5 })],
        [0.18, pose({ hh: 16.2, hx: 1.5, tl: 0.36, fx: 10, bx: -7, br: -0.5, gx: 10, gh: -3, gz: 3.6, ga: 0.35, tw: -2, ow: 0, ox: 1, oh: -8 })],
        [0.27, pose({ hh: 16.2, hx: 1.5, tl: 0.36, fx: 10, bx: -7, br: -0.5, gx: 9.4, gh: -4.4, gz: 3.6, ga: 0.1, tw: -2, ow: 0, ox: 1, oh: -8 })],
        [0.47, pose({ hh: 17.2, tl: 0.16, fx: 7, bx: -6, gx: 5, gh: -6, gz: 3.6, ga: 0, ow: 0, ox: 2, oh: -10 })],
      ]);
    return keyframes(e.at, [
      [0, pose({ hh: 17.8, tl: 0.04, gx: 2.4, gh: -7, gz: 4.6, ga: 0.75 })],
      [0.09, pose({ hh: 17.4, tl: -0.1, fx: 5, bx: -6, gx: 0.6, gh: -8.2, gz: 5.4, ga: 0.95, gy: -0.1, tw: 1.8 })],
      [0.135, pose({ hh: 16.9, hx: 1, tl: 0.08, fx: 8, bx: -6.6, br: -0.3, gx: 7.4, gh: -7.4, gz: 4.6, ga: 1.55, gy: -0.32, tw: -0.6 })],
      [0.18, pose({ hh: 16.2, hx: 2, tl: 0.26, fx: 10, bx: -7, br: -0.5, gx: 9.4, gh: -4, gz: 3.4, ga: 2.05, gy: -0.42, tw: -2.4 })],
      [0.27, pose({ hh: 16.2, hx: 2, tl: 0.28, fx: 10, bx: -7, br: -0.5, gx: 9.8, gh: -3.4, gz: 3.2, ga: 2.15, gy: -0.44, tw: -2.4 })],
      [0.37, pose({ hh: 16.8, hx: 1, tl: 0.16, fx: 8, bx: -6.4, gx: 7, gh: -6.6, gz: 4.2, ga: 1.5, gy: -0.3, tw: -1 })],
      [0.47, pose({ hh: 17.4, tl: 0.1, fx: 6.4, bx: -6, gx: 3.4, gh: -7.6, gz: 3.6, ga: 0.6 })],
    ]);
  },
  // Eltalálta Koromot: hátravetett fejjel nevet, a szabad kezével rámutat, aztán a hasát fogja.
  laugh(e) {
    const s = Math.sin(e.at * 27),
      base = { hh: 19.3 + s * 0.22, tl: -0.17 + s * 0.02, tb: -0.05 + s * 0.03, hr: -0.36 + s * 0.09, fx: 5, bx: -5, ow: 0 };
    const gun = e.k === 'J' ? { gx: 1.6, gh: -10, ga: -0.6, gz: 6 } : { gx: 1.8, gh: -7.6 + s * 0.2, ga: 0.95 };
    return keyframes(e.at, [
      [0, pose({ ...base, ...gun, tl: 0.1, ox: 5, oh: -6 })],
      [0.16, pose({ ...base, ...gun, ox: 13, oh: -1.4 + s * 0.3 })],
      [0.55, pose({ ...base, ...gun, ox: 13, oh: -1.6 + s * 0.3 })],
      [0.75, pose({ ...base, ...gun, tl: -0.1 + s * 0.03, hr: -0.2 + s * 0.1, ox: 4.6, oh: -8.4 + s * 0.4 })],
    ]);
  },
  // A korbács: a feje fölött hátralendíti, aztán lecsap vele. A szíjat a render/whip.js rajzolja.
  lash(e) {
    const free = { ow: 0, nw: 1 };
    return keyframes(e.at, [
      [0, pose({ ...free, hh: 18.6, tl: 0.02, gx: 3, gh: -7, ga: 0.3, gz: 6, ox: 5, oh: -8 })],
      [0.18, pose({ ...free, hh: 18.4, tl: -0.16, fx: 5, bx: -6, gx: -1.5, gh: 5, ga: 1.7, gz: 6.4, tw: 1.6, ox: 8, oh: -5 })],
      [0.34, pose({ ...free, hh: 18.2, tl: -0.24, hr: -0.1, fx: 5.4, bx: -6.4, gx: -3.6, gh: 7.6, ga: 2.3, gz: 6.4, tw: 2.2, ox: 10, oh: -3 })],
      [0.45, pose({ ...free, hh: 16.4, hx: 1.6, tl: 0.34, fx: 10, bx: -7, br: -0.5, gx: 10, gh: 0.6, ga: 0.02, gz: 4.6, tw: -2.2, ox: -3, oh: -8 })],
      [0.6, pose({ ...free, hh: 16.3, hx: 1.6, tl: 0.38, fx: 10, bx: -7, br: -0.5, gx: 9.4, gh: -3.4, ga: -0.35, gz: 4.6, tw: -2.2, ox: -3, oh: -9 })],
      [1, pose({ ...free, hh: 18.6, tl: 0.1, fx: 6, bx: -5.4, gx: 3.4, gh: -9.6, ga: -0.6, gz: 6, ox: 2, oh: -11 })],
    ]);
  },
  /* ---------- Hórém: görnyedten, lógó karokkal ---------- */
  loom(e) {
    const b = Math.sin(game.time * 1.7 + (e.x0 || 0));
    return pose({
      ...BARE,
      hh: 18.4 + b * 0.2,
      tl: 0.3 + b * 0.02,
      tb: 0.16,
      hr: -0.24 + 0.08 * Math.sin(game.time * 0.6),
      fx: 4,
      bx: -4,
      nx: 5,
      nh: -13 + b * 0.3,
      ox: 5.6,
      oh: -12.8 + b * 0.3,
    });
  },
  lumber(e) {
    const f = e.ph,
      A = footCycle(WALK_GAIT, f),
      B = footCycle(WALK_GAIT, f + 0.5),
      s = Math.cos(TAU * f),
      c = Math.cos(2 * TAU * (f - 0.05));
    return pose({
      ...BARE,
      hh: 18 - c * 0.9,
      tl: 0.36 + Math.sin(TAU * f) * 0.06,
      tb: 0.16,
      hr: -0.3,
      tw: -s * 1.6,
      fx: A[0],
      fh: A[1] * 1.3,
      fr: A[2],
      bx: B[0],
      bh: B[1] * 1.3,
      br: B[2],
      nx: 5 - s * 5.4,
      nh: -12.6 + Math.abs(s),
      ox: 5 + s * 5.4,
      oh: -12.6 + Math.abs(s),
    });
  },
  // bömböl: a karját széttárja, aztán a mellét döngeti
  roar(e) {
    const s = Math.sin(e.at * 30),
      pound = Math.sin(e.at * 22),
      open = { ...BARE, fx: 5.6, bx: -5.6, wide: 7 };
    return keyframes(e.at, [
      [0, pose({ ...BARE, hh: 18, tl: 0.3, nx: 5, nh: -12, ox: 5, oh: -12, wide: 2 })],
      [0.2, pose({ ...open, hh: 18.8, tl: 0.16, hr: -0.62 + s * 0.05, nx: 3, nh: -3, ox: 3, oh: -3 })],
      [0.52, pose({ ...open, hh: 19.2, tl: 0.1, hr: -0.7 + s * 0.06, nx: 2.4, nh: -1.6, ox: 2.4, oh: -1.6 })],
      [
        0.7,
        pose({ ...BARE, hh: 18.6, tl: 0.14, hr: -0.5 + s * 0.04, fx: 5.6, bx: -5.6, nx: 6.6 + pound * 2, nh: -6.4, ox: 6.6 - pound * 2, oh: -6.4, wide: 0.6 }),
      ],
    ]);
  },
  // rohamoz: négykézláb-szerűen, a karjával is tolja magát
  charge(e) {
    const f = e.ph,
      A = footCycle(RUN_GAIT, f),
      B = footCycle(RUN_GAIT, f + 0.42),
      s = Math.sin(TAU * f),
      c = Math.cos(TAU * f);
    return pose({
      ...BARE,
      hh: 15.4 + c * 1.6,
      hx: 1,
      tl: 0.86 + s * 0.08,
      tb: 0.2,
      hr: -0.72 - s * 0.05,
      fx: A[0],
      fh: A[1],
      fr: A[2],
      bx: B[0],
      bh: B[1],
      br: B[2],
      nx: 7 + s * 7.4,
      nh: -10.6 - c * 2.4,
      ox: 7 + s * 7.4,
      oh: -10.6 - c * 2.4,
    });
  },
  // két ököllel lesújt
  smash(e) {
    return keyframes(e.at, [
      [0, pose({ ...BARE, hh: 18.4, tl: 0.1, nx: 6, nh: -6, ox: 6, oh: -6 })],
      [0.3, pose({ ...BARE, hh: 19.4, tl: -0.12, hr: -0.3, fx: 5, bx: -6, nx: 7, nh: 7.4, ox: 7, oh: 7.4, wide: 1.6 })],
      [0.42, pose({ ...BARE, hh: 19.4, tl: -0.14, hr: -0.3, fx: 5, bx: -6, nx: 6, nh: 8.6, ox: 6, oh: 8.6, wide: 1.6 })],
      [0.52, pose({ ...BARE, hh: 13.6, hx: 2, tl: 0.92, tb: 0.2, hr: -0.5, fx: 9, bx: -7, br: -0.5, nx: 11, nh: -11.4, ox: 11, oh: -11.4 })],
      [0.9, pose({ ...BARE, hh: 13.8, hx: 2, tl: 0.9, tb: 0.2, hr: -0.45, fx: 9, bx: -7, br: -0.5, nx: 10.6, nh: -11.8, ox: 10.6, oh: -11.8 })],
      [1.3, pose({ ...BARE, hh: 17.6, tl: 0.4, tb: 0.16, hr: -0.28, fx: 6, bx: -5, nx: 6, nh: -12, ox: 6, oh: -12 })],
    ]);
  },
  // jégtömböt szakít ki, és elhajítja
  heave(e) {
    return keyframes(e.at, [
      [0, pose({ ...BARE, hh: 15, tl: 0.8, tb: 0.2, hr: -0.4, fx: 6, bx: -6, nx: 8, nh: -12.6, ox: 8, oh: -12.6 })],
      [0.24, pose({ ...BARE, hh: 15, tl: 0.84, tb: 0.2, hr: -0.4, fx: 6, bx: -6, nx: 8, nh: -13, ox: 8, oh: -13 })],
      [0.5, pose({ ...BARE, hh: 19, tl: -0.1, hr: -0.3, fx: 6, bx: -6.6, nx: 6.4, nh: 8.2, ox: 6.4, oh: 8.2, wide: 1.4 })],
      [0.62, pose({ ...BARE, hh: 17.6, hx: 1.4, tl: 0.44, hr: -0.3, fx: 9, bx: -7, br: -0.4, nx: 13, nh: 3, ox: 13, oh: 3 })],
      [0.95, pose({ ...BARE, hh: 17.6, tl: 0.46, tb: 0.14, hr: -0.3, fx: 8, bx: -6, nx: 8, nh: -9, ox: 8, oh: -9 })],
    ]);
  },
  // nekirohant a falnak: megszédült
  stagger(e) {
    const s = Math.sin(e.at * 5.4);
    return pose({
      ...BARE,
      hh: 16.8,
      hx: -1.4,
      tl: 0.12 + s * 0.12,
      tb: 0.1,
      hr: 0.3 + s * 0.16,
      look: s * 0.4,
      fx: 6,
      fr: 0.1,
      bx: -5.4,
      nx: 3 + s,
      nh: -12,
      ox: 7,
      oh: -1 + s,
    });
  },
  /* ---------- túlélők ---------- */
  stand(e) {
    const b = Math.sin(game.time * 1.9 + (e.x0 || 0));
    return pose({
      nw: 0,
      ow: 0,
      hh: 19.7 + b * 0.1,
      tl: 0.05 + b * 0.012,
      tb: 0.1,
      hr: 0.06 + 0.05 * Math.sin(game.time * 0.7 + (e.x0 || 0)),
      look: 0.2 * Math.sin(game.time * 0.43 + (e.x0 || 0)),
      fx: 2.6,
      bx: -2.8,
      nx: 1.4,
      nh: -12.4 + b * 0.15,
      ox: 2.4,
      oh: -12.2 + b * 0.15,
    });
  },
  // magyaráz: hol az egyik, hol a másik kezét emeli
  talk(e) {
    const t = game.time + (e.x0 || 0),
      beat = Math.sin(t * 5.2),
      near = smooth(Math.sin(t * 1.15) * 1.6),
      far = smooth(Math.sin(t * 1.15 + 2.6) * 1.6);
    return pose({
      nw: 0,
      ow: 0,
      hh: 19.5 + 0.12 * Math.sin(t * 2.1),
      tl: 0.1 + 0.02 * beat,
      tb: 0.1,
      hr: 0.02 + 0.09 * Math.sin(t * 3.4),
      fx: 3.8,
      bx: -3.4,
      nx: lerp(2, 8.4 + beat * 0.7, near),
      nh: lerp(-12, -4.4 + beat * 1.1, near),
      ox: lerp(2.6, 8.8 - beat * 0.7, far),
      oh: lerp(-12, -4.2 - beat * 1.1, far),
    });
  },
  offer() {
    const b = Math.sin(game.time * 3) * 0.2;
    return pose({ nw: 0, ow: 0, hh: 19, tl: 0.2, tb: 0.1, hr: -0.02, fx: 5.4, bx: -4.6, nx: 10.4, nh: -4.2 + b, ox: 11, oh: -4 + b });
  },
  // lekuporodik, a kezét a fejére szorítja
  cower() {
    const s = Math.sin(game.time * 31) * 0.12;
    return pose({ nw: 0, ow: 0, hh: 8.4 + s, hx: -2.4, tl: 0.72, tb: 0.3, hr: 0.62 + s * 0.2, fx: 4.4, bx: -4.8, br: -0.5, nx: 3.4, nh: 5.4, ox: 4, oh: 5.4 });
  },
  shield() {
    return pose({ hh: 17.2, tl: 0.12, fx: 6.4, bx: -6.4, gx: 1, gh: -9, ga: -0.1 });
  },
  bound(e) {
    const b = Math.sin(game.time * 1.7 + (e.x0 || 0)),
      n = Math.abs(game.player.x - e.x) < 70 && Math.abs(game.player.y - e.y) < 20;
    e.lk = lerp(e.lk || 0, n ? 1 : 0, 0.06);
    return pose({
      hh: 9.4 + b * 0.2,
      hx: -1,
      tl: -0.04 + b * 0.03,
      tb: 0.06,
      hr: lerp(0.62, -0.12, e.lk) + b * 0.03,
      fx: -7.6,
      fh: 0.2,
      fr: -1.35,
      bx: -8.8,
      bh: 0.2,
      br: -1.35,
      nw: 0,
      ow: 0,
      nx: 1,
      nh: 12,
      ox: 2,
      oh: 12,
    });
  },
  slain(e) {
    const s = keyframes(e.at, [
      [0, pose({ hh: 10, hx: -3, tl: -0.35, hr: -0.6 })],
      [0.12, pose({ hh: 10, hx: -4, tl: -0.4, hr: -0.7 })],
      [0.5, pose({ hh: 7.6, hx: 0, tl: 0.42, tb: 0.2, hr: 0.95 })],
      [0.8, pose({ hh: 7.2, hx: -0.8, tl: 0.26, tb: 0.2, hr: 0.9 })],
    ]);
    return pose({
      fx: -7.6,
      fh: 0,
      fr: -1.35,
      bx: -8.8,
      bh: 0,
      br: -1.35,
      nw: 0,
      ow: 0,
      nx: 1,
      nh: 12,
      ox: 2,
      oh: 12,
      hh: s.hh,
      hx: s.hx,
      tl: s.tl + Math.sin(e.at * 3) * 0.05 * Math.max(0, 1 - e.at / 3),
      tb: s.tb,
      hr: s.hr,
    });
  },
  // Lehull a lánc: a karja leesik, megdörzsöli a csuklóját, fél térdre áll, felnyomja magát, és a szívére teszi a kezét.
  freed(e) {
    const H = { nw: 0, ow: 0 },
      knees = { ...H, fx: -7.6, fr: -1.3, bx: -8.8, br: -1.3 },
      rub = Math.sin(e.at * 19) * (smooth((e.at - 0.38) / 0.12) - smooth((e.at - 0.92) / 0.12));
    const q = keyframes(e.at, [
      [0, pose({ ...knees, hh: 9.4, hx: -1, hr: 0.3, nx: 1, nh: 12, ox: 2, oh: 12 })],
      [0.24, pose({ ...knees, hh: 8.6, hx: -1, tl: 0.3, hr: 0.6, nx: 4, nh: -9, ox: 4.6, oh: -9 })],
      [0.45, pose({ ...knees, hh: 9.4, tl: 0.14, hr: 0.4, nx: 7, nh: -6.4, ox: 7.4, oh: -5.8 })],
      [0.95, pose({ ...knees, hh: 9.6, tl: 0.08, hr: -0.18, nx: 7, nh: -6.4, ox: 7.4, oh: -5.8 })],
      [1.22, pose({ ...H, hh: 11.4, tl: 0.44, hr: 0.1, fx: 5.6, bx: -8, br: -1.2, nx: 6.4, nh: -9, ox: 3.4, oh: -11 })],
      [1.5, pose({ ...H, hh: 16.2, tl: 0.36, hr: -0.05, fx: 4.6, bx: -5.6, br: -0.5, nx: 4, nh: -10.4, ox: 3, oh: -11 })],
      [1.7, pose({ ...H, hh: 19.5, tl: 0.03, hr: -0.08, fx: 3, bx: -3, nx: 1.6, nh: -12, ox: 2.4, oh: -12 })],
      [1.88, pose({ ...H, hh: 19.1, tl: 0.28, tb: 0.12, hr: 0.42, fx: 3, bx: -3.4, nx: 3.9, nh: -2.6, ox: 2.4, oh: -12 })],
      [2.1, pose({ ...H, hh: 19, tl: 0.16, hr: 0, fx: 5, bx: -4, nx: 2, nh: -9.4, ox: 2, oh: -10 })],
    ]);
    return { ...q, nx: q.nx + rub, ox: q.ox - rub };
  },
  // A kiszabadult rab futása: előredőlve, a karját a lábával ellentétesen lendítve, néha hátrasandítva.
  flee(e) {
    const f = e.ph,
      A = footCycle(FLEE_GAIT, f),
      B = footCycle(FLEE_GAIT, f + 0.5),
      c = Math.cos(TAU * f),
      bob = Math.cos(2 * TAU * (f - 0.12)),
      glance = smooth((e.at - 0.35) / 0.2) - smooth((e.at - 0.8) / 0.2);
    return pose({
      nw: 0,
      ow: 0,
      hh: 17.8 - bob * 1.1,
      hx: 0.5,
      tl: 0.32 + bob * 0.04,
      tb: 0.1,
      hr: -0.24,
      look: glance,
      tw: -c * 1.6,
      fx: A[0],
      fh: A[1],
      fr: A[2],
      bx: B[0],
      bh: B[1],
      br: B[2],
      nx: -1.5 - c * 5.5,
      nh: -8.2 + Math.max(0, -c) * 3.4,
      ox: -1.5 + c * 5.5,
      oh: -8.2 + Math.max(0, c) * 3.4,
    });
  },
  // A felkelő dolgozó: a szerszámot két kézre fogva rohan a falnak.
  rush(e) {
    const f = e.ph,
      A = footCycle(FLEE_GAIT, f),
      B = footCycle(FLEE_GAIT, f + 0.5),
      bob = Math.cos(2 * TAU * (f - 0.12));
    return pose({
      hh: 17.6 - bob * 1.1,
      hx: 0.5,
      tl: 0.36 + bob * 0.04,
      tb: 0.1,
      hr: -0.3,
      tw: -Math.cos(TAU * f),
      fx: A[0],
      fh: A[1],
      fr: A[2],
      bx: B[0],
      bh: B[1],
      br: B[2],
      gx: 3,
      gh: -7 + bob * 0.5,
      ga: 0.7,
    });
  },
  // A felkelő öntő: maga elé tartott, teli kanállal rohan.
  lug(e) {
    const f = e.ph,
      A = footCycle(FLEE_GAIT, f),
      B = footCycle(FLEE_GAIT, f + 0.5),
      bob = Math.cos(2 * TAU * (f - 0.12));
    return pose({
      hh: 17.6 - bob * 0.9,
      hx: 0.5,
      tl: 0.3 + bob * 0.03,
      hr: -0.22,
      fx: A[0],
      fh: A[1],
      fr: A[2],
      bx: B[0],
      bh: B[1],
      br: B[2],
      gx: 3,
      gh: -8.4 + bob * 0.3,
      ga: 0.16,
    });
  },
  // hátralendíti a kanalat, aztán előrecsapja, és kifordítja belőle a vasat
  fling(e) {
    const at = (q) => pose({ fx: 7, bx: -6.4, br: -0.2, ...q });
    return keyframes(e.at, [
      [0, at({ hh: 18, tl: 0.18, gx: 2.5, gh: -9, ga: 0.14 })],
      [0.22, at({ hh: 17.4, tl: -0.06, hr: -0.1, tw: 1.6, gx: -1.5, gh: -7, ga: 0.2 })],
      [0.34, at({ hh: 17, hx: 1, tl: 0.42, tw: -1.4, gx: 5.5, gh: -3.5, ga: 0.5 })],
      [0.5, at({ hh: 17, hx: 1, tl: 0.46, tw: -1.6, gx: 6, gh: -5, ga: -0.6 })],
    ]);
  },
  /* ---------- a dolgozó rabok ---------- */
  pickaxe(e) {
    const ready = { hh: 18.2, tl: 0.16, gx: 3.5, gh: -8, ga: -0.15 },
      wound = { hh: 19.2, tl: -0.12, hr: 0.05, gx: -1.5, gh: 3, ga: 2.25, tw: 1.6 },
      struck = { hh: 16.6, hx: 1.2, tl: 0.42, hr: -0.12, gx: 4.5, gh: -6, ga: -0.35, tw: -1.4, fx: 8 };
    return working(e, 'mine', [
      [0, ready],
      [0.32, { hh: 19, tl: 0.04, gx: 2, gh: -2.5, ga: 1.25, tw: 0.8 }],
      [0.55, wound],
      [0.64, wound],
      [0.74, struck],
      [0.98, { ...struck, gh: -5.4, ga: -0.24 }],
      [1.6, ready],
    ]);
  },
  sledge(e) {
    const ready = { hh: 17.6, tl: 0.24, gx: 3.5, gh: -9.4, ga: -0.7 },
      wound = { hh: 19.2, tl: -0.14, gx: -1.5, gh: 3, ga: 2.4, tw: 1.6 },
      struck = { hh: 15.4, hx: 0.5, tl: 0.6, tb: 0.15, hr: -0.35, gx: 3.5, gh: -9, ga: -0.75, tw: -1.4, fx: 8, bx: -7 };
    return working(e, 'stone', [
      [0, ready],
      [0.4, { hh: 19, tl: 0.02, gx: 2, gh: -2, ga: 1.3, tw: 0.8 }],
      [0.66, wound],
      [0.76, wound],
      [0.86, struck],
      [1.16, { ...struck, ga: -0.64 }],
      [1.8, ready],
    ]);
  },
  chop(e) {
    const ready = { hh: 18, tl: 0.18, gx: 4, gh: -8.5, ga: -0.3 },
      wound = { hh: 19.2, tl: -0.1, gx: -2, gh: 3, ga: 2.3, tw: 1.4 },
      struck = { hh: 16, tl: 0.5, hr: -0.18, gx: 4, gh: -7.5, ga: -0.55, tw: -1.5, fx: 8 };
    return working(e, 'wood', [
      [0, ready],
      [0.3, { hh: 19, tl: 0, gx: 1, gh: -1, ga: 1.5 }],
      [0.5, wound],
      [0.6, wound],
      [0.7, struck],
      [0.96, struck],
      [1.5, ready],
    ]);
  },
  // üllőn kovácsol: a jobbjában a kalapács, a baljával a vasat tartja
  forge(e) {
    const stand = { hh: 18, tl: 0.26, tb: 0.1, hr: 0.14, fx: 6, bx: -5.5, ow: 0, ox: 9.5, oh: -11 },
      rest = { ...stand, gx: 5, gh: -6.5, ga: 0.3 },
      raised = { ...stand, gx: 1.5, gh: -0.5, ga: 1.75, tw: 1 };
    return working(e, 'forge', [
      [0, rest],
      [0.28, raised],
      [0.36, raised],
      [0.46, { ...stand, tl: 0.34, gx: 6.5, gh: -10, ga: -0.35, tw: -0.8 }],
      [0.58, { ...stand, gx: 6, gh: -8, ga: 0.1 }],
      [1, rest],
    ]);
  },
  // tőzeget ás: beszúrja a lapátot, megemeli, és a rakásra borítja
  dig(e) {
    const ready = { hh: 18, tl: 0.3, gx: 3.5, gh: -9, ga: -0.7, fx: 8 },
      deep = { hh: 15.4, tl: 0.7, tb: 0.12, hr: -0.35, gx: 4, gh: -9.6, ga: -1, fx: 9, bx: -7 };
    return working(e, 'peat', [
      [0, ready],
      [0.38, { hh: 18.6, tl: 0.2, gx: 3, gh: -6.5, ga: -0.95, fx: 8 }],
      [0.6, deep],
      [0.9, { ...deep, hh: 15, gx: 4.6, ga: -0.92 }],
      [1.18, { hh: 17.4, tl: 0.36, gx: 3.5, gh: -8, ga: -0.12 }],
      [1.45, { hh: 18.8, tl: 0.1, gx: 4, gh: -4.6, ga: 0.42, tw: -1 }],
      [1.68, { hh: 18.8, tl: 0.1, gx: 4, gh: -4.6, ga: 0.3, tw: -1 }],
      [2.2, ready],
    ]);
  },
  // öntőkanállal a formába csorgatja az olvadt vasat
  pour(e) {
    const carry = { hh: 18, tl: 0.18, gx: 2.5, gh: -9, ga: 0.14 },
      tipped = { hh: 17, tl: 0.3, hr: 0.1, gx: 3.6, gh: -7.5, ga: -0.55 };
    return working(e, 'pour', [
      [0, carry],
      [0.65, { hh: 17.6, tl: 0.22, gx: 4, gh: -8, ga: 0.1 }],
      [1.05, tipped],
      [2.55, { ...tipped, ga: -0.62 }],
      [3, { hh: 17.8, tl: 0.2, gx: 3.5, gh: -8, ga: 0.12 }],
      [3.6, carry],
    ]);
  },
  // eltalálta a korbács: megfeszül a háta, aztán összegörnyed, a bal karját a feje fölé kapja
  cringe(e) {
    const s = Math.sin(e.at * 34) * 0.25 * Math.max(0, 1 - e.at),
      low = { hh: 14.6 + s, hx: -1, tl: 0.62, tb: 0.3, hr: 0.6, gx: 4, gh: -10, ga: -1.05, fx: 7, bx: -6, br: -0.4, ow: 0, ox: 3, oh: 6 };
    return keyframes(e.at, [
      [0, pose({ hh: 19, tl: -0.34, tb: -0.16, hr: -0.6, gx: 3, gh: -9, ga: -0.9, fx: 6, bx: -5, ow: 0, ox: -4, oh: -6 })],
      [0.18, pose(low)],
      [0.6, pose(low)],
      [0.9, pose({ hh: 18, tl: 0.22, hr: 0.1, gx: 3.5, gh: -9, ga: -0.7, fx: 7, bx: -6 })],
    ]);
  },
  // a lelőtt munkás úgy esik el, mint bárki, csak a keze üres
  fallen(e) {
    const q = CLIPS.die(e);
    return { ...q, nw: 0, ow: 0, nx: q.gx, nh: q.gh };
  },
  // falhoz szögezve: a feje és a karja lóg, a lába nem éri a földet
  pinned(e) {
    const swing = Math.sin(e.at * 7) * 0.12 * Math.max(0, 1 - e.at / 1.6);
    return pose({
      ly: 5,
      hh: 19.4,
      hx: -1,
      tl: -0.1 + swing * 0.3,
      tb: 0.16,
      hr: 0.85 + swing,
      fx: 1.6 + swing * 9,
      fh: 0.6,
      fr: -0.75,
      bx: -2.4 + swing * 7,
      bh: 1.2,
      br: -0.85,
      ow: 0,
      ox: 2 + swing * 10,
      oh: -13.4,
      gx: 0.6 + swing * 5,
      gh: -12.6,
      ga: -1.35 + swing,
    });
  },
  // ég: hadonászva rohan
  panic(e) {
    const t = game.time * 17 + (e.x0 || 0);
    return Object.assign(CLIPS.flee(e), {
      nw: 1,
      hr: -0.4 + Math.sin(t * 0.7) * 0.25,
      gx: 5 + Math.sin(t) * 2,
      gh: 2 + Math.cos(t) * 3,
      ga: 1.1 + Math.sin(t * 0.9) * 0.5,
      ox: 4 + Math.sin(t + 2) * 3,
      oh: 9 + Math.cos(t + 2) * 3,
    });
  },
  die(e) {
    if ((e.fd || 1) < 0)
      return keyframes(e.at, [
        [0, pose({ tl: -0.35, hr: -0.5, ow: 0, ox: 5, oh: 3, gx: 6, gh: 2, ga: 1 })],
        [0.13, pose({ rt: -0.5, ly: 3.5, hh: 18, tl: -0.25, hr: 0.5, fx: 7, fh: 1, fr: 0.3, bx: 2, bh: 3, ow: 0, ox: 8, oh: 6, gx: 8, gh: 5, ga: 1.2 })],
        [0.36, pose({ rt: -1.3, ly: 6, hh: 18, tl: 0.1, hr: 0.4, fx: 7, bx: 3, bh: 4, ow: 0, ox: 3, oh: 11, gx: 5, gh: 8, ga: 1.8 })],
        [0.48, pose({ rt: -1.57, ly: 3.2, hh: 19, tl: -0.05, hr: -0.2, fx: 2, bx: 3, bh: 4, ow: 0, ox: -3, oh: 10, gx: 3, gh: 9, ga: 1.7 })],
        [0.58, pose({ rt: -1.5, ly: 4.8, hh: 19, fx: 3, bx: 5, bh: 4, ow: 0, ox: 0, oh: 11, gx: 4, gh: 8, ga: 1.7 })],
        [0.72, pose({ rt: -1.57, ly: 3, hh: 19.4, tl: 0, tb: 0, hr: -0.1, fx: 1, bx: 4, bh: 5, ow: 0, ox: -3.4, oh: 9, gx: 2, gh: 8.6, ga: 1.7 })],
      ]);
    return keyframes(e.at, [
      [0, pose({ tl: 0.35, hr: -0.5, ow: 0 })],
      [0.18, pose({ hh: 13, tl: 0.05, hr: -0.3, fx: 5, bx: -7, ow: 0, ox: 1, oh: -12, gh: -11, ga: -1 })],
      [0.42, pose({ hh: 9.4, tl: 0.12, hr: 0.5, fx: -6.6, fr: -1.3, bx: -8, br: -1.3, ow: 0, ox: 2, oh: -12, gx: 1, gh: -12, ga: -1 })],
      [0.8, pose({ hh: 9.4, tl: 0.2, hr: 0.7, fx: -6.6, fr: -1.3, bx: -8, br: -1.3, ow: 0, ox: 2, oh: -12, gx: 1, gh: -12, ga: -1 })],
      [1.06, pose({ rt: 1.1, ly: 3, hh: 16, tl: 0.1, hr: 0.3, fx: -2, bx: -3, fr: -1.2, br: -1.2, ow: 0, ox: 2, oh: 4, gx: -1, gh: 0, ga: -0.6 })],
      [1.2, pose({ rt: 1.53, ly: 3.4, hh: 19, tl: 0.03, hr: -0.2, fx: 0, bx: -1, fr: -1.4, br: -1.4, ow: 0, ox: 1, oh: 10, gx: -3, gh: 4, ga: 1 })],
    ]);
  },
};
