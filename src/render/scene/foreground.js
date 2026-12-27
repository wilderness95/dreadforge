// Az előtér: sötét körvonalak a kép alsó és felső szélén, közelebb a nézőhöz, mint a pálya. Ahogy Korom halad, az
// ellenkező irányba csúsznak, ettől lesz mélysége a képnek. Alacsonyak, hogy a játékot ne takarják.
import { THEMES } from '../../../content/themes/index.js';
import { PROPS } from '../../../content/levels/props.js';
import { ROOM_H, ROOM_W, TILE } from '../../core/constants.js';
import { clamp, hash, smooth } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { cell } from '../../world/grid.js';
import { MODELS } from '../mesh.js';
import { sprite } from '../sprites.js';
import { addFarModel } from './collector.js';

const SHIFT = 0.17; // ennyit csúszik, amíg Korom egy képpontot halad
const CLEAR = 66; // ilyen messziről már teljesen látszik
const STEP = 62; // ilyen sűrűn áll valami
const DARK = [0.075, 0.075, 0.085];

export function addForeground(room) {
  const { front, air } = THEMES[room.theme],
    p = game.player;
  const slide = -((p?.x ?? game.cam.x + ROOM_W / 2) - game.cam.x - ROOM_W / 2) * SHIFT,
    dive = -((p?.y ?? game.cam.y + ROOM_H / 2) - game.cam.y - ROOM_H / 2) * 0.05;
  const random = (n) => hash(room.rx * 5 + n, room.ry, room.seed + 500);
  if (front) {
    for (let i = 0; i * STEP < ROOM_W + 90; i++) {
      const h = random(i);
      if (h < 0.24) continue;
      const { prop, s, rise = 1 } = front.low[Math.floor(random(i + 40) * front.low.length)],
        x = i * STEP - 40 + h * 34 + slide * (1 + h * 0.3);
      put(prop, x, ROOM_H - (17 + 27 * h) * rise + dive, s, 'top', { yaw: h * 9, roll: (h - 0.6) * 0.3 });
    }
    // fölül csak oda, ahol kő van: a nyitott aknákat ne takarja
    for (let i = 0; i < 4; i++) {
      const h = random(i + 70),
        x = 30 + i * 100 + h * 50,
        c = room.rx * 16 + Math.floor(x / TILE);
      if (h < 0.35 || !front.high || [0, 1].some((r) => [-1, 0, 1].some((k) => cell(c + k, room.ry * 9 + r) !== '#'))) continue;
      const { prop, s } = front.high[Math.floor(random(i + 90) * front.high.length)];
      put(prop, x + slide * 1.2, 16 + 16 * h + dive, s, 'low', { yaw: h * 5, roll: Math.sin(game.time * 0.7 + i * 2) * 0.03 });
    }
  }
  // nagy, életlen porszemek egészen közel
  for (let i = 0; i < 9; i++) {
    const h = random(i + 120),
      x = (h * 900 + slide * 2.2 + game.time * (3 + 9 * h) * (air.wind ? 2 : 1) + 900) % (ROOM_W + 60),
      y = (random(i + 140) * ROOM_H + Math.sin(game.time * 0.3 + i * 2) * 22 - game.time * 2 * Math.sign(air.up) + 9000) % ROOM_H;
    sprite(game.cam.x + x - 30, game.cam.top + y, 58, 5 + h * 9, 5 + h * 9, 0, 0, air.color, 0.07 + 0.05 * Math.sin(game.time * 0.8 + i));
  }
}

// edge: a modell melyik széle essen az y magasságba, így bármekkora modell csak ennyire lóg a képbe
function put(prop, x, at, s, edge, turn) {
  const { model } = PROPS[prop],
    { low = 0, top = 0 } = MODELS[model] ?? {},
    reach = (top - low) * s * 0.7, // a másik vége ne látsszon ki: ne lebegjen
    y = edge === 'top' ? Math.max(at, ROOM_H - reach) : Math.min(at, reach),
    hidden = 1 - clearance(game.cam.x + x, game.cam.y + y, edge),
    foot = y + (MODELS[model]?.[edge] ?? 0) * s + hidden * (edge === 'top' ? 34 : -34);
  addFarModel(model, placeModel(game.cam.x + x, game.cam.y + foot, 42, { s, ...turn }), { t: DARK, f: 0, em: 0 });
}

// Akit eltakarna, az elől kihúzódik a képből. 1: senki sincs a közelben
function clearance(x, y, edge) {
  let nearest = CLEAR;
  const look = (e) => {
    const isBehind = edge === 'top' ? e.y > y - 6 : e.y - 48 < y;
    if (isBehind && e.y > game.cam.y - 10 && e.y < game.cam.y + ROOM_H + 40) nearest = Math.min(nearest, Math.abs(e.x - x));
  };
  if (game.player) look(game.player);
  game.entities.forEach(look);
  return smooth(clamp((nearest - 24) / (CLEAR - 24), 0, 1));
}
