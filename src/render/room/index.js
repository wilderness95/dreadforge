// Egy terem állóképe. Egyszer számoljuk ki, utána csak másoljuk; legfeljebb négy termet tartunk meg.
// A szomszéd termeket játék közben előre elkészítjük (prepareAhead), hogy belépéskor ne álljon meg a kép.
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { game } from '../../core/state.js';
import { topOf } from '../../world/camera.js';
import { cell } from '../../world/grid.js';
import { roomSeed } from '../../world/ground.js';
import { bindCanvas } from '../gl.js';
import { freeRoom } from '../targets.js';
import { view } from '../view.js';
import { bakeSteps } from './bake.js';
import { autoDecor } from './decor.js';
import { addDepths, bridgesOver, openingsOf, spoils } from './depths.js';
import { addFixtures, addFloors, addSoft, findWaterfalls, secretFloors } from './fixtures.js';
import { isInWay, ownProps, placeProp } from './props.js';

let pending, // a félkész szomszéd terem: { rx, ry, id, room, steps, next }
  shown, // amelyik terem épp látszik: ezt nem dobjuk el
  visit = { id: '', count: 0 }; // az itteni látogatás alatt ennyi szomszédot kezdtünk el

export function getRoom(rx, ry) {
  const id = rx + '_' + ry;
  shown = id;
  if (pending?.id === id) while (pending) advance();
  if (!view.rooms[id]) for (const step of roomSteps(rx, ry)) step();
  view.rooms[id].used = game.time;
  return view.rooms[id];
}

// Képkockánként egy lépést végez: befejezi a félkész szomszédot, vagy elkezd egy újat.
export function prepareAhead() {
  if (pending) return advance();
  const { rx, ry } = game.cam,
    id = rx + '_' + ry;
  if (visit.id !== id) visit = { id, count: 0 };
  // nagy felbontásnál kevesebb fér a videomemóriába, lásd dropOldest
  if (visit.count >= (view.width > 2200 ? 1 : 2)) return;
  const next = neighbours(rx, ry).find(([x, y]) => !view.rooms[x + '_' + y]);
  if (!next) return;
  visit.count++;
  const [x, y] = next,
    steps = asCamera(x, y, () => roomSteps(x, y));
  pending = { rx: x, ry: y, id: x + '_' + y, room: view.rooms[x + '_' + y], steps, next: 0 };
}

export const isPreparing = () => Boolean(pending);

// Ahová innen át lehet menni; elöl az, amerre Korom néz.
function neighbours(rx, ry) {
  const d = game.player.dir < 0 ? -1 : 1;
  return [
    [d, 0],
    [0, 1],
    [0, -1],
    [-d, 0],
  ]
    .filter(([dx, dy]) => rx + dx >= 0 && rx + dx < game.cols / 16 && ry + dy >= 0 && ry + dy < game.rows / 9)
    .filter(([dx, dy]) => isPassage(rx, ry, dx, dy))
    .map(([dx, dy]) => [rx + dx, ry + dy]);
}

// van-e a két terem határán egymás mellett két szabad csempe
function isPassage(rx, ry, dx, dy) {
  for (let i = 0; i < (dx ? 9 : 16); i++) {
    const c = rx * 16 + (dx ? (dx > 0 ? 15 : 0) : i),
      r = ry * 9 + (dy ? (dy > 0 ? 8 : 0) : i);
    if (cell(c, r) !== '#' && cell(c + dx, r + dy) !== '#') return true;
  }
  return false;
}

// az elkészítés lépései a kamera termét rajzolják, ezért a futásuk idejére oda állítjuk
function asCamera(rx, ry, f) {
  const { cam } = game;
  game.cam = { rx, ry, x: rx * ROOM_W, y: ry * ROOM_H, top: topOf(rx, ry) };
  try {
    return f();
  } finally {
    game.cam = cam;
  }
}

function advance() {
  const { rx, ry, id, room, steps } = pending;
  if (view.rooms[id] !== room) return void (pending = null); // közben eldobták: pályaváltás vagy új felbontás
  asCamera(rx, ry, steps[pending.next]);
  bindCanvas();
  if (++pending.next === steps.length) pending = null;
}

// Egy másik terem elkészítése felülírja a közös puffert (view.staticBatch), a félkész ezért nem folytatható.
function dropPending() {
  if (pending && view.rooms[pending.id] === pending.room) {
    freeRoom(pending.room);
    delete view.rooms[pending.id];
  }
  pending = null;
}

// Egy terem elkészítése lépésekben. Betöltéskor a quality.js hajtja végre őket egyenként. A félkész terem is a
// view.rooms része, így ha félbemarad, a setScale vagy a pályaváltás ugyanúgy eldobja.
export function roomSteps(rx, ry) {
  dropPending();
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
  const oldest = ids.filter((id) => id !== shown).sort((a, b) => view.rooms[a].used - view.rooms[b].used)[0];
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
