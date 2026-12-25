// A szereplők a képkockán: Korom, ellenfelek, vakféreg, rabok, és a címlap nagy figurája.
import { anim } from '../../animation/animator.js';
import { CHARACTERS } from '../../core/characters.js';
import { clamp, lerp, smooth } from '../../core/math.js';
import { placeModel, vAdd } from '../../core/matrix.js';
import { game } from '../../core/state.js';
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
    else if ('GHO'.includes(e.k)) addEnemy(e);
  }
  if (game.mode === 'title') addTitleHero();
  else if (!game.player.hidden) addPlayer(); // az editorban lehet pálya kezdőhely nélkül
}

function addPlayer() {
  const p = game.player,
    dead = p.st === 'dead',
    cov = p.st === 'cover';
  const bl = p.inv > 0.09 && !dead && p.st !== 'roll' ? 0.6 + 0.4 * Math.sin(game.time * 30) : 1;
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
    Y = game.cam.y + 204;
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
  const cv2 = e.st === 'cov',
    f = prepareFigure(e.k, e, x, y - (cv2 ? 1 : 0), {
      tint: cv2 ? [0.35, 0.35, 0.4] : [1, 1, 1],
      rim: cv2 ? 0.15 : 1,
      alpha: dead ? clamp(6 - e.t, 0, 1) : 1,
      glow: e.w > 0 ? [0.5, 0.16, 0.08] : [0, 0, 0],
      sd: x % 50,
    });
  addFigure(f);
  if (!dead) {
    const h = f.wp(f.P3.hd),
      al = e.st === 'wind' || e.st === 'fire' || e.st === 'alert';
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
    }
    if (e.k === 'H') {
      const c = f.wp(vAdd(f.P3.ch, [4, -3, 0]));
      addLight(c[0] + e.dir * 8, c[1], 42, [255, 120, 30], 1.2, 14);
    }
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

export function addCaptive(e) {
  const { model, movement } = CHARACTERS.M;
  const { x, y } = e;
  if (e.free && e.t > 2.9) return;
  const wk = e.free && e.t > 0.85,
    mx = x + (wk ? (e.t - 0.85) * movement.run : 0),
    bo = !e.free,
    yw = bo ? model.yaw : lerp(model.yaw, 0.35, smooth(e.t / 0.6));
  e.grab = bo ? [0, 34.4] : 0;
  if (e.free) e.dir = 1;
  e.fs = e.fs ?? 1;
  const f = prepareFigure('M', e, mx, y, { yaw: yw, alpha: e.free ? clamp((2.9 - e.t) * 1.4, 0, 1) : 1, sd: x });
  addFigure(f);
  addLight(x - 6, y - 50, 58, [170, 180, 205], 1.5, 30);
  if (bo)
    for (const w of [f.P3.hand, f.P3.hand2]) {
      const q = f.wp(w);
      addDraw(() => drawChain(q[0], y - 49, q[1] - y + 48, q[2]));
    }
  else
    for (const d of [-4, 5])
      addDraw(() => drawChain(x + d, y - 49, 13, -3, Math.sin(e.t * 7) * 4 * Math.max(0, 1 - e.t / 2.4)));
  if (e.dead) sprite(x, y - 0.3, 6, Math.min(18, e.t * 8), 1.5, 0, 1, [42, 5, 4], 1, x);
}

function drawChain(x, y, l, z, sw = 0) {
  for (let i = 0, n = 0; i < l; i += 2.9, n++)
    drawModel(
      'link',
      placeModel(x + Math.sin(i * 0.09) * sw * i * 0.09, y + i + 1.7, z, { yaw: n & 1 ? 1.57 : 0.25, roll: sw * 0.03 }),
      { sd: n },
    );
}
