// Amit a vászon a pályára rajzol, alulról fölfelé. Új réteg: új bejegyzés a LAYERS végén.
//   show    az editor.show melyik kapcsolója rejti el (ha nincs, mindig látszik)
//   draw    { ctx, px, zoom, rooms }: a rajz a pálya képpontjaiban; px = egy képernyőpont
//   press   (pont) => true, ha a kattintást elnyelte
import { BEAMS } from '../../../content/levels/beams.js';
import { elementOf } from '../../../content/levels/elements.js';
import { fullProp, PROPS } from '../../../content/levels/props.js';
import { colsOf, footprint, insertRooms, isBare, MAX_ROOMS, roomsOf, rowsOf, signAt, TILE } from '../level/edit.js';
import { ROOM_COLS, ROOM_ROWS } from '../level/file.js';
import { change, editor } from '../state.js';
import { toolNow } from '../tools/index.js';
import { FONT, frameBox, MARK } from './draw.js';
import { propBox } from './prop-box.js';
import { imageOf } from './room-images.js';
import { thumbOf } from './thumbs.js';
import { worldOf } from './stage.js';

const ROOM_W = ROOM_COLS * TILE,
  ROOM_H = ROOM_ROWS * TILE;

/* ---------- termek ---------- */

// A csempék addig, amíg a játék rajzolója elkészül velük.
function drawCell(ctx, sign, c, r) {
  ctx.fillStyle = sign === '#' ? '#4a4038' : '#1a1613';
  ctx.fillRect(c * TILE, r * TILE, TILE + 0.4, TILE + 0.4);
}

function drawSign(ctx, sign, c, r) {
  if ('#.'.includes(sign)) return;
  const thumb = thumbOf({ kind: 'cell', sign });
  const { c0, r0, c1, r1 } = footprint(sign, c, r);
  if (thumb && !elementOf(sign)?.paint)
    ctx.drawImage(thumb.image, c * TILE + thumb.x, r * TILE + thumb.y, thumb.w, thumb.h);
  else {
    ctx.fillStyle = '#c08a4255';
    ctx.fillRect(c0 * TILE + 1, r0 * TILE + 1, (c1 - c0 + 1) * TILE - 2, (r1 - r0 + 1) * TILE - 2);
  }
}

function drawRooms({ ctx, rooms }) {
  const { level } = editor;
  for (const [rx, ry] of rooms) {
    const shot = imageOf(rx, ry);
    if (shot) ctx.drawImage(shot.image, rx * ROOM_W, ry * ROOM_H, ROOM_W, ROOM_H);
    const signs = [];
    for (let r = ry * ROOM_ROWS; r < (ry + 1) * ROOM_ROWS; r++)
      for (let c = rx * ROOM_COLS; c < (rx + 1) * ROOM_COLS; c++) {
        const sign = signAt(level, c, r),
          old = shot?.cells[r]?.[c];
        if (sign === old) continue;
        // eltűnt elemnél a nyoma is eltűnik, a nagyobbaké a szomszéd csempékről is
        if (old && !'#.'.includes(old)) {
          const { c0, r0, c1, r1 } = footprint(old, c, r);
          for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) drawCell(ctx, signAt(level, x, y), x, y);
        }
        drawCell(ctx, sign, c, r);
        signs.push([sign, c, r]);
      }
    for (const [sign, c, r] of signs) drawSign(ctx, sign, c, r);
  }
}

/* ---------- rács, teremhatárok ---------- */

function drawGrid({ ctx, px, zoom, rooms }) {
  if (zoom < 0.5) return;
  ctx.lineWidth = px;
  for (const [rx, ry] of rooms) {
    const x0 = rx * ROOM_W,
      y0 = ry * ROOM_H;
    ctx.strokeStyle = '#ffffff16';
    ctx.beginPath();
    for (let c = 1; c < ROOM_COLS; c++) (ctx.moveTo(x0 + c * TILE, y0), ctx.lineTo(x0 + c * TILE, y0 + ROOM_H));
    for (let r = 1; r < ROOM_ROWS; r++) (ctx.moveTo(x0, y0 + r * TILE), ctx.lineTo(x0 + ROOM_W, y0 + r * TILE));
    ctx.stroke();
    // a három padlószint teteje
    ctx.strokeStyle = '#ffb54738';
    ctx.beginPath();
    for (const r of [2, 5, 8]) (ctx.moveTo(x0, y0 + r * TILE), ctx.lineTo(x0 + ROOM_W, y0 + r * TILE));
    ctx.stroke();
  }
}

