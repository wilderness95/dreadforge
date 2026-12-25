// Korom térképe: egy darab papír, amire felrajzolja, merre járt. Csak a bejárt termek vannak rajta (game.seen).
// Tab nyitja, vagy a szünetmenü. A jelek rajza: map-marks.js
import { ROOM_H, ROOM_W, TILE } from '../core/constants.js';
import { $ } from '../core/dom.js';
import { hash } from '../core/math.js';
import { game } from '../core/state.js';
import { play } from '../game/session.js';
import { cell } from '../world/grid.js';
import { drawMark, marksOnMap } from './map-marks.js';

const ACROSS = ROOM_W / TILE,
  DOWN = ROOM_H / TILE,
  MARGIN = 1.6, // csempe: ennyi üres papír van a rajz körül
  INK = '#2b1a0f';

export const mapPage = () => ({
  look: 'map',
  title: game.level.name,
  text: summary(),
  body: buildMap,
  leave: play,
  items: () => [{ id: 'go', label: 'Folytatás', note: 'Tab', run: play }],
});

export const isMapOpen = () => $('ov').classList.contains('map') && !$('ov').hidden;

function summary() {
  const count = (list, isDone) => `${list.filter(isDone).length} / ${list.length}`,
    of = (test) => game.entities.filter(test);
  return [
    `Kiszabadítva: ${count(
      of((e) => e.k === 'M'),
      (e) => e.free,
    )}`,
    `Titkos helyek: ${count(
      of((e) => e.secret),
      (e) => e.found,
    )}`,
    `Bejárva: ${game.seen.size} terem`,
  ].join('   ');
}

function buildMap() {
  const box = document.createElement('figure'),
    sheet = document.createElement('div'),
    paper = document.createElement('canvas'),
    scale = Math.min(
      (innerWidth * 0.9) / (game.cols + MARGIN * 2),
      (innerHeight * 0.62) / (game.rows + MARGIN * 2),
      26,
    ),
    sharp = devicePixelRatio || 1,
    width = (game.cols + MARGIN * 2) * scale,
    height = (game.rows + MARGIN * 2) * scale;
  paper.width = width * sharp;
  paper.height = height * sharp;
  paper.style.width = `${width}px`;
  paper.setAttribute('role', 'img');
  paper.setAttribute('aria-label', 'A bejárt termek térképe');
  const ctx = paper.getContext('2d');
  drawPaper(ctx);
  // innentől egy egység egy csempe
  ctx.setTransform(scale * sharp, 0, 0, scale * sharp, MARGIN * scale * sharp, MARGIN * scale * sharp);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const id of game.seen) drawRoom(ctx, ...id.split(',').map(Number));
  const marks = marksOnMap();
  for (const mark of marks) drawMark(ctx, mark);
  sheet.append(paper, here(scale));
  box.append(sheet, legend(marks));
  return box;
}

/* ---------- papír ---------- */

function drawPaper(ctx) {
  const { width: w, height: h } = ctx.canvas;
  // megtépett szél
  ctx.beginPath();
  const n = 46,
    edge = (i, side) => (0.2 + hash(i, side) * 0.8) * h * 0.012;
  for (let i = 0; i <= n; i++) ctx.lineTo((w * i) / n, edge(i, 1));
  for (let i = 0; i <= n; i++) ctx.lineTo(w - edge(i, 2), (h * i) / n);
  for (let i = n; i >= 0; i--) ctx.lineTo((w * i) / n, h - edge(i, 3));
  for (let i = n; i >= 0; i--) ctx.lineTo(edge(i, 4), (h * i) / n);
  ctx.closePath();
  ctx.fillStyle = '#b3986a';
  ctx.fill();
  ctx.save();
  ctx.clip();
  // rostok, foltok: apró véletlen kép felnagyítva
  for (const [size, strength] of [
    [40, 26],
    [170, 16],
  ]) {
    const grain = document.createElement('canvas');
    grain.width = size;
    grain.height = Math.round((size * h) / w);
    const g = grain.getContext('2d'),
      data = g.createImageData(grain.width, grain.height);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = Math.random();
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v > 0.5 ? 255 : 30;
      data.data[i + 3] = Math.abs(v - 0.5) * strength * 2;
    }
    g.putImageData(data, 0, 0);
    ctx.drawImage(grain, 0, 0, w, h);
  }
  // hajtások és a kiégett szél
  for (const [x0, y0, x1, y1] of [
    [w / 3, 0, w / 3, h],
    [(w * 2) / 3, 0, (w * 2) / 3, h],
    [0, h / 2, w, h / 2],
  ]) {
    ctx.strokeStyle = '#5a40221c';
    ctx.lineWidth = h * 0.006;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  const burnt = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62);
  burnt.addColorStop(0, '#3a220e00');
  burnt.addColorStop(1, '#3a220e96');
  ctx.fillStyle = burnt;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/* ---------- egy terem ---------- */

const isOpen = (c, r) => cell(c, r) !== '#';
const isSeen = (c, r) => game.seen.has(`${Math.floor(c / ACROSS)},${Math.floor(r / DOWN)}`);

