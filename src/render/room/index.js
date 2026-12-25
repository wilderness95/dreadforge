// Egy terem állóképe. Egyszer számoljuk ki, utána csak másoljuk; legfeljebb négy termet tartunk meg.
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { game } from '../../core/state.js';
import { freeRoom } from '../targets.js';
import { view } from '../view.js';
import { bakeRoom } from './bake.js';
import { addDecor } from './decor.js';
import { addFixtures, addFloors, addMoss, addWires, findWaterfalls, secretFloors } from './fixtures.js';

export function getRoom(rx, ry) {
  const id = rx + '_' + ry;
  if (!view.rooms[id]) {
    dropOldest();
    view.rooms[id] = buildRoom(rx, ry);
  }
  view.rooms[id].used = game.time;
  return view.rooms[id];
}

function dropOldest() {
  const ids = Object.keys(view.rooms);
  if (ids.length <= (view.width > 2200 ? 2 : 3)) return; // nagy felbontásnál egy terem 80 MB videomemória
  const oldest = ids.sort((a, b) => view.rooms[a].used - view.rooms[b].used)[0];
  freeRoom(view.rooms[oldest]);
  delete view.rooms[oldest];
}

function buildRoom(rx, ry) {
  const room = {
    rx,
    ry,
    ox: rx * ROOM_W, // a terem bal felső sarka a pályán
    oy: ry * ROOM_H,
    theme: game.level.theme,
    seed: game.levelIndex * 50 + 7,

    // az állóképbe égetjük
    models: [],
    decals: [],

    // képkockánként mozog vagy világít (render/scene/environment.js), a terem sarkához képest
    torch: [],
    decor: [], // halvány fények: kemence, ablak
    cams: [],
    tubes: [],
    falls: [], // vízesések
    crystals: [], // a titkos kamrákban
  };
  room.falls = findWaterfalls(room);
  room.secret = secretFloors(room.falls);
  addDecor(room);
  addFloors(room);
  addFixtures(room);

  view.staticBatch.reset();
  addMoss(room);
  addWires(room);
  view.staticBatch.up();

  return { ...room, ...bakeRoom(room) };
}
