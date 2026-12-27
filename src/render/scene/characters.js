// A szereplők a képkockán: Korom, ellenfelek, vakféreg, rabok, és a címlap nagy figurája.
import { anim } from '../../animation/animator.js';
import { JOBS } from '../../../content/levels/jobs.js';
import { pack, plant } from '../../animation/rig.js';
import { CHARACTERS, isSoldier } from '../../core/characters.js';
import { clamp, hash, lerp, rnd, smooth } from '../../core/math.js';
import { mulMat, placeModel, transform, vAdd } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { escapeOf } from '../../game/escape.js';
import { THEMES } from '../../../content/themes/index.js';
import { inRoom } from '../../world/grid.js';
import { prepareFigure } from '../figure.js';
import { drawModel } from '../mesh.js';
import { sprite } from '../sprites.js';
import { addDraw, addFigure, addLight, addModel } from './collector.js';

export const titleHero = { k: 'hero', dir: 1, fs: 1, ph: 0, show: 1, x0: 0 };

export function addCharacters() {
  for (const e of game.entities) {
    if (!inRoom(e)) continue;
    if (e.k === 'C') addWorm(e);
    else if (e.k === 'Y') addHound(e);
    else if (e.k === 'F') addWraith(e);
    else if ('b7'.includes(e.k)) addLurker(e);
    else if ('q8'.includes(e.k)) addScorpion(e);
    else if (isSoldier(e.k)) addEnemy(e);
  }
  if (game.mode === 'title') addTitleHero();
  else if (!game.player.hidden) addPlayer(); // az editorban lehet pálya kezdőhely nélkül
}

function addPlayer() {
  const p = game.player,
    dead = p.st === 'dead',
    cov = p.st === 'cover';
  const bl = p.inv > 0.09 && !dead && p.st !== 'roll' ? 0.82 + 0.18 * Math.sin(game.time * 30) : 1;
  // a vízesés mögé lépve elfordul, és elnyeli a sötét
  const depth = p.z || 0,
    turn = p.turn || 0,
    shade = clamp(1 + depth / 21, 0.1, 1),
    { yaw } = CHARACTERS.hero.model;
  const figure = prepareFigure('hero', p, p.x, p.y, {
    cover: cov,
    z: depth,
    yaw: turn ? lerp(yaw, (Math.sign(turn) * Math.PI) / 2, Math.abs(turn)) : undefined,
    tint: cov ? [0.34, 0.34, 0.4] : [shade, shade, shade],
    rim: cov ? 0.2 : 1.15 * shade,
    alpha: bl,
  });
  addFigure(figure);
  if (p.an === 'drink' && p.at < 0.82) {
    const [x, y, z] = figure.wp(figure.P3.hand2);
    addModel('potion', placeModel(x, y + 2, z + 1, { s: 0.5, roll: p.dir * (p.at < 0.26 ? 0.2 : 1.9) }), { em: 0.5 });
  }
  if (!dead && shade > 0.6) {
    addLight(p.x - p.dir * 10, p.y - 46, 74, [150, 165, 200], cov ? 0.25 : 1.15, 34);
    addLight(p.x + p.dir * 26, p.y - 34, 70, [255, 200, 150], cov ? 0.15 : 0.75, 30);
  }
}

function addTitleHero() {
  anim(titleHero, 'idle', 1 / 60);
  const X = game.cam.x + 304,
    Y = game.cam.top + 204;
  addFigure(prepareFigure('hero', titleHero, X, Y, { s: 4.52, rim: 1.15, yaw: 0.84, tint: [0.68, 0.68, 0.78] }));
  addLight(X + 55, Y - 174, 155, [255, 166, 109], 2.35, 58);
  addLight(X - 78, Y - 134, 175, [112, 162, 235], 2.15, 22);
  addLight(X - 8, Y - 209, 114, [225, 212, 205], 0.85, 64);
  addLight(X + 36, Y - 18, 85, [154, 182, 234], 1.75, 26);
}

