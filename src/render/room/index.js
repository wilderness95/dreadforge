// Egy terem állóképe. Egyszer számoljuk ki, utána csak másoljuk; legfeljebb négy termet tartunk meg.
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { game } from '../../core/state.js';
import { roomSeed } from '../../world/ground.js';
import { freeRoom } from '../targets.js';
import { view } from '../view.js';
import { bakeSteps } from './bake.js';
import { autoDecor } from './decor.js';
import { addDepths, bridgesOver, openingsOf, spoils } from './depths.js';
import { addFixtures, addFloors, addSoft, findWaterfalls, secretFloors } from './fixtures.js';
import { isInWay, ownProps, placeProp } from './props.js';

export function getRoom(rx, ry) {
  const id = rx + '_' + ry;
  if (!view.rooms[id]) for (const step of roomSteps(rx, ry)) step();
  view.rooms[id].used = game.time;
  return view.rooms[id];
}

// Egy terem elkészítése lépésekben. Betöltéskor a quality.js hajtja végre őket egyenként. A félkész terem is a
// view.rooms része, így ha félbemarad, a setScale vagy a pályaváltás ugyanúgy eldobja.
export function roomSteps(rx, ry) {
  dropOldest();
  const id = rx + '_' + ry,
    room = planRoom(rx, ry);
  freeRoom(view.rooms[id]);
  view.rooms[id] = Object.assign(room, { used: game.time });
  for (const p of room.props) placeProp(room, p);
  addFloors(room);
  addFixtures(room);
  view.staticBatch.reset();
  addSoft(room);
  view.staticBatch.up();
  return bakeSteps(room);
}

function dropOldest() {
  const ids = Object.keys(view.rooms);
  if (ids.length <= (view.width > 2200 ? 2 : 3)) return; // nagy felbontásnál egy terem 80 MB videomemória
  const oldest = ids.sort((a, b) => view.rooms[a].used - view.rooms[b].used)[0];
  freeRoom(view.rooms[oldest]);
  delete view.rooms[oldest];
}

// Mi van a teremben. A pályaeditor is ebből tudja meg, mit tett le magától a gép.
export function planRoom(rx, ry) {
  const { level } = game,
    isBare = level.bareRooms?.includes(rx + ',' + ry) ?? false;
  const room = {
    rx,
    ry,
    ox: rx * ROOM_W, // a terem bal felső sarka a pályán
    oy: ry * ROOM_H,
    theme: level.theme,
    seed: roomSeed(level),

    // az állóképbe égetjük
    models: [],
    decals: [],
    soft: [], // moha, kábel, inda, jégcsap

    // képkockánként mozog vagy világít (render/scene/environment.js), a terem sarkához képest
    torch: [],
    decor: [], // halvány fények: kemence, ablak
    cams: [],
    tubes: [],
    falls: [], // vízesések
    crystals: [], // a titkos kamrákban
    depths: [], // a hátsó fal mögött mozgó óriások
  };
  const own = ownProps(room);
  room.falls = findWaterfalls(room, own, isBare);
  room.secret = secretFloors(room.falls);
  const giants = isBare ? [] : addDepths(room, own);
  room.openings = openingsOf([...giants, ...own]);
  room.bridges = bridgesOver(room);
  room.scattered = isBare
    ? []
    : autoDecor(room).filter((p) => !own.some((big) => isInWay(p, big)) && !room.openings.some((o) => spoils(p, o)));
  room.scattered.push(...giants);
  room.props = [...room.scattered, ...own];
  return room;
}
