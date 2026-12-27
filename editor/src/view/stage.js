// Híd a játék rajzolójához: egy pálya egy termét rajzolja ki képbe, pontosan úgy, ahogy a játékban látszik.
import { MODEL_FILES } from '../../../content/models/index.js';
import { anim } from '../../../src/animation/animator.js';
import { animBeast } from '../../../src/animation/beasts.js';
import { ROOM_H, ROOM_W } from '../../../src/core/constants.js';
import { hash } from '../../../src/core/math.js';
import { game } from '../../../src/core/state.js';
import { canvas, gl } from '../../../src/render/gl.js';
import { getRoom, planRoom } from '../../../src/render/room/index.js';
import { renderScene } from '../../../src/render/scene/index.js';
import { setupRenderer } from '../../../src/render/setup.js';
import { freeRoom, setScale } from '../../../src/render/targets.js';
import { view } from '../../../src/render/view.js';
import { buildWorld } from '../../../src/world/build.js';
import { toast } from '../dom.js';
import { findSigns } from '../level/edit.js';
import { toGameLevel } from '../level/file.js';
import { editor } from '../state.js';

const TIME = 4.2, // a kép mindig ugyanazt a pillanatot mutatja
  LIGHT = 3; // ennyiszeres a szórt fény világosított nézetben

export const modelBoxes = {}; // modell -> [minX, minY, minZ, maxX, maxY, maxZ]

canvas.addEventListener('webglcontextlost', () =>
  toast('A videokártya újraindult. Mentsd a pályát, és töltsd újra az oldalt!', 'error'),
);

export async function startStage(onProgress) {
  if (!gl) throw new Error('A szerkesztőhöz WebGL2-t támogató böngésző kell (friss Chrome, Edge vagy Firefox).');
  await setupRenderer({ models: Object.keys(MODEL_FILES), onModel: measure, onProgress });
  view.vignette = 0;
  view.still = true;
}

function measure(name, parts) {
  const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const { vertices } of parts) {
    const positions = new Int16Array(vertices.buffer),
      stride = 10;
    for (let i = 0; i < positions.length; i += stride)
      for (let k = 0; k < 3; k++) {
        const v = positions[i + k] / 512;
        if (v < box[k]) box[k] = v;
        if (v > box[k + 3]) box[k + 3] = v;
      }
  }
  modelBoxes[name] = box;
}

let shown = null;

// A játék közös állapotába tölti a pályát, ha még nem az van ott.
export function showLevel(level) {
  if (shown === level) return;
  shown = level;
  buildWorld({ ...toGameLevel(level), seed: seedOf(level) }, () => {});
  Object.assign(game, { mode: 'card', fade: 0, time: TIME, shake: 0 });
  game.player.hidden = !findSigns(level, 'P').length;
  // a járás és a légzés üteme a helyéből jön, hogy újrarajzoláskor ne ugráljon
  for (const e of game.entities) {
    const h = hash(e.x, e.y, 5);
    if ('ph' in e) e.ph = h * (e.k === 'C' ? 6 : 1);
    if ('x0' in e) e.x0 = h * 9;
    if (e.rig) {
      e.rig = null;
      animBeast(e, e.an, 0);
    } else if (e.an) anim(e, e.an, 0);
  }
}

export const seedOf = (level) => level.seed ?? editor.index;

export function renderRoom(level, rx, ry, { scale = 2, light = false } = {}) {
  showLevel(level);
  if (Math.abs(view.scale - scale) > 0.01 || !view.targets.g) setScale(scale);
  canvas.width = view.width;
  canvas.height = view.height;
  view.ambient = light ? LIGHT : 1;
  const { player } = game,
    hidden = player.hidden;
  game.cam = { rx, ry, x: rx * ROOM_W, y: ry * ROOM_H, top: ry * ROOM_H };
  player.hidden ||= Math.floor(player.x / ROOM_W) !== rx || Math.floor((player.y - 1) / ROOM_H) !== ry;
  const room = getRoom(rx, ry);
  renderScene(room, { effects: false });
  player.hidden = hidden;

  const image = document.createElement('canvas');
  image.width = view.width;
  image.height = view.height;
  image.getContext('2d').drawImage(canvas, 0, 0);
  freeRoom(room);
  delete view.rooms[rx + '_' + ry];
  return image;
}

// A gép által szétszórt díszek ebben a teremben, a pályához mért helyekkel.
export function scatteredProps(level, rx, ry) {
  showLevel(level);
  const { scattered, falls } = planRoom(rx, ry),
    water = falls
      .filter((fall) => fall.scenic)
      .map(({ x, w, y0, y1, end }) => ({ prop: 'waterfall', x, y: y1, w: w * 2, h: y1 - y0, ...(!end && { end }) }));
  return [...water, ...scattered].map((p) => ({ ...p, x: p.x + rx * ROOM_W, y: p.y + ry * ROOM_H }));
}

// A tárgyak, ahogy a játék látja őket: felvonó megállói, sugarak szélessége, összetartozó vízesések.
export function worldOf(level) {
  showLevel(level);
  return game.entities;
}
