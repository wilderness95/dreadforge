// A pálya tárgyai. Melyik betűhöz melyik rajz tartozik: DRAW.
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_W } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { GUN_PICKUPS } from '../../../content/items/weapons.js';
import { BOX, DRUM, GENERATOR, LOAD, SEAL } from '../../../content/levels/breakables.js';
import { LOCKS } from '../../../content/levels/locks.js';
import { livingBoss } from '../../world/bosses.js';
import { openTasks } from '../../game/tasks.js';
import { inRoom } from '../../world/grid.js';
import { sprite } from '../sprites.js';
import { addBarrier, addBridge, addEye, addSwitch, addTimer } from './beams.js';
import { addDraw, addLight, addModel } from './collector.js';
import { addCaptive, addSurvivor, drawChain } from './characters.js';

const DRAW = {
  D: addDoor,
  6: addDoor,
  W: addCrackedWall,
  Q: addGong,
  X: addExit,
  S: addLantern,
  K: addKey,
  '+': addPotion,
  L: addLevitatorItem,
  R: addDroneItem,
  Z: addGliderItem,
  I: addGun,
  T: addGun,
  '*': addPart,
  A: addAmmo,
  1: addLever,
  M: addCaptive,
  N: addSurvivor,
  [DRUM]: addDrum,
  [BOX]: addBox,
  [LOAD]: addLoad,
  ration: addRation,
  pool: addPool,
  bridge: addBridge,
  barrier: addBarrier,
  switch: addSwitch,
  eye: addEye,
  timer: addTimer,
  [SEAL]: addSeal,
  [GENERATOR]: addGenerator,
};

// a kampó lánca Korom kezétől a célig
function addHookChain() {
  const p = game.player,
    foe = game.chain && game.time < game.chain.until && game.chain.foe;
  const end = p.st === 'hook' ? [p.hk.ax, p.hk.ay] : foe ? [foe.x, foe.y - 26] : null;
  if (!end) return;
  const x = p.x + p.dir * 5,
    y = p.y - 29,
    dx = end[0] - x,
    dy = end[1] - y,
    length = Math.hypot(dx, dy) || 1;
  for (let i = 0, n = 0; i < length; i += 2.9, n++)
    addModel(
      'link',
      placeModel(x + (dx * i) / length, y + (dy * i) / length, 4, {
        yaw: n & 1 ? 1.57 : 0.25,
        roll: -Math.atan2(dx, dy),
      }),
      { sd: n, f: 1 },
    );
  sprite(end[0], end[1], 8, 3, 3, 0, 0, [255, 214, 140], 0.9);
}

export function addObjects() {
  addHookChain();
  for (const e of game.entities) {
    if (e.own) addLevitator(e.x + e.w / 2, e.y, e.mv);
    else if (e.k === 'E') {
      // a felvonó két terem határán is látszik
      if (e.x + 48 >= game.cam.x && e.x <= game.cam.x + ROOM_W) addModel('lift', placeModel(e.x, e.y + 0.2, -13));
    } else if (inRoom(e) || (e.post && inRoom(e.post))) DRAW[e.k]?.(e); // a rab elmehet, a munkahelye marad
  }
}

// A felszíne 5 képponttal a meder pereme fölött van: aki belelép, bokáig merül.
function addPool({ x, y, w }) {
  sprite(x, y + 7, 9, w / 2 + 2, 16, 0, 10, THEMES[game.level.theme].pool, 1, x % 37);
}

function addDoor(e) {
  const { x, y } = e;
  if (e.open < 1)
    addModel(e.k === 'D' ? 'door' : 'gate', placeModel(x, y - e.open * 46, -1.5, { yaw: e.k === 'D' ? 0.04 : 0 }), {
      sd: x,
      t: e.k === 'D' ? LOCKS[e.lock].tint.map((v) => 0.55 + v * 0.45) : [1, 1, 1],
    });
  if (e.k !== 'D' || e.open >= 1) return;
  // a zár színe mutatja, melyik kulcs kell hozzá
  const { light } = LOCKS[e.lock],
    top = y - e.open * 46;
  if (top - 21 < y - 40 || e.open > 0.4) return;
  sprite(x + 1, top - 21, 6, 5.5, 5.5, 0, 0, light, 0.75);
  addLight(x + 1, top - 21, 40, light, 1.5, 12);
}

