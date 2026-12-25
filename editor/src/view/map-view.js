// A pálya vászna: nagyítás, tolás, a rétegek kirajzolása, és a mutató átadása az eszközöknek.
import { colsOf, roomsOf, rowsOf, TILE } from '../level/edit.js';
import { ROOM_COLS, ROOM_ROWS } from '../level/file.js';
import { $ } from '../dom.js';
import { editor, emit, on, setRoom } from '../state.js';
import { toolNow } from '../tools/index.js';
import { LAYERS } from './layers.js';
import { connectView, schedule, setStroke } from './room-images.js';

const canvas = $('map'),
  ctx = canvas.getContext('2d');
const ROOM_W = ROOM_COLS * TILE,
  ROOM_H = ROOM_ROWS * TILE,
  LEAST = 0.15,
  MOST = 8;

const eye = { x: 0, y: 0, zoom: 1 }; // a vászon bal felső sarka a pályán, és hány képernyőpont egy játékpixel
let wanted = false,
  keysHeld = { space: false };

export function redraw() {
  if (wanted) return;
  wanted = true;
  requestAnimationFrame(() => {
    wanted = false;
    draw();
  });
}

function draw() {
  if (!editor.level) return;
  const k = devicePixelRatio || 1,
    w = Math.round(canvas.clientWidth * k),
    h = Math.round(canvas.clientHeight * k);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const z = eye.zoom * k;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0a09';
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(z, 0, 0, z, -eye.x * z, -eye.y * z);
  ctx.imageSmoothingQuality = 'high';
  // px: ennyi játékpixel egy képernyőpont, hogy a vonalak minden nagyításnál egyforma vastagok legyenek
  const view = { ctx, px: 1 / eye.zoom, zoom: eye.zoom, rooms: visibleRooms(), eye, size: viewSize() };
  for (const layer of LAYERS)
    if (!layer.show || editor.show[layer.show]) {
      ctx.save();
      layer.draw(view);
      ctx.restore();
    }
}

const viewSize = () => ({ w: canvas.clientWidth / eye.zoom, h: canvas.clientHeight / eye.zoom });

// A képernyőn lévő termek, a mutatóhoz legközelebbi elöl.
function visibleRooms() {
  const { across, down } = roomsOf(editor.level),
    { w, h } = viewSize(),
    from = editor.pointer ?? { x: eye.x + w / 2, y: eye.y + h / 2 },
    list = [];
  for (let ry = 0; ry < down; ry++)
    for (let rx = 0; rx < across; rx++) {
      const x = rx * ROOM_W,
        y = ry * ROOM_H;
      if (x + ROOM_W < eye.x || y + ROOM_H < eye.y || x > eye.x + w || y > eye.y + h) continue;
      list.push([rx, ry, Math.hypot(x + ROOM_W / 2 - from.x, y + ROOM_H / 2 - from.y)]);
    }
  return list.sort((a, b) => a[2] - b[2]);
}

connectView({ visible: visibleRooms, redraw, zoom: () => eye.zoom * (devicePixelRatio || 1) });

/* ---------- nagyítás, tolás ---------- */

export const zoomNow = () => eye.zoom;
export const eyeNow = () => ({ ...eye });

export function zoomTo(zoom, sx = canvas.clientWidth / 2, sy = canvas.clientHeight / 2) {
  zoom = Math.max(LEAST, Math.min(MOST, zoom));
  eye.x += sx / eye.zoom - sx / zoom;
  eye.y += sy / eye.zoom - sy / zoom;
  eye.zoom = zoom;
  moved();
}

function pan(dx, dy) {
  eye.x -= dx / eye.zoom;
  eye.y -= dy / eye.zoom;
  moved();
}

function moved() {
  const { w, h } = viewSize(),
    width = colsOf(editor.level) * TILE,
    height = rowsOf(editor.level) * TILE;
  // a pálya mindig maradjon elérhető közelségben
  eye.x = Math.max(-w * 0.8, Math.min(width - w * 0.2, eye.x));
  eye.y = Math.max(-h * 0.8, Math.min(height - h * 0.2, eye.y));
  emit('view');
  schedule();
  redraw();
}

const EDGE = 34, // hely a pálya szélén a „+ terem” gomboknak
  TOOLBAR = 46; // és balra az eszköztárnak

