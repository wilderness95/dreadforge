// A termek képei. Minden módosítás után csak azt rajzolja újra, amelyik terem tényleg megváltozott: egy terem kulcsa
// mindent tartalmaz, amitől a képe függ.
import { isBoss } from '../../../src/core/characters.js';
import { colsOf, isBare, isCave, roomsOf, rowsOf, signAt, TILE } from '../level/edit.js';
import { ROOM_COLS, ROOM_ROWS } from '../level/file.js';
import { editor, emit, on } from '../state.js';
import { renderRoom, seedOf, worldOf } from './stage.js';

const MARGIN = 2, // ennyi csempe látszik át a szomszéd teremből (árnyék, kőzet széle)
  REACH = 70, // ennyi képpontra lógnak át a díszek
  SCALE = 2,
  FINE = 4; // nagyításkor

let images = {}, // "rx,ry" -> { image, key, scale, cells }
  keys = {},
  timer = 0,
  cost = 0,
  changedAt = 0,
  stroke = false;

let visible = () => [], // a látható termek, fontossági sorrendben; a map-view adja meg
  redraw = () => {},
  zoom = () => 1;

export function connectView(view) {
  ({ visible, redraw, zoom } = view);
}

export const imageOf = (rx, ry) => images[rx + ',' + ry];
export const isStale = (rx, ry) => imageOf(rx, ry)?.key !== keys[rx + ',' + ry];
export const pending = () => visible().filter(([rx, ry]) => isStale(rx, ry)).length;

on('open', () => (images = {}));
on('level', refresh);
on('show', (key) => key === 'light' && refresh());

export const setStroke = (isOn) => {
  stroke = isOn;
  schedule();
};

function refresh() {
  const { level } = editor,
    { across, down } = roomsOf(level),
    world = worldOf(level),
    boss = world.some((e) => isBoss(e.k)),
    base = [level.theme, seedOf(level), editor.show.light, colsOf(level), rowsOf(level)].join();
  keys = {};
  for (let ry = 0; ry < down; ry++)
    for (let rx = 0; rx < across; rx++) {
      const x0 = rx * ROOM_COLS * TILE,
        y0 = ry * ROOM_ROWS * TILE,
        x1 = x0 + ROOM_COLS * TILE,
        y1 = y0 + ROOM_ROWS * TILE;
      const rows = [];
      for (let r = ry * ROOM_ROWS - MARGIN; r < (ry + 1) * ROOM_ROWS + MARGIN; r++) {
        let row = '';
        for (let c = rx * ROOM_COLS - MARGIN; c < (rx + 1) * ROOM_COLS + MARGIN; c++) row += signAt(level, c, r);
        rows.push(row);
      }
      const props = level.props.filter(
        (p) => p.x > x0 - REACH && p.x < x1 + REACH && p.y > y0 - REACH && p.y < y1 + REACH,
      );
      const lifts = world.filter((e) => e.k === 'E' && e.x < x1 && e.x + 48 > x0).map((e) => [e.x, e.y, e.stops]);
      keys[rx + ',' + ry] = JSON.stringify([
        base,
        rows,
        props,
        lifts,
        isBare(level, rx, ry),
        isCave(level, rx, ry),
        boss && rows.some((row) => row.includes('X')),
      ]);
    }
  changedAt = performance.now();
  schedule();
}

const wantedScale = () => (zoom() > SCALE * 1.25 ? FINE : SCALE);
const nextRoom = () => visible().find(([rx, ry]) => isStale(rx, ry) || imageOf(rx, ry).scale < wantedScale());
export const allDone = () => !nextRoom();

export function schedule() {
  if (!timer) timer = setTimeout(work, 0);
}

function work() {
  timer = 0;
  if (!editor.level) return;
  // lassú gépen ecsetvonás közben nem rajzol, hogy a mutató ne akadozzon
  if (stroke && cost > 45) return;
  const next = nextRoom();
  if (!next) return idle.forEach((task) => task());
  if (cost > 45 && performance.now() - changedAt < 120) return void (timer = setTimeout(work, 120));
  const [rx, ry] = next,
    id = rx + ',' + ry,
    start = performance.now();
  images[id] = {
    image: renderRoom(editor.level, rx, ry, { scale: wantedScale(), light: editor.show.light }),
    key: keys[id],
    scale: wantedScale(),
    cells: editor.level.cells,
  };
  cost = performance.now() - start;
  emit('drawn');
  redraw();
  schedule();
}

// Amikor nincs mit rajzolni: ekkor készülnek a paletta képei (thumbs.js).
const idle = [];
export const onIdle = (task) => idle.push(task);