// a riadógong: megütve leng és felizzik, leverve a padlón hever
function addGong({ x, y, cut, struck }) {
  const t = game.time - (struck ?? -99);
  addModel('gongStand', placeModel(x, y + 0.3, -8), { sd: x % 17 });
  if (cut) {
    const fall = Math.min(1, t / 0.3);
    // a korong alja a padlóra ér, és ferdén megdőlve marad
    return addModel('gong', placeModel(x + 5 * fall, y - 35 + 10 * fall * fall, -6, { roll: 0.5 * fall }), { sd: 3 });
  }
  const ringing = Math.max(0, 1 - t / 2.2),
    swing = Math.sin(t * 11) * 0.34 * ringing;
  addModel('gong', placeModel(x, y - 35, -7, { roll: swing }), {
    sd: 3,
    e: [0.22 * ringing, 0.13 * ringing, 0.02 * ringing],
  });
  addLight(x, y - 20, 54 + 70 * ringing, [255, 186, 96], 0.9 + 2.2 * ringing, 16);
}

function addCrackedWall(e) {
  if (!e.closed) return;
  const { x, y } = e,
    jolt = game.time - (e.jolt ?? -9) < 0.2 ? Math.sin(game.time * 90) * 1.2 : 0; // csákánycsapás éri
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 2; i++) {
      const loose = hash(i, j, e.c + 7) < (e.hits ?? 0) * 0.22 ? (hash(i, j, e.c + 9) - 0.5) * 7 : 0;
      addModel(
        'brk' + ((i + j) & 1),
        placeModel(
          x - 6 + i * 12 + (j & 1 ? -2.5 : 2.5) * (i ? 0.6 : 1) + jolt + loose,
          y - 4 - j * 8.2,
          -1 + hash(i, j, e.c) * 3 + Math.abs(loose),
          { s: 0.98, roll: (hash(i, j, e.c + 3) - 0.5) * 0.22 + loose * 0.06, yaw: hash(i, j, 5) * 3.1 },
        ),
        { sd: i * 7 + j * 3 + e.c, t: THEMES[game.level.theme].wallTint },
      );
    }
}

function addExit(e) {
  const { x, y } = e;
  const ok = !livingBoss() && !openTasks().length;
  if (ok) {
    addLight(x, y - 20, 110, [255, 214, 150], 3, -4);
    sprite(x, y - 20, -19, 13, 21, 0, 0, [255, 205, 130], 1.1);
    sprite(x, y - 14, -6, 24, 30, 0, 0, [255, 190, 120], 0.25);
  } else for (const d of [-6, 5.6]) addModel('gate', placeModel(x + d, y, -15, { sx: 0.52, sy: 0.78 }), { sd: d });
}

function addLantern(e) {
  const { x, y } = e;
  const on = game.checkpoint.x === x && game.checkpoint.y === y;
  addModel('lglass', placeModel(x - 3, y, -9), { em: on ? 1.7 : 0.06 });
  if (on) {
    addLight(x + 3, y - 26, 104, [255, 186, 104], 2.4, 4);
    sprite(x + 2, y - 26, -4, 15, 15, 0, 0, [255, 160, 70], 0.4);
  }
}

function addSeal(e) {
  if (e.done) return;
  const { x, y } = e,
    bob = Math.sin(game.time * 2.1 + x) * 1.6;
  addModel('seal', placeModel(x, y - 15 + bob, 0, { yaw: Math.sin(game.time * 1.5 + x) * 0.8 }), {
    lamp: [1, 0.62, 0.2],
    em: 1.7,
  });
  sprite(x, y - 15 + bob, -3, 13, 13, 0, 0, [255, 170, 70], 0.35);
  addLight(x, y - 16, 58, [255, 180, 90], 1.9, 10);
}