function addEnemy(e) {
  const { x, y } = e;
  const dead = e.st === 'dead';
  if (dead && e.t > 6) return;
  // akit leforráztak: még izzik rajta a vas, a bőre megfeketedett
  const scalded = e.scald !== undefined,
    burn = scalded ? clamp(1 - (game.time - e.scald) / 3, 0, 1) : 0;
  if (burn || e.fire > 0) addLight(x, y - 16, 54, [255, 130, 40], dead ? 1.3 * burn : 1.7, 14);
  if (e.pin?.stuck) addModel('rivet', placeModel(x - e.pin.d * 5, y - 36, 9, { s: 1.7, roll: e.pin.d > 0 ? 0 : Math.PI, yaw: -0.5 }), {});
  const cv2 = e.st === 'cov',
    f = prepareFigure(e.k, e, x, y - (cv2 ? 1 : 0), {
      tint: scalded ? [0.55, 0.42, 0.36] : cv2 ? [0.35, 0.35, 0.4] : [1, 1, 1],
      rim: cv2 ? 0.15 : 1,
      alpha: e.born && game.time - e.born < 0.8 ? (game.time - e.born) / 0.8 : dead ? clamp(6 - e.t, 0, 1) : e.st === 'leave' ? clamp(e.t - 0.25, 0, 1) : 1,
      glow: burn ? [0.2 * burn * burn, 0.05 * burn * burn, 0] : e.w > 0 ? [0.5, 0.16, 0.08] : [0, 0, 0],
      sd: x % 50,
    });
  addFigure(f);
  if ('h9'.includes(e.k)) return addYetiExtras(e, f, dead);
  if (!dead) {
    // hátulról derengő fény, hogy a sötét falból is kiváljon az alakja
    if (!cv2) addLight(x - e.dir * 11, y - 46, 66, [150, 165, 200], 0.9, 32);
    const h = f.wp(f.P3.hd),
      al = ['wind', 'fire', 'alert', 'lash'].includes(e.st);
    sprite(
      h[0] + e.dir * 2.6,
      h[1] - 2.2,
      h[2] + 6,
      2.6,
      2.2,
      0,
      0,
      e.k === 'O' ? [255, 40, 20] : [255, 110, 30],
      al ? 0.8 : 0.3,
    );
    addLight(h[0] + e.dir * 12, h[1] - 1, 30, e.k === 'O' ? [255, 40, 24] : [255, 110, 36], al ? 1.3 : 0.7, 10);
    if (e.k === 'O') {
      const c = f.wp(vAdd(f.P3.ch, [4, -3, 0]));
      addLight(c[0] + e.dir * 8, c[1], 50, [255, 36, 24], 1.6 + 0.5 * Math.sin(game.time * 4), 14);
      if (e.bare || e.st === 'rage') addBurningCrown(h, e);
    }
    if (e.k === 'H') {
      const c = f.wp(vAdd(f.P3.ch, [4, -3, 0]));
      addLight(c[0] + e.dir * 8, c[1], 42, [255, 120, 30], 1.2, 14);
    }
    if (e.k === '5') {
      // a kohó a hasán és a tégely a hátán
      const heat = 0.85 + 0.15 * Math.sin(game.time * 7 + x * 0.1),
        belly = f.wp(vAdd(f.P3.ch, [4, -6, 0])),
        pot = f.wp(vAdd(f.P3.ch, [-6, 2, 0]));
      addLight(belly[0] + e.dir * 8, belly[1], 62, [255, 130, 40], 2.2 * heat, 16);
      addLight(pot[0], pot[1] - 4, 56, [255, 120, 36], 1.8 * heat, 18);
      sprite(pot[0], pot[1] - 1, pot[2] - 2, 9, 6, 0, 0, [255, 120, 36], 0.35 * heat);
      if (Math.random() < 0.12)
        game.particles.push({
          x: pot[0],
          y: pot[1] - 3,
          vx: rnd(-10, 10),
          vy: rnd(-46, -20),
          l: rnd(0.4, 0.8),
          c: '#ffb24a',
          g: 20,
        });
    }
  }
}

