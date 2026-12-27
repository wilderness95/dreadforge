// A térkép jelei: mi kerül rá, milyen néven, és hogyan rajzoljuk. Egy egység egy csempe, az y a padló.
import { LOCKS } from '../../content/levels/locks.js';
import { BEAMS } from '../../content/levels/beams.js';
import { isBoss } from '../core/characters.js';
import { ROOM_H, ROOM_W, TILE } from '../core/constants.js';
import { game } from '../core/state.js';

const INK = '#2b1a0f',
  RED = '#8c2413';

const css = ([r, g, b], k = 1) => `rgb(${r * k},${g * k},${b * k})`;
const lockColor = (e) => css(LOCKS[e.lock].light, 0.62);
const beamColor = (e) => css(BEAMS[e.color].light, 0.62);

const LOOT = 'BLRZITA*+'; // bombák, tárgyak, fegyverek

// entitás -> jel; üres, ha nincs mit mutatni
function markOf(e) {
  switch (e.k) {
    case 'S': {
      const isLit = game.checkpoint.x === e.x && game.checkpoint.y === e.y;
      return { kind: 'lamp', name: isLit ? 'innen éledsz újra' : 'lámpás', color: isLit ? '#d9641a' : '#0000' };
    }
    case 'X':
      return { kind: 'exit', name: 'kijárat', tall: true };
    case 'M':
      return !e.free && !e.dead && { kind: 'captive', name: 'rab', tall: true };
    case 'N':
      return !e.met && !e.dead && { kind: 'talk', name: 'túlélő' };
    case 'K':
      return !e.done && { kind: 'key', name: `${LOCKS[e.lock].name}kulcs`, color: lockColor(e) };
    case 'D':
      return e.closed && { kind: 'door', name: `${LOCKS[e.lock].name}ajtó`, color: lockColor(e), tall: true };
    case '6':
      return e.closed && { kind: 'gate', name: 'rács', tall: true };
    case '1':
      return !e.done && { kind: 'lever', name: 'kar' };
    case 'W':
      return e.closed && { kind: 'crack', name: 'repedt fal', tall: true };
    case 'switch':
      return { kind: 'lever', name: `${BEAMS[e.color].name} kapcsoló`, color: beamColor(e) };
    case 'barrier':
      return e.closed && { kind: 'barrier', color: beamColor(e) };
    case 'bridge':
      return { kind: 'bridge', color: beamColor(e), w: e.w, isOn: e.closed };
    case 'pool':
      return { kind: 'pool', w: e.w / TILE };
    case 'p':
      return !e.done && { kind: 'seal', name: 'pecsét' };
    case 'g':
      return !e.done && { kind: 'generator', name: 'áramfejlesztő', tall: true };
    case 'eye':
      return { kind: 'eye', name: `${BEAMS[e.color].name} kristály`, color: beamColor(e) };
    case 'timer':
      return { kind: 'timer', name: `${BEAMS[e.color].name} időzár`, color: beamColor(e) };
    case 'E':
      return e.own ? null : { kind: 'lift', name: 'felvonó', h: e.stops.at(-1) - e.stops[0] };
    case 'fall':
      return e.secret && e.found && { kind: 'fall', name: 'rejtett járat' };
  }
  if (LOOT.includes(e.k)) return !e.done && { kind: 'loot', name: 'otthagyott tárgy' };
  if (isBoss(e.k) && e.st !== 'dead' && !e.flees) return { kind: 'boss', name: 'a pálya ura', tall: true };
  return null;
}

const isSeen = (x, y) => game.seen.has(`${Math.floor(x / ROOM_W)},${Math.floor((y - 20) / ROOM_H)}`);

export function marksOnMap() {
  const list = [];
  for (const e of game.entities) {
    const x = e.k === 'E' ? e.x + e.w / 2 : e.x,
      y = e.k === 'E' ? e.stops[0] * TILE : e.y;
    const isKnown = e.k === 'E' ? e.stops.some((r) => isSeen(x, r * TILE)) : isSeen(x, e.k === 'bridge' ? y - 1 : y);
    const mark = isKnown && markOf(e);
    if (mark) list.push({ ...mark, x: x / TILE, y: y / TILE });
  }
  // a tárgyak és az emberek kerüljenek a terep fölé
  const depth = ({ kind }) => TO_SCALE.includes(kind);
  return list.sort((a, b) => depth(b) - depth(a));
}

/* ---------- rajzok; a kiindulópont a padló, felfelé negatív ---------- */