function addGenerator(e) {
  const { x, y } = e;
  // a roncs félrebillenve, kormosan marad ott
  if (e.done)
    return addModel('generator', placeModel(x, y + 5, -12, { roll: 0.2 }), {
      em: 0.02,
      lamp: [0.2, 0.2, 0.2],
      t: [0.4, 0.36, 0.34],
    });
  const beat = 0.85 + 0.15 * Math.sin(game.time * 9 + x);
  addModel('generator', placeModel(x, y, -12), { lamp: [0.3, 0.72, 1], em: 1.6 * beat, sd: x % 40 });
  sprite(x, y - 33, -5, 12, 14, 0, 0, [110, 190, 255], 0.45 * beat);
  addLight(x, y - 33, 90, [110, 190, 255], 2.3 * beat, 8);
}

function addKey(e) {
  if (e.done) return;
  const { x, y } = e,
    { tint, light } = LOCKS[e.lock];
  addModel(
    'key',
    placeModel(x, y - 13 + Math.sin(game.time * 2.4) * 1.4, 1, { yaw: Math.sin(game.time * 1.3) * 0.7, s: 1.05 }),
    { t: tint },
  );
  addLight(x, y - 14, 40, light, 1.5, 10);
}

// amit eltalálnak, az megbillen
const shaken = (e) => Math.sin((e.hit || 0) * 9) * (e.hit || 0) * 0.07;

function addDrum(e) {
  if (e.done) return;
  const { x, y } = e,
    burn = e.burn > 0;
  addModel('drum', placeModel(x, y, -9, { yaw: (hash(x, y) - 0.5) * 0.7, roll: shaken(e) }), {
    sd: x % 50,
    f: 0.7,
    em: burn ? 1.8 : 0.75 + 0.2 * Math.sin(game.time * 3 + x),
  });
  if (!burn) return addLight(x + 5, y - 22, 34, [255, 120, 40], 0.9, 8);
  // minél közelebb a robbanás, annál nagyobb a láng
  const heat = 1.35 - Math.min(1, e.burn) * 0.6,
    flicker = 0.85 + 0.15 * Math.sin(game.time * 31 + x);
  sprite(x + 2, y - 26 - 11 * heat, -2, 7.5 * heat, 15 * heat, 0, 3, [255, 255, 255], 1, x * 0.13);
  sprite(x + 4, y - 14, 2, 3.4 * heat, 9 * heat, 0, 3, [255, 255, 255], 0.8, x * 0.37);
  sprite(x, y - 20, 4, 26 * heat, 26 * heat, 0, 0, [255, 110, 34], 0.25 * flicker);
  addLight(x, y - 28, 110, [255, 130, 50], 4.2 * heat * flicker, 14);
}

function addBox(e) {
  if (e.done) return;
  addModel('box', placeModel(e.x, e.y, -9, { yaw: (hash(e.x, e.y, 2) - 0.5) * 0.42, roll: shaken(e) }), {
    sd: e.x % 50,
  });
}

function addRation(e) {
  if (e.done) return;
  addModel('ration', placeModel(e.x, e.y, 2, { s: 1.1, yaw: 0.35 }));
  addLight(e.x, e.y - 10, 36, [255, 206, 140], 1.5, 14);
}

function addLoad(e) {
  const { x, y, top, chain, floor } = e;
  if (e.done) return addModel('load', placeModel(x, floor - 24, -7, { roll: 0.05 }), { sd: x % 50, f: 0.6 });
  const swing = e.falls ? 0 : Math.sin(game.time * 1.1 + x) * 0.012 + Math.sin(game.time * 7) * 0.05 * (e.sway || 0),
    hook = e.falls ? y - 26 : top + chain;
  addModel('load', placeModel(x + swing * chain, hook, -4, { roll: swing }), { sd: x % 50, f: 0.6 });
  // ha elszakadt, a lánc fölső csonkja lengve ott marad
  const length = e.falls ? Math.min(chain, 12) : chain;
  addDraw(() => drawChain(x, top, length, -4, e.falls ? Math.sin(game.time * 9) * 4 : swing * 40));
}