// a Felvigyázó utolsó szakaszában lángra kap a koronája
function addBurningCrown(h, e) {
  const flicker = 0.85 + 0.15 * Math.sin(game.time * 23 + Math.sin(game.time * 9) * 2);
  for (const [dx, size] of [
    [-3.6, 7],
    [0, 10],
    [3.6, 7],
  ])
    sprite(
      h[0] + dx - e.dir,
      h[1] - 6 - size,
      h[2] + 3,
      size * 0.55,
      size * flicker,
      0,
      3,
      [255, 255, 255],
      0.9,
      dx + e.x0,
    );
  addLight(h[0], h[1] - 12, 70, [255, 92, 36], 1.7 * flicker, 16);
  if (Math.random() < 0.2)
    game.particles.push({
      x: h[0] + rnd(-5, 5),
      y: h[1] - 8,
      vx: rnd(-14, 14),
      vy: rnd(-60, -26),
      l: rnd(0.4, 0.9),
      c: '#ff8a3c',
      g: 10,
    });
}

// a szeme, a főnöknél a mellében égő jég, és a tömb, amit épp elhajítani készül
function addYetiExtras(e, f, dead) {
  if (dead) return;
  const h = f.wp(f.P3.hd),
    isKing = e.k === '9',
    angry = !['pat', 'stun'].includes(e.st);
  sprite(h[0] + e.dir * 3, h[1] - 3, h[2] + 8, 2.4, 1.6, 0, 0, [110, 200, 255], angry ? 0.6 : 0.25);
  addLight(h[0] + e.dir * 14, h[1], 30, [120, 200, 255], angry ? 0.8 : 0.4, 12);
  if (isKing) {
    const c = f.wp(vAdd(f.P3.ch, [5, -3, 0]));
    addLight(c[0] + e.dir * 10, c[1], 56, [120, 215, 255], 0.9 + 0.25 * Math.sin(game.time * 3), 16);
  }
  if (e.st !== 'heave' || e.at < 0.2 || e.done) return;
  const a = f.wp(f.P3.hand),
    b = f.wp(f.P3.hand2),
    grown = smooth((e.at - 0.2) / 0.15);
  addModel(
    'crystal',
    placeModel((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2, (a[2] + b[2]) / 2 + 2, { s: 0.75 * grown, sx: 0.65 }),
    {
      t: [0.8, 0.95, 1.1],
      lamp: [0.5, 0.8, 1],
      f: 1,
    },
  );
}

const flash = (e) => (e.w > 0 ? [0.5, 0.16, 0.08] : [0, 0, 0]);

const PAWS = [
  ['pawNear', [6, 0.4, 3.5]],
  ['pawFar', [6, 0.4, -3.5]],
  ['hockNear', [-8.6, 0.4, 3.4]],
  ['hockFar', [-8.6, 0.4, -3.4]],
];

function addHound(e) {
  const { scale, yaw } = CHARACTERS.Y.model,
    dead = e.st === 'dead';
  if (dead && e.t > 6) return;
  const rig = plant(pack('hound', e.rig), PAWS),
    place = placeModel(e.x, e.y - (e.lift || 0), 0, { s: scale, yaw: turned(e, yaw) });
  addModel('hound', place, {
    b: rig.bones,
    f: 1,
    e: flash(e),
    fade: dead ? clamp(6 - e.t, 0, 1) : 1,
    em: dead ? Math.max(0, 1 - e.t) : 1,
    sd: e.x0,
  });
  if (dead) return;
  const [x, y, z] = transform(place, rig.at('head', [16.2, 24.8, 1.7])),
    awake = e.st !== 'pat';
  sprite(x, y, z + 2, 3, 2, 0, 0, [255, 110, 30], awake ? 0.9 : 0.4);
  addLight(x + e.dir * 8, y, 32, [255, 110, 36], awake ? 1.3 : 0.6, 10);
}

const turned = (e, yaw) => yaw + ((1 - (e.fs ?? e.dir)) / 2) * (Math.PI - 2 * yaw);

// Az origója a víz színe; ami alatta van, azt a tócsa elrejti.
function addLurker(e) {
  const { mesh, scale, yaw } = CHARACTERS[e.k].model,
    dead = e.st === 'dead',
    surface = e.y - 5;
  if (dead && e.t > 3) return;
  const rig = pack('lurker', e.rig),
    place = placeModel(e.x, surface, 0, { s: scale, yaw: turned(e, yaw) });
  addModel(mesh, place, {
    b: rig.bones,
    f: 1,
    e: flash(e),
    fade: dead ? clamp(3 - e.t, 0, 1) : 1,
    em: dead ? Math.max(0, 1 - e.t) : 0.9 + 0.25 * Math.sin(game.time * 5 + e.x0),
    cut: surface + 9,
    sd: e.x0,
  });
  if (dead) return;
  const lure = transform(place, rig.at('lure', [15.7, 33, 0]));
  if (lure[1] > surface + 5) return;
  sprite(lure[0], lure[1], lure[2] + 3, 7 * scale, 7 * scale, 0, 0, [150, 255, 110], 0.4);
  addLight(lure[0], lure[1], 66 * scale, [140, 255, 110], 2, 18);
  // a csalija tükröződik a vízen
  sprite(lure[0], surface + 3, 10, 13 * scale, 2, 0, 0, [120, 220, 90], 0.3);
  if (e.k !== '7' || (e.out ?? 0) < 0.4) return;
  const eggs = transform(place, rig.at('waist', [-8, 12, 3]));
  addLight(eggs[0], eggs[1], 60, [255, 160, 50], 1.8, 20);
}

const FEET = [
  ['oddNear', [14.6, 0.2, 12.6]],
  ['evenNear', [6.6, 0.2, 12.6]],
  ['oddFar', [14.6, 0.2, -12.6]],
  ['evenFar', [6.6, 0.2, -12.6]],
];

// amin a hátára fordulva fekszik
const BACK = [
  ['body', [0, 14, 0]],
  ['body', [9, 12.6, 2]],
  ['body', [0, 11, -5.4]],
  ['tail2', [-22, 21, 0]],
  ['tail4', [-11.8, 33, 0]],
  ['clawNear', [26, 13, 8.4]],
  ['clawFar', [26, 13, -8.4]],
];

function addScorpion(e) {
  const { mesh, scale, yaw } = CHARACTERS[e.k].model,
    dead = e.st === 'dead';
  if (dead && e.t > 6) return;
  const isQueen = e.k === '8',
    rig = plant(pack('scorpion', e.rig), dead ? BACK : FEET),
    place = placeModel(e.x, e.y - (e.lift || 0), 0, { s: scale, yaw: turned(e, yaw) }),
    charged = ['wind', 'fling'].includes(e.st) ? 1.7 : 1;
  addModel(mesh, place, {
    b: rig.bones,
    f: 1,
    e: flash(e),
    fade: dead ? clamp(6 - e.t, 0, 1) : 1,
    em: dead ? Math.max(0, 1 - e.t * 0.6) : charged * (0.85 + 0.15 * Math.sin(game.time * 6 + e.x0)),
    sd: e.x0,
  });
  if (dead) return;
  const color = isQueen ? [255, 80, 50] : [255, 180, 60],
    [x, y, z] = transform(place, rig.at('sting', [-7.9, 31.8, 0]));
  sprite(x, y, z + 4, 9 * scale, 8 * scale, 0, 0, color, 0.35 * charged);
  addLight(x, y, 62 * scale, color, 1.7 * charged, 18);
  addLight(e.x - e.dir * 10, e.y - 40, 60, [170, 180, 205], 0.9, 32);
}

// A hasadék mindig látszik a falon; a lény a feketeségből nő ki, a karmai Korom síkjáig érnek.
function addWraith(e) {
  const { scale } = CHARACTERS.F.model,
    { x } = e,
    y = e.y - 25,
    dead = e.st === 'dead',
    heat = dead ? Math.max(0, 0.9 - e.t * 0.5) : (e.heat ?? 0.12) * (0.88 + 0.12 * Math.sin(game.time * 6 + x)),
    out = dead ? clamp(1.9 - e.t * 0.8, 0, 1) : (e.out ?? 0);
  addModel('lair', placeModel(x, y, -19, { s: 0.94, roll: (hash(x, e.y) - 0.5) * 0.4 }), {
    lamp: [heat * 1.5, heat * 1.3, heat],
    t: THEMES[game.level.theme].wallTint,
    sd: x % 50,
  });
  addLight(x, y, 74, [255, 104, 36], heat * 2.6, -4);
  sprite(x, y, -16, 20, 24, 0, 0, [255, 90, 26], heat * 0.1);
  if (out < 0.22 && !dead) {
    // csak a szeme parázslik odabent
    const blink = Math.sin(game.time * 0.9 + x) > -0.96 ? 1 : 0;
    for (const s of [-1, 1])
      sprite(x + s * 2.4, y - 4, -15, 2.1, 1.3, 0, 0, [255, 170, 60], blink * (0.35 + heat * 1.6));
    return;
  }
  if (out < 0.02) return;
  const rig = pack('wraith', e.rig),
    s = scale * (0.6 + 0.4 * out),
    place = placeModel(x, y - 0.5, lerp(-34, -14, out), { s });
  addModel('wraith', place, {
    b: rig.bones,
    f: 0.8,
    e: flash(e),
    lamp: dead ? [heat, heat, heat] : [1, 1, 1],
    fade: dead ? clamp(1.5 - e.t * 0.55, 0, 1) : 1,
    sd: 3,
  });
  if (dead) return;
  const head = transform(place, rig.at('head', [0, 8, 15]));
  sprite(head[0], head[1], head[2] + 3, 7, 5, 0, 0, [255, 130, 40], 0.4 * out);
  addLight(head[0], head[1] + 4, 60, [255, 120, 44], 2.4 * out, 16);
}

export function addSurvivor(e) {
  const { model } = CHARACTERS.N,
    { x, y } = e,
    talks = game.talk?.who === e;
  e.turn = lerp(e.turn ?? model.yaw, talks ? model.yaw * 0.75 : model.yaw, 0.1);
  const f = prepareFigure('N', e, x, y, { yaw: e.turn, sd: x % 50 });
  addFigure(f);
  if (e.dead)
    return void sprite(x - e.dir * (e.fd || 1) * 14, y - 0.3, 6, Math.min(16, e.t * 7), 1.5, 0, 1, [42, 5, 4], 1, x);
  addLight(x - e.dir * 8, y - 46, 60, [170, 180, 205], 1.2, 30);
  const h = f.wp(f.P3.hd);
  if (e.look !== 'woman') {
    // a sapkalámpája
    sprite(h[0] + e.dir * 3, h[1] - 4.6, h[2] + 5, 4, 3.4, 0, 0, [255, 214, 140], 0.5);
    addLight(h[0] + e.dir * 16, h[1] - 2, 56, [255, 206, 130], 1.5, 16);
  } else addLight(h[0] + e.dir * 14, h[1], 44, [255, 200, 150], 0.9, 20);
  if (e.offer > 0 && e.gave) {
    const [hx, hy, hz] = f.wp(f.P3.hand2);
    addModel(e.gave, placeModel(hx + e.dir * 3, hy + 1, hz + 3, { s: 0.7 }), {});
  }
}

function addWorm(e) {
  const { model } = CHARACTERS.C;
  const { x, y } = e;
  const dead = e.st === 'dead',
    f = dead ? clamp(1.6 - e.t / 2, 0, 1) : 1;
  if (!f) return;
  const go = e.st === 'go' && Math.abs(game.player.x - x) < 46 ? 1 : 0;
  e.up = lerp(e.up || 0, dead ? 0 : go, 0.12);
  e.cy = lerp(e.cy ?? (e.dir > 0 ? 0 : Math.PI), e.dir > 0 ? 0 : Math.PI, 0.25);
  const o = { fade: f, f: 1, t: e.w > 0 ? [3, 2, 2] : [1, 1, 1] },
    c = Math.cos(e.cy);
  for (let i = 7; i >= 0; i--) {
    const w = dead ? 0 : Math.sin(e.ph + i * 0.75),
      hu = Math.max(0, 1 - i / 3) * e.up * 8,
      X = x - (i - 2.6) * 3.5 * c,
      z = Math.sin(e.ph * 0.5 + i * 0.6) * 1.6,
      s = (1 - i * 0.055) * model.scale,
      Y = y - (dead ? 2.6 : 4.6) - hu + w * 0.5,
      ro = dead ? 0.5 * (i % 2 ? 1 : -1) : -(hu > 0 ? 0.28 * c : 0);
    addModel(i ? 'cseg' : 'chead', placeModel(X, Y, z, { s: s * (i ? 0.98 : 1.08), yaw: e.cy + model.yaw, roll: ro }), {
      ...o,
      sd: i * 5,
    });
    for (const q of [0, 1]) {
      const a = Math.sin(e.ph * 1.7 + i * 1.1 + q * 3.1) * 0.5;
      addModel(
        'cleg',
        placeModel(X, Y + 1, z + (q ? -1.5 : 1.5), {
          s: 0.95,
          yaw: (q ? Math.PI : 0) + a + e.cy + 0.2,
          roll: dead ? 1 : 0,
        }),
        o,
      );
    }
  }
  if (!dead) {
    addLight(x + c * 14, y - 9 - e.up * 8, 30, [255, 60, 20], 1.1, 9);
    sprite(x + c * 13, y - 7 - e.up * 8, 8, 5, 4, 0, 0, [255, 60, 16], 0.7);
  }
}

const WORK_YAW = 0.42; // a munkás kicsit oldalról látszik, hogy a mozdulata kiolvasható legyen

export function addCaptive(e) {
  const { model } = CHARACTERS.M,
    { x, y } = e,
    job = JOBS[e.job];
  if (job) addWorkplace(e, job);
  const way = e.free ? escapeOf(e) : null;
  if (way?.done) return;
  const hangs = !e.free && !job,
    z = way?.z ?? 0,
    mx = x + (way?.dx ?? 0),
    shade = clamp(1 + z / 21, 0.1, 1),
    alpha = way?.alpha ?? 1;
  let yaw = job ? WORK_YAW : model.yaw;
  if (way) {
    yaw = lerp(yaw, job ? WORK_YAW : 0.5, smooth(e.t / 0.6));
    if (way.go) yaw = lerp(0.4, -Math.PI / 2, -way.turn); // hátat fordít, és elmegy a sötétbe
  }
  e.grab = hangs ? [0, 34.4] : 0;
  e.fs = e.fs ?? e.dir ?? 1;
  const f = prepareFigure('M', e, mx, y, {
    yaw,
    z,
    alpha,
    tint: [shade, shade, shade],
    rim: shade,
    tool: e.dead || (e.free && !e.revolt?.armed) ? null : job?.tool,
    sd: x,
  });
  addFigure(f);
  addLight(mx - 6, y - 50, 58, [170, 180, 205], 1.5 * alpha * shade, 30);
  if (hangs)
    for (const w of [f.P3.hand, f.P3.hand2]) {
      const q = f.wp(w);
      addDraw(() => drawChain(q[0], y - 49, q[1] - y + 48, q[2]));
    }
  else if (!job)
    for (const d of [-4, 5])
      addDraw(() => drawChain(x + d, y - 49, 13, -3, Math.sin(e.t * 7) * 4 * Math.max(0, 1 - e.t / 2.4)));
  if (job?.pour && !e.free && !e.dead && !(e.ouch > 0)) addPour(e, job, f);
  if (e.revolt?.foe && !e.dead) addMolten(e.revolt, f);
  if (e.dead) sprite(x, y - 0.3, 6, Math.min(18, e.t * 8), 1.5, 0, 1, [42, 5, 4], 1, x);
}

// A felkelő öntő vasa: előbb a kanálban izzik, aztán ívben repül a hajcsárra.
function addMolten({ flight, span, from, to }, f) {
  if (flight === undefined) {
    const [x, y, z] = transform(mulMat(f.W, f.P3.gun), [15.6, 0, 0]);
    sprite(x, y - 1.2, z + 3, 3.6, 2.4, 0, 0, [255, 176, 64], 0.9);
    return addLight(x, y - 4, 46, [255, 140, 50], 1.5, 14);
  }
  if (flight >= span) return;
  const at = (k) => [lerp(from[0], to[0], k), lerp(from[1], to[1], k) - Math.sin(Math.PI * k) * 10];
  for (let i = 0; i < 8; i++) {
    const [x, y] = at(Math.max(0, flight - i * 0.018) / span);
    sprite(x, y, 8, 5 - i * 0.5, 3.8 - i * 0.38, 0, 0, [255, 190 - i * 14, 62], 0.95 - i * 0.08);
  }
  const [x, y] = at(flight / span);
  addLight(x, y, 62, [255, 140, 50], 2.2, 16);
}

// A dolgozó rab helye: a munkadarab, a bokáját tartó lánc, és ha már nem dolgozik, a földre ejtett szerszám.
function addWorkplace(e, job) {
  const { x, y, side: dir } = e.post;
  for (const [name, dx, up, z, s] of job.pieces)
    addModel(name, placeModel(x + dir * dx, y - up + 0.3, z, { s, yaw: dir > 0 ? 0 : Math.PI }), { sd: e.x0 });
  addLight(x + dir * 14, y - 32, 56, [255, 188, 128], 1.1, 24); // hogy a sötét sarokban is látsszon, mit csinál
  if (job.glow) {
    const [dx, up, r] = job.glow,
      flicker = 0.85 + 0.15 * Math.sin(game.time * 11 + e.x0) * Math.sin(game.time * 4.3);
    addLight(x + dir * dx, y - up, r, [255, 128, 44], 1.7 * flicker, 14);
    sprite(x + dir * dx, y - up + 3, 6, 9, 3.4, 0, 0, [255, 132, 44], 0.3 * flicker);
  }
  // a lánc a padlóba vert karóhoz
  addDraw(() => drawFloorChain(x - dir * 17, y - 0.9, dir, e.free ? 8 : 13));
  if ((!e.free && !e.dead) || e.revolt?.armed) return;
  // a szerszám ott esik le, ahol utoljára a kezében volt
  const at = e.toolAt,
    side = at?.dir ?? dir,
    fall = clamp((at ? game.time - at.t : e.t) / 0.34, 0, 1);
  addModel(
    job.tool,
    placeModel((at?.x ?? x) + side * (5 + 4 * fall), lerp(y - 20, y - 1.4, fall * fall), 7, {
      yaw: side > 0 ? 0 : Math.PI,
      roll: side * 0.7 * (1 - fall),
      pitch: (Math.PI / 2) * fall,
    }),
    { sd: e.x0 },
  );
}

function drawFloorChain(x, y, dir, length) {
  drawModel('link', placeModel(x, y - 1.6, 3, { s: 1.3 }), { sd: 9 });
  for (let i = 0, n = 0; i < length; i += 2.5, n++)
    drawModel('link', placeModel(x + dir * (i + 1.4), y, 3, { roll: Math.PI / 2, pitch: n & 1 ? 1.4 : 0.2 }), {
      sd: n,
    });
}

// az öntőkanálból a formába csorgó vas
function addPour(e, job, f) {
  const [from, to] = job.pour,
    now = (e.clock ?? 0) % job.period;
  if (now < from || now > to) return;
  const flow = smooth((now - from) / 0.18) * (1 - smooth((now - to + 0.2) / 0.2)),
    [x, y, z] = transform(mulMat(f.W, f.P3.gun), [18.4, -0.4, 0]),
    floor = e.y - 4;
  for (let i = 0; i < 9; i++) {
    const k = i / 8,
      wobble = Math.sin(game.time * 31 + i * 1.7) * 0.25;
    sprite(x + e.dir * 2.4 * k + wobble, lerp(y, floor, k * k), z + 1, 1.1 * flow, 2.2, 0, 0, [255, 168, 56], 0.95);
  }
  sprite(x + e.dir * 2.4, floor, z + 2, 5 * flow, 2.4, 0, 0, [255, 196, 96], 0.7);
  addLight(x, (y + floor) / 2, 46, [255, 140, 50], 1.6 * flow, 14);
}

export function drawChain(x, y, l, z, sw = 0) {
  for (let i = 0, n = 0; i < l; i += 2.9, n++)
    drawModel(
      'link',
      placeModel(x + Math.sin(i * 0.09) * sw * i * 0.09, y + i + 1.7, z, { yaw: n & 1 ? 1.57 : 0.25, roll: sw * 0.03 }),
      { sd: n },
    );
}