// reszkető kéz: a vonal közepe és végei kissé elcsúsznak
function line(ctx, x0, y0, x1, y1, seed) {
  const off = (k) => (hash(x0 + k, y0 * 3 + k, seed) - 0.5) * 0.14;
  ctx.moveTo(x0 + off(1), y0 + off(2));
  ctx.quadraticCurveTo((x0 + x1) / 2 + off(3), (y0 + y1) / 2 + off(4), x1 + off(5), y1 + off(6));
}

function drawRoom(ctx, rx, ry) {
  const c0 = rx * ACROSS,
    r0 = ry * DOWN,
    arrows = [],
    hatch = new Path2D(),
    walls = new Path2D();
  ctx.fillStyle = '#e9d6a266';
  for (let r = r0; r < r0 + DOWN; r++)
    for (let c = c0; c < c0 + ACROSS; c++) {
      if (!isOpen(c, r)) continue;
      ctx.fillRect(c, r, 1.02, 1.02);
      if (cell(c, r) === '^') drawSpikes(walls, c, r);
      // ahol kő van mellette, ott fal; ahol a szomszéd terem még ismeretlen, ott nyíl
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nc = c + dc,
          nr = r + dr;
        if (!isOpen(nc, nr)) wall(c, r, dc, dr);
        else if (!isSeen(nc, nr) && isDoorway(c, r, dc, dr)) arrows.push([c, r, dc, dr]);
      }
    }
  function wall(c, r, dc, dr) {
    const x = c + (dc > 0 ? 1 : 0),
      y = r + (dr > 0 ? 1 : 0);
    line(walls, x, y, x + (dr ? 1 : 0), y + (dc ? 1 : 0), 1);
    // sraffozás a kő felől
    for (let i = 0; i < 3; i++) {
      const along = (i + 0.2 + hash(c + i, r, 5) * 0.6) / 3,
        long = 0.22 + hash(c, r + i, 6) * 0.3,
        lean = (hash(c + i, r, 7) - 0.5) * 0.3,
        px = dc ? x : x + along,
        py = dc ? y + along : y;
      hatch.moveTo(px + dc * 0.1, py + dr * 0.1);
      hatch.lineTo(px + dc * long + (dc ? 0 : lean), py + dr * long + (dc ? lean : 0));
    }
  }
  ctx.strokeStyle = `${INK}78`;
  ctx.lineWidth = 0.055;
  ctx.stroke(hatch);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.13;
  ctx.stroke(walls);
  for (const at of arrows) arrow(ctx, ...at);
}

function drawSpikes(path, c, r) {
  for (let i = 0; i < 3; i++) {
    path.moveTo(c + i / 3 + 0.04, r + 0.95);
    path.lineTo(c + (i + 0.5) / 3, r + 0.45);
    path.lineTo(c + (i + 1) / 3 - 0.04, r + 0.95);
  }
}

// Egy átjárónál csak egy nyíl kell: vízszintesen a padló fölé, függőlegesen a nyílás közepére.
function isDoorway(c, r, dc, dr) {
  if (dc) return !isOpen(c, r + 1);
  let left = c,
    right = c;
  while (left - 1 >= 0 && (left - 1) % ACROSS !== ACROSS - 1 && isOpen(left - 1, r) && isOpen(left - 1, r + dr)) left--;
  while ((right + 1) % ACROSS && isOpen(right + 1, r) && isOpen(right + 1, r + dr)) right++;
  return c === (left + right) >> 1;
}

function arrow(ctx, c, r, dc, dr) {
  const x = c + 0.5 + dc * 0.95,
    y = r + (dc ? 0.1 : 0.5) + dr * 0.95;
  ctx.fillStyle = '#7d2415';
  ctx.beginPath();
  ctx.moveTo(x + dc * 0.55, y + dr * 0.55);
  ctx.lineTo(x - dc * 0.1 + dr * 0.42, y - dr * 0.1 + dc * 0.42);
  ctx.lineTo(x - dc * 0.1 - dr * 0.42, y - dr * 0.1 - dc * 0.42);
  ctx.fill();
}

/* ---------- itt vagy, jelmagyarázat ---------- */

function here(scale) {
  const dot = document.createElement('i'),
    { x, y } = game.player;
  dot.className = 'here';
  dot.style.left = `${(x / TILE + MARGIN) * scale}px`;
  dot.style.top = `${((y - 20) / TILE + MARGIN) * scale}px`;
  dot.style.setProperty('--size', `${scale}px`);
  return dot;
}

function legend(marks) {
  const list = document.createElement('figcaption');
  const add = (name, draw) => {
    const item = document.createElement('span'),
      icon = document.createElement('canvas');
    icon.width = icon.height = 48;
    const ctx = icon.getContext('2d');
    ctx.setTransform(21, 0, 0, 21, 24, 24);
    ctx.lineCap = ctx.lineJoin = 'round';
    draw(ctx);
    item.append(icon, name);
    list.append(item);
  };
  const shown = new Set();
  for (const mark of marks) {
    if (!mark.name || shown.has(mark.name)) continue;
    shown.add(mark.name);
    add(mark.name, (ctx) => drawMark(ctx, { ...mark, x: 0, y: mark.tall ? 1 : 0.42, h: undefined, w: undefined }));
  }
  add('ismeretlen út', (ctx) => arrow(ctx, -1.6, -0.1, 1, 0));
  return list;
}