function drawRoomFrames({ ctx, px, rooms }) {
  ctx.lineWidth = 1.5 * px;
  ctx.strokeStyle = '#000000b0';
  for (const [rx, ry] of rooms) ctx.strokeRect(rx * ROOM_W, ry * ROOM_H, ROOM_W, ROOM_H);
  const { rx, ry } = editor.room;
  ctx.strokeStyle = MARK + '90';
  ctx.strokeRect(rx * ROOM_W, ry * ROOM_H, ROOM_W, ROOM_H);
  ctx.font = `600 ${12 * px}px ${FONT}`;
  ctx.textBaseline = 'top';
  for (const [x, y] of rooms) {
    ctx.fillStyle = x === rx && y === ry ? MARK : '#d6cab4a0';
    const text = `${x + 1}/${y + 1}${isBare(editor.level, x, y) ? '  saját díszlet' : ''}`;
    ctx.fillText(text, x * ROOM_W + 5 * px, y * ROOM_H + 4 * px);
  }
}

/* ---------- jelek, kapcsolatok, hibák ---------- */

function drawSigns({ ctx, px, zoom, rooms }) {
  if (zoom < 0.5) return;
  const size = 13 * px;
  ctx.font = `700 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [rx, ry] of rooms)
    for (let r = ry * ROOM_ROWS; r < (ry + 1) * ROOM_ROWS; r++)
      for (let c = rx * ROOM_COLS; c < (rx + 1) * ROOM_COLS; c++) {
        const sign = signAt(editor.level, c, r),
          element = elementOf(sign);
        if (!element || '#.'.includes(sign) || (element.paint && signAt(editor.level, c - 1, r) === sign)) continue;
        const x = (c + (element.w ?? 1) / 2) * TILE,
          y = r * TILE + TILE / 2,
          text = zoom > 1.1 ? element.name : sign;
        const w = ctx.measureText(text).width + size * 0.6;
        ctx.fillStyle = '#0b0908d8';
        ctx.fillRect(x - w / 2, y - size * 0.65, w, size * 1.3);
        ctx.fillStyle = '#f0e2c4';
        ctx.fillText(text, x, y);
      }
}

const center = (e) => [e.x, e.y - TILE];

function line(ctx, [x0, y0], [x1, y1]) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - Math.min(60, Math.abs(x1 - x0) * 0.18), x1, y1);
  ctx.stroke();
}

// Mi mit nyit: kapcsoló és sugár, kar és rács, vízesés és a párja, a felvonó útja.
function drawLinks({ ctx, px }) {
  const world = worldOf(editor.level),
    of = (k) => world.filter((e) => e.k === k);
  ctx.lineWidth = 1.6 * px;
  ctx.setLineDash([6 * px, 5 * px]);
  for (const lever of [...of('switch'), ...of('eye'), ...of('timer')]) {
    ctx.strokeStyle = `rgb(${BEAMS[lever.color].light})`;
    for (const beam of world)
      if ((beam.k === 'bridge' || beam.k === 'barrier') && beam.color === lever.color)
        line(ctx, center(lever), beam.k === 'bridge' ? [beam.x, beam.y] : center(beam));
  }
  ctx.strokeStyle = '#e0a060';
  for (const lever of of('1')) for (const gate of of('6')) line(ctx, center(lever), center(gate));
  ctx.strokeStyle = '#7fc4ff';
  for (const fall of of('fall')) if (fall.secret) line(ctx, center(fall), [fall.to.x, fall.to.y - TILE]);
  ctx.strokeStyle = '#ffffff70';
  for (const lift of of('E')) {
    const x = lift.x + TILE;
    line(ctx, [x, lift.stops[0] * TILE], [x, lift.stops.at(-1) * TILE]);
    ctx.fillStyle = '#ffffffb0';
    for (const r of lift.stops) ctx.fillRect(x - TILE * 0.7, r * TILE - px, TILE * 1.4, 2 * px);
  }
}

function drawProblems({ ctx, px }) {
  ctx.font = `800 ${13 * px}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { c, r, level } of editor.problems) {
    if (c === undefined || level === 'note') continue;
    const x = (c + 1) * TILE - 5 * px,
      y = r * TILE + 5 * px;
    ctx.fillStyle = level === 'error' ? '#d8402c' : '#c98a1e';
    ctx.beginPath();
    ctx.arc(x, y, 8 * px, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText('!', x, y + px);
  }
}

