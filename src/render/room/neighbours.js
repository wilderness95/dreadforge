// A szomszéd termek képe előre, apránként készül el, képkockánként egy lépéssel. Így átlépéskor nem áll meg a kép.
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { game } from '../../core/state.js';
import { camAt } from '../../world/camera.js';
import { cell } from '../../world/grid.js';
import { bindCanvas } from '../gl.js';
import { view } from '../view.js';
import { dropRoom, roomLimit, roomSteps } from './index.js';

const COLS = 16,
  ROWS = 9;

export function prepareNeighbours() {
  const room = Object.values(view.rooms).find((r) => r.steps) ?? begin();
  if (!room) return;
  inRoom(room, () => room.steps.shift()());
  bindCanvas();
}

// épp készül-e egy szomszéd terem
export const isPreparing = () => Object.values(view.rooms).some((room) => room.steps);

// Kiválasztja a következő termet, és megtervezi; a rajzolása a következő képkockákra marad.
function begin() {
  const { rx, ry } = game.cam,
    near = neighbours(rx, ry),
    ids = near.map(idOf),
    next = near.find((spot) => !view.rooms[idOf(spot)]);
  if (!next) return null;
  const all = Object.keys(view.rooms);
  if (all.length >= roomLimit()) {
    const spare = all.filter((id) => id !== idOf({ rx, ry }) && !ids.includes(id));
    if (!spare.length) return null; // tele van, de csupa olyannal, ami még kellhet
    dropRoom(spare.sort((a, b) => view.rooms[a].used - view.rooms[b].used)[0]);
  }
  inRoom(next, () => {
    const steps = roomSteps(next.rx, next.ry, true);
    view.rooms[idOf(next)].steps = steps;
  });
  return null;
}

const idOf = ({ rx, ry }) => rx + '_' + ry;

// A terem elkészítése a kamerát is nézi, ezért addig úgy teszünk, mintha már ott lenne.
function inRoom({ rx, ry }, work) {
  const { cam } = game;
  game.cam = camAt(rx, ry);
  work();
  game.cam = cam;
}

// Ahová innen át lehet jutni; elöl az, amelyiknek a széléhez Korom a legközelebb van.
function neighbours(rx, ry) {
  const { x, y } = game.player,
    column = (c) => Array.from({ length: ROWS }, (_, r) => cell(c, ry * ROWS + r) !== '#'),
    row = (r) => Array.from({ length: COLS }, (_, c) => cell(rx * COLS + c, r) !== '#'),
    meet = (here, there) => here.some((isOpen, i) => isOpen && there[i]);
  const left = rx * COLS,
    top = ry * ROWS;
  return [
    { rx: rx - 1, ry, far: x - rx * ROOM_W, isOpen: meet(column(left), column(left - 1)) },
    { rx: rx + 1, ry, far: (rx + 1) * ROOM_W - x, isOpen: meet(column(left + COLS - 1), column(left + COLS)) },
    { rx, ry: ry - 1, far: y - ry * ROOM_H, isOpen: meet(row(top), row(top - 1)) },
    { rx, ry: ry + 1, far: (ry + 1) * ROOM_H - y, isOpen: meet(row(top + ROWS - 1), row(top + ROWS)) },
  ]
    .filter((spot) => spot.isOpen)
    .sort((a, b) => a.far - b.far);
}