const DRAW = {
  lamp(ctx, { color }) {
    fill(ctx, color, [
      [-0.3, -0.75],
      [0.3, -0.75],
      [0.36, -0.05],
      [-0.36, -0.05],
    ]);
    stroke(ctx, [
      [-0.3, -0.75],
      [0.3, -0.75],
      [0.36, -0.05],
      [-0.36, -0.05],
      [-0.3, -0.75],
      [0, -1.05],
      [0.3, -0.75],
    ]);
    if (color === '#0000') return;
    for (const [dx, dy] of [
      [-0.62, -0.5],
      [0.62, -0.5],
      [-0.5, -1],
      [0.5, -1],
    ])
      stroke(
        ctx,
        [
          [dx, dy],
          [dx * 1.4, -0.5 + (dy + 0.5) * 1.5],
        ],
        color,
        0.1,
      );
  },
  exit(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.55, -0.04);
    ctx.lineTo(-0.55, -1.2);
    ctx.arc(0, -1.2, 0.55, Math.PI, 0);
    ctx.lineTo(0.55, -0.04);
    ctx.closePath();
    ctx.fillStyle = '#f6e6b4';
    ctx.fill();
    outline(ctx);
    stroke(
      ctx,
      [
        [-0.26, -0.75],
        [0.26, -0.75],
      ],
      RED,
      0.13,
    );
    stroke(
      ctx,
      [
        [0.02, -1],
        [0.27, -0.75],
        [0.02, -0.5],
      ],
      RED,
      0.13,
    );
  },
  captive(ctx) {
    dot(ctx, 0, -1.08, 0.2, RED);
    stroke(
      ctx,
      [
        [0, -0.85],
        [0, -0.42],
      ],
      RED,
      0.16,
    );
    stroke(
      ctx,
      [
        [-0.24, -0.05],
        [0, -0.42],
        [0.24, -0.05],
      ],
      RED,
      0.14,
    );
    stroke(
      ctx,
      [
        [-0.34, -1.5],
        [-0.24, -0.98],
        [0, -0.8],
        [0.24, -0.98],
        [0.34, -1.5],
      ],
      RED,
      0.12,
    );
  },
  talk(ctx) {
    ctx.beginPath();
    ctx.ellipse(0, -0.72, 0.5, 0.36, 0, 0, 7);
    ctx.fillStyle = '#f6e6b4';
    ctx.fill();
    outline(ctx);
    stroke(ctx, [
      [-0.18, -0.4],
      [-0.3, -0.08],
      [0.05, -0.38],
    ]);
    for (const x of [-0.22, 0, 0.22]) dot(ctx, x, -0.72, 0.06, INK);
  },
  key(ctx, { color }) {
    for (const [c, w] of [
      [INK, 0.26],
      [color, 0.13],
    ]) {
      ctx.beginPath();
      ctx.arc(-0.24, -0.5, 0.2, 0, 7);
      ctx.moveTo(-0.04, -0.5);
      ctx.lineTo(0.5, -0.5);
      ctx.lineTo(0.5, -0.24);
      ctx.moveTo(0.26, -0.5);
      ctx.lineTo(0.26, -0.28);
      outline(ctx, c, w);
    }
  },
  door(ctx, { color }) {
    box(ctx, -0.32, -1.92, 0.64, 1.88, color);
    dot(ctx, 0, -1, 0.11, INK);
  },
  gate(ctx) {
    for (const x of [-0.28, 0, 0.28])
      stroke(
        ctx,
        [
          [x, -1.95],
          [x, -0.05],
        ],
        INK,
        0.12,
      );
    for (const y of [-1.5, -0.6])
      stroke(
        ctx,
        [
          [-0.34, y],
          [0.34, y],
        ],
        INK,
        0.1,
      );
  },
  lever(ctx, { color = INK }) {
    stroke(
      ctx,
      [
        [-0.3, -0.08],
        [0.3, -0.08],
      ],
      INK,
      0.2,
    );
    stroke(
      ctx,
      [
        [0, -0.1],
        [0.32, -0.8],
      ],
      INK,
      0.12,
    );
    dot(ctx, 0.34, -0.84, 0.17, INK);
    dot(ctx, 0.34, -0.84, 0.1, color);
  },
  crack(ctx) {
    box(ctx, -0.42, -1.95, 0.84, 1.9, '#7c6342');
    stroke(
      ctx,
      [
        [0.1, -1.9],
        [-0.16, -1.4],
        [0.18, -1],
        [-0.12, -0.6],
        [0.06, -0.1],
      ],
      INK,
      0.12,
    );
  },
  seal(ctx) {
    const corners = Array.from({ length: 7 }, (_, i) => [
      0.38 * Math.sin((i * Math.PI) / 3),
      -0.55 - 0.38 * Math.cos((i * Math.PI) / 3),
    ]);
    fill(ctx, '#d99a2b', corners);
    stroke(ctx, corners);
    dot(ctx, 0, -0.55, 0.11, RED);
  },
  generator(ctx) {
    box(ctx, -0.55, -1.15, 1.1, 1.1, '#6f7a84');
    for (const x of [-0.25, 0, 0.25])
      stroke(
        ctx,
        [
          [x, -0.85],
          [x, -0.3],
        ],
        '#b0642e',
        0.14,
      );
    dot(ctx, 0, -1.35, 0.2, '#3f9fe0');
  },
  eye(ctx, { color }) {
    const shape = [
      [0, -1.15],
      [0.3, -0.7],
      [0, -0.25],
      [-0.3, -0.7],
      [0, -1.15],
    ];
    fill(ctx, color, shape);
    stroke(ctx, shape);
    stroke(
      ctx,
      [
        [0, -0.25],
        [0, -0.04],
      ],
      INK,
      0.14,
    );
  },
  timer(ctx, { color }) {
    ctx.beginPath();
    ctx.arc(0, -0.58, 0.44, 0, 7);
    ctx.fillStyle = '#f6e6b4';
    ctx.fill();
    outline(ctx);
    stroke(
      ctx,
      [
        [0, -0.86],
        [0, -0.58],
        [0.22, -0.46],
      ],
      color,
      0.13,
    );
  },
  barrier(ctx, { color }) {
    for (const x of [-0.16, 0.16])
      stroke(
        ctx,
        [
          [x, -1.95],
          [x, -0.05],
        ],
        color,
        0.13,
      );
  },
  bridge(ctx, { color, w = 3, isOn }) {
    ctx.setLineDash(isOn ? [] : [0.3, 0.35]);
    stroke(
      ctx,
      [
        [-w / 2 + 0.1, 0.18],
        [w / 2 - 0.1, 0.18],
      ],
      color,
      0.2,
    );
    ctx.setLineDash([]);
  },
  pool(ctx, { w = 3 }) {
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      for (let x = -w / 2 + 0.2 + i * 0.3; x < w / 2 - 0.3; x += 0.5) {
        ctx.moveTo(x, 0.25 + i * 0.32);
        ctx.quadraticCurveTo(x + 0.12, 0.1 + i * 0.32, x + 0.25, 0.25 + i * 0.32);
      }
      outline(ctx, '#2f5561', 0.09);
    }
  },
  lift(ctx, { h = 0 }) {
    ctx.setLineDash([0.16, 0.3]);
    stroke(
      ctx,
      [
        [0, 0],
        [0, h],
      ],
      `${INK}b0`,
      0.1,
    );
    ctx.setLineDash([]);
    for (const y of h ? [0, h] : [-0.35]) box(ctx, -0.75, y - 0.1, 1.5, 0.2, '#8a6d44');
  },
  fall(ctx) {
    for (const x of [-0.3, 0, 0.3])
      stroke(
        ctx,
        [
          [x, -1.2],
          [x + 0.08, -0.6],
          [x, -0.05],
        ],
        '#2f5561',
        0.1,
      );
  },
  loot(ctx) {
    stroke(
      ctx,
      [
        [-0.24, -0.6],
        [0.24, -0.12],
      ],
      RED,
      0.15,
    );
    stroke(
      ctx,
      [
        [0.24, -0.6],
        [-0.24, -0.12],
      ],
      RED,
      0.15,
    );
  },
  boss(ctx) {
    fill(ctx, RED, [
      [-0.6, -0.5],
      [-0.7, -1.4],
      [-0.32, -0.95],
      [0, -1.55],
      [0.32, -0.95],
      [0.7, -1.4],
      [0.6, -0.5],
    ]);
    stroke(ctx, [
      [-0.6, -0.5],
      [-0.7, -1.4],
      [-0.32, -0.95],
      [0, -1.55],
      [0.32, -0.95],
      [0.7, -1.4],
      [0.6, -0.5],
      [-0.6, -0.5],
    ]);
    stroke(
      ctx,
      [
        [-0.6, -0.22],
        [0.6, -0.22],
      ],
      RED,
      0.18,
    );
  },
};

// ezek a terep részei: pontosan akkorák, mint a valóságban; a többi jel kicsit nagyobb, hogy messziről is látszódjon
const TO_SCALE = ['pool', 'lift', 'bridge', 'barrier', 'door', 'gate', 'crack'];

export function drawMark(ctx, mark) {
  ctx.save();
  ctx.translate(mark.x, mark.y);
  if (!TO_SCALE.includes(mark.kind)) ctx.scale(1.3, 1.3);
  DRAW[mark.kind](ctx, mark);
  ctx.restore();
}

function outline(ctx, color = INK, width = 0.11) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function trace(ctx, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
}
function stroke(ctx, points, color, width) {
  trace(ctx, points);
  outline(ctx, color, width);
}
function fill(ctx, color, points) {
  trace(ctx, points);
  ctx.fillStyle = color;
  ctx.fill();
}
function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  outline(ctx);
}
function dot(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = color;
  ctx.fill();
}