/* ---------- kijelölés ---------- */

function drawSelection({ ctx, px }) {
  const { ids, element, area } = editor.selection;
  for (const p of editor.level.props) if (ids.has(p.id)) frameBox(ctx, px, ...propBox(p));
  if (element) {
    const { c0, r0, c1, r1 } = footprint(signAt(editor.level, element.c, element.r), element.c, element.r);
    frameBox(ctx, px, c0 * TILE, r0 * TILE, (c1 + 1) * TILE, (r1 + 1) * TILE);
  }
  if (area) {
    const box = [area.c0 * TILE, area.r0 * TILE, (area.c1 + 1) * TILE, (area.r1 + 1) * TILE];
    ctx.fillStyle = MARK + '18';
    ctx.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
    frameBox(ctx, px, ...box, MARK, true);
  }
}

/* ---------- + terem a pálya szélén ---------- */

const PLUS = 18; // ennyi képernyőpont vastag a sáv

function plusZones(px) {
  const { across, down } = roomsOf(editor.level),
    w = colsOf(editor.level) * TILE,
    h = rowsOf(editor.level) * TILE,
    t = PLUS * px,
    gap = 6 * px;
  return [
    ...(across < MAX_ROOMS
      ? [
          { box: [-t - gap, 0, t, h], axis: 'c', at: 0 },
          { box: [w + gap, 0, t, h], axis: 'c', at: across },
        ]
      : []),
    ...(down < MAX_ROOMS
      ? [
          { box: [0, -t - gap, w, t], axis: 'r', at: 0 },
          { box: [0, h + gap, w, t], axis: 'r', at: down },
        ]
      : []),
  ];
}

const isIn = ({ x, y }, [bx, by, bw, bh]) => x >= bx && x <= bx + bw && y >= by && y <= by + bh;

function drawPlus({ ctx, px }) {
  ctx.font = `600 ${15 * px}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { box, axis } of plusZones(px)) {
    const [x, y, w, h] = box,
      isHot = editor.pointer && isIn(editor.pointer, box);
    ctx.fillStyle = isHot ? '#c08a4260' : '#ffffff0c';
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    if (axis === 'c') ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = isHot ? '#fff' : '#8f8470';
    ctx.fillText(axis === 'c' ? '+ teremoszlop' : '+ teremsor', 0, px);
    ctx.restore();
  }
}

function pressPlus(point) {
  const zone = point.button === 0 && plusZones(point.px).find(({ box }) => isIn(point, box));
  if (!zone) return false;
  change(insertRooms(editor.level, zone.axis, zone.at));
  return true;
}

// Ami magától nem látszik (egy fény), annak a helyét jel mutatja.
function drawMarkers({ ctx, px }) {
  for (const p of editor.level.props) {
    if (!PROPS[p.prop]?.marker) continue;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6 * px, 0, 7);
    ctx.fillStyle = `rgb(${fullProp(p).color ?? [255, 181, 71]})`;
    ctx.fill();
    ctx.lineWidth = 1.5 * px;
    ctx.strokeStyle = '#000';
    ctx.stroke();
  }
}

export const LAYERS = [
  { id: 'rooms', draw: drawRooms },
  { id: 'grid', show: 'grid', draw: drawGrid },
  { id: 'frames', draw: drawRoomFrames },
  { id: 'markers', show: 'grid', draw: drawMarkers },
  { id: 'signs', show: 'signs', draw: drawSigns },
  { id: 'links', show: 'links', draw: drawLinks },
  { id: 'problems', show: 'problems', draw: drawProblems },
  { id: 'selection', draw: drawSelection },
  { id: 'plus', draw: drawPlus, press: pressPlus },
  { id: 'tool', draw: (view) => editor.pointer && toolNow().draw?.(view, editor.pointer) },
];