function addPotion(e) {
  if (e.done) return;
  addModel('potion', placeModel(e.x, e.y, 1, { s: 1.1 }), { em: 0.8 + 0.3 * Math.sin(game.time * 3 + e.x) });
  addLight(e.x, e.y - 8, 34, [255, 70, 50], 1.2, 12);
}

function addLevitatorItem(e) {
  if (!e.done) addLevitator(e.x, e.y - 3, false);
}

function addGun(e) {
  if (e.done) return;
  const y = e.y - 13 + Math.sin(game.time * 2.4 + e.x) * 1.4;
  addModel(GUN_PICKUPS[e.k], placeModel(e.x - 2, y, 2, { yaw: 0.35 * Math.sin(game.time * 1.1), roll: 0.2, s: 1.15 }));
  addLight(e.x, y - 2, 46, [255, 206, 130], 1.9, 14);
}

function addPart(e) {
  if (e.done) return;
  const y = e.y - 12 + Math.sin(game.time * 2.4 + e.x) * 1.4;
  addModel('part', placeModel(e.x, y, 2, { yaw: 0.5 * Math.sin(game.time * 1.1), s: 1.05 }), {});
  addLight(e.x, y, 48, [255, 190, 110], 2, 14);
}

function addGliderItem(e) {
  if (!e.done) addGlider(e.x, e.y - 6 + Math.sin(game.time * 2.2 + e.x) * 0.8, 1, 0.5);
}

export function addGlider(x, y, dir, power = 1) {
  const pulse = power * (0.85 + 0.15 * Math.sin(game.time * 21));
  addModel('glider', placeModel(x, y, 4, { yaw: dir > 0 ? 0.35 : Math.PI - 0.35, s: 0.95 }), { em: 1.2 * pulse });
  sprite(x, y + 5, 5, 9, 4.5, 0, 0, [70, 170, 255], 0.55 * pulse);
  addLight(x, y + 5, 46, [90, 180, 255], 1.7 * pulse, 12);
}

function addAmmo(e) {
  if (e.done) return;
  addModel('ammo', placeModel(e.x, e.y, 1, { yaw: 0.4, s: 1.1 }));
  addLight(e.x, e.y - 12, 32, [255, 196, 104], 1.3, 14);
}

// y: a korong teteje
function addLevitator(x, y, isMoving) {
  const pulse = 0.8 + 0.2 * Math.sin(game.time * (isMoving ? 22 : 4));
  addModel('levitator', placeModel(x, y - 0.6, 1), { em: pulse * (isMoving ? 1.6 : 0.9) });
  sprite(x, y + 4, 3, 12, isMoving ? 9 : 4, 0, 0, [70, 170, 255], (isMoving ? 0.55 : 0.25) * pulse);
  addLight(x, y + 6, isMoving ? 70 : 40, [90, 180, 255], (isMoving ? 2 : 1.1) * pulse, 10);
}

function addDroneItem(e) {
  if (e.done) return;
  addDrone(e.x, e.y - 5, 1, 0.4);
}

// spin: a rotorok állása
export function addDrone(x, y, dir, spin, tilt = 0) {
  const o = { yaw: dir > 0 ? 0.35 : Math.PI - 0.35, roll: tilt };
  addModel('drone', placeModel(x, y, 5, o), { em: 1 + 0.5 * Math.sin(game.time * 12) });
  for (const side of [-1, 1])
    addModel('rotor', placeModel(x + side * 6.6, y - 5 - side * tilt * 7, 5 - side * dir * 2.4, { yaw: spin * side }));
  addLight(x + dir * 6, y, 42, [255, 110, 50], 1.3, 14);
}

function addLever(e) {
  const { x, y } = e;
  addModel('levera', placeModel(x, y - 22, -11, { roll: e.done ? -0.95 : 0.95 }));
  addLight(x + 9, y - 30, 30, e.done ? [80, 255, 110] : [255, 50, 30], 0.9, 2);
  sprite(x + 8, y - 29, -8, 3, 3, 0, 0, e.done ? [80, 255, 110] : [255, 50, 30], 1);
}
