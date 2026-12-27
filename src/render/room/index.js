// Egy terem állóképe. Egyszer számoljuk ki, utána csak másoljuk; néhány termet tartunk meg (neighbours.js).
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { game } from '../../core/state.js';
import { roomSeed } from '../../world/ground.js';
import { freeRoom } from '../targets.js';
import { view } from '../view.js';
import { bakeSteps } from './bake.js';
import { buryDecor } from './buried.js';
import { autoDecor } from './decor.js';
import { addDepths, bridgesOver, openingsOf, spoils } from './depths.js';
import { addFixtures, addFloors, addSoft, findWaterfalls, secretFloors } from './fixtures.js';
import { findPuddles, floorRuns } from './floors.js';
import { isInWay, ownProps, placeProp } from './props.js';

export function getRoom(rx, ry) {
  const id = rx + '_' + ry;
  if (!view.rooms[id]?.ready) for (const step of view.rooms[id]?.steps ?? roomSteps(rx, ry)) step();
  view.rooms[id].used = game.time;
  return view.rooms[id];
}

// Egy terem elkészítése lépésekben. Betöltéskor a quality.js hajtja végre őket egyenként, a szomszéd termekét pedig
// játék közben a neighbours.js, a teremnek addig steps mezője van. A félkész terem is a view.rooms része, így ha
// félbemarad, a setScale vagy a pályaváltás ugyanúgy eldobja.
export function roomSteps(rx, ry, isFine = false) {
  // egyszerre csak egy készülhet, mert a mohának és a kábeleknek közös puffere van
  for (const id in view.rooms) if (!view.rooms[id].ready) dropRoom(id);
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
  return [
    ...bakeSteps(room, isFine),
    () => {
      room.ready = true;
      delete room.steps;
    },
  ];
}

// Ennyi terem képét tartjuk meg: a mostaniét és a szomszédaiét. Kétszeres felbontásnál egy terem 120 MB videomemória.
export const roomLimit = () => (view.width > 2200 ? 4 : 5);

function dropOldest() {
  const ids = Object.keys(view.rooms);
  if (ids.length >= roomLimit()) dropRoom(ids.sort((a, b) => view.rooms[a].used - view.rooms[b].used)[0]);
}

export function dropRoom(id) {
  freeRoom(view.rooms[id]);
  delete view.rooms[id];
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
    floors: [], // padlódarabok, fölöttük köd
    puddles: [], // tócsák, jégfoltok: tükröznek (floors.js)
  };
  const own = ownProps(room);
  room.falls = findWaterfalls(room, own, isBare);
  room.secret = secretFloors(room.falls);
  room.floors = floorRuns(room);
  room.puddles = isBare ? [] : findPuddles(room);
  const giants = isBare ? [] : addDepths(room, own);
  room.openings = openingsOf([...giants, ...own]);
  room.bridges = bridgesOver(room);
  room.scattered = isBare
    ? []
    : autoDecor(room).filter((p) => !own.some((big) => isInWay(p, big)) && !room.openings.some((o) => spoils(p, o)));
  room.scattered.push(...giants);
  if (!isBare) room.scattered.push(...buryDecor(room));
  room.props = [...room.scattered, ...own];
  return room;
}