export function fitLevel() {
  const w = colsOf(editor.level) * TILE,
    h = rowsOf(editor.level) * TILE;
  eye.zoom = Math.max(
    LEAST,
    Math.min((canvas.clientWidth - 2 * EDGE - TOOLBAR) / w, (canvas.clientHeight - 2 * EDGE) / h, 2),
  );
  eye.x = w / 2 - (canvas.clientWidth + TOOLBAR) / 2 / eye.zoom;
  eye.y = h / 2 - canvas.clientHeight / 2 / eye.zoom;
  moved();
}

// Odaviszi a képet; ha már látszik, nem mozdul.
export function goTo(x, y) {
  const { w, h } = viewSize();
  if (eye.zoom < 1) eye.zoom = 1.6;
  if (x < eye.x + 40 || y < eye.y + 40 || x > eye.x + w - 40 || y > eye.y + h - 40 || eye.zoom === 1.6) {
    eye.x = x - canvas.clientWidth / 2 / eye.zoom;
    eye.y = y - canvas.clientHeight / 2 / eye.zoom;
  }
  setRoom(Math.floor(x / ROOM_W), Math.floor((y - 1) / ROOM_H));
  moved();
}

/* ---------- mutató ---------- */

function pointOf(event) {
  const box = canvas.getBoundingClientRect(),
    x = eye.x + (event.clientX - box.left) / eye.zoom,
    y = eye.y + (event.clientY - box.top) / eye.zoom,
    c = Math.floor(x / TILE),
    r = Math.floor(y / TILE);
  return {
    x,
    y,
    c,
    r,
    rx: Math.floor(c / ROOM_COLS),
    ry: Math.floor(r / ROOM_ROWS),
    px: 1 / eye.zoom,
    shift: event.shiftKey,
    alt: event.altKey,
    ctrl: event.ctrlKey || event.metaKey,
    button: event.button,
  };
}

let drag = null; // { tool } vagy { pan }

canvas.addEventListener('pointerdown', (event) => {
  if (!editor.level || drag) return;
  document.activeElement?.blur();
  canvas.setPointerCapture(event.pointerId);
  const point = pointOf(event);
  editor.pointer = point;
  if (event.button === 1 || keysHeld.space || (event.button === 0 && toolNow().pans)) drag = { pan: true };
  else {
    const { across, down } = roomsOf(editor.level);
    if (point.rx >= 0 && point.ry >= 0 && point.rx < across && point.ry < down) setRoom(point.rx, point.ry);
    const layer = LAYERS.find((l) => l.press?.(point));
    if (layer) return redraw();
    const tool = toolNow(event.button);
    drag = { tool };
    setStroke(true);
    tool.down?.(point);
  }
  setCursor();
  redraw();
});

canvas.addEventListener('pointermove', (event) => {
  if (!editor.level) return;
  if (drag?.pan) pan(event.movementX, event.movementY);
  // a gyors mozdulat közbenső pontjai is kellenek, különben szakadozna a vonal
  for (const e of event.getCoalescedEvents?.().length ? event.getCoalescedEvents() : [event]) {
    editor.pointer = pointOf(e);
    if (drag?.tool) drag.tool.move?.(editor.pointer);
  }
  if (!drag) toolNow().hover?.(editor.pointer);
  emit('pointer');
  redraw();
});

function release(event) {
  if (!drag) return;
  const { tool } = drag;
  drag = null;
  setStroke(false);
  tool?.up?.(pointOf(event));
  setCursor();
  redraw();
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerleave', () => {
  if (drag) return;
  editor.pointer = null;
  emit('pointer');
  redraw();
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
canvas.addEventListener('dblclick', () => toolNow().twice?.(editor.pointer));

canvas.addEventListener(
  'wheel',
  (event) => {
    event.preventDefault();
    if (!editor.level) return;
    const box = canvas.getBoundingClientRect(),
      unit = event.deltaMode === 1 ? 33 : 1;
    if (event.shiftKey) pan(-(event.deltaY + event.deltaX) * unit, 0);
    else zoomTo(eye.zoom * Math.exp(-event.deltaY * unit * 0.0016), event.clientX - box.left, event.clientY - box.top);
    editor.pointer = pointOf(event);
  },
  { passive: false },
);

export function holdSpace(isHeld) {
  keysHeld.space = isHeld;
  setCursor();
}

function setCursor() {
  canvas.style.cursor = drag?.pan ? 'grabbing' : keysHeld.space ? 'grab' : (toolNow().cursor ?? 'crosshair');
}

new ResizeObserver(() => editor.level && moved()).observe(canvas);
for (const name of ['level', 'selection', 'item', 'show', 'room', 'problems']) on(name, redraw);
on('tool', () => {
  setCursor();
  redraw();
});
on('open', () => {
  fitLevel();
  setCursor();
});
