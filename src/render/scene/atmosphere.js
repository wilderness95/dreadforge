// Köd a padlók fölött, csöpögő víz, és a tócsák adatai az utómunkának (shaders/post.js).
import { THEMES } from '../../../content/themes/index.js';
import { hash } from '../../core/math.js';
import { game } from '../../core/state.js';
import { TILE } from '../../core/constants.js';
import { PUDDLES } from '../room/floors.js';
import { sprite } from '../sprites.js';

const GRAVITY = 420;

export function addAtmosphere(room) {
  addFog(room);
  for (const p of room.puddles) if (p.drip) addDrip(p.drip, p.y, THEMES[room.theme].wet.drop);
}

// Két réteg: egy a szereplők mögött, egy vékonyabb előttük. sd: a köd saját mintája
function addFog(room) {
  const { fog } = THEMES[room.theme];
  if (!fog) return;
  for (const { row, from, to } of room.floors) {
    const w = ((to - from) * TILE) / 2 + 14,
      x = game.cam.x + (from * TILE + to * TILE) / 2,
      y = game.cam.y + row * TILE,
      sd = hash(room.rx * 9 + from, room.ry * 9 + row, 5) * 40;
    sprite(x, y - fog.height * 0.42, -9, w, fog.height, 0, 13, fog.color, fog.strength, sd);
    sprite(x, y - fog.height * 0.16, 15, w, fog.height * 0.5, 0, 13, fog.color, fog.strength * 0.5, sd + 9);
  }
}

// t: mennyi ideje esett bele az utolsó csepp; negatív, amíg esik
function dripTime({ top, period, phase }, y) {
  const fall = Math.sqrt((2 * (y - top)) / GRAVITY),
    t = (game.time + phase) % period;
  return { t: t - fall, fall };
}

function addDrip(drip, y, color = [170, 200, 220]) {
  const { t, fall } = dripTime(drip, y),
    x = game.cam.x + drip.x;
  if (t < 0) {
    const down = t + fall;
    return sprite(x, game.cam.y + drip.top + 0.5 * GRAVITY * down * down, 6, 1.2 + down * 7, 0.6, Math.PI / 2, 2, color, 0.9);
  }
  if (t > 0.3) return;
  for (let i = 0; i < 4; i++) {
    const d = (i - 1.5) * 16 * t;
    sprite(x + d, game.cam.y + y - 38 * t * (1 + 0.4 * (i % 2)) + 150 * t * t, 6, 0.8, 0.8, 0, 0, color, 1.6 * (1 - t / 0.3));
  }
}

// uWet: bal széle, jobb széle, magassága, saját mintája; uWave: hol és mennyi ideje érte valami (csepp vagy láb)
export function wetFloors(room) {
  const wet = new Float32Array(PUDDLES * 4),
    wave = new Float32Array(PUDDLES * 2).fill(9),
    dy = game.cam.y - game.cam.top;
  room.puddles.forEach(({ x0, x1, y, drip }, i) => {
    const p = game.player,
      px = (p?.x ?? -99) - game.cam.x;
    wet.set([x0, x1, y + dy, (x0 * 7 + y) % 50], i * 4);
    if (p?.g && Math.abs(p.vx) > 20 && Math.abs(p.y - game.cam.y - y) < 4 && px > x0 && px < x1)
      wave.set([px, ((p.ph * 2) % 1) * 0.35], i * 2);
    else if (drip) wave.set([drip.x, Math.max(0, dripTime(drip, y).t)], i * 2);
  });
  return { n: room.puddles.length, wet, wave };
}
