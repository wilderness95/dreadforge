// A mélység óriásai: gépek és lények a termek hátsó fala mögött. Mindegyik egy függvény; megkapja a helyét, és kirakja a
// részeit. Hogy hol mi van: render/room/depths.js. Árnyékot nem vetnek, ütközni nem lehet velük.
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { clamp, hash } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { sprite } from '../sprites.js';
import { view } from '../view.js';
import { addFarModel, addLight } from './collector.js';

const BACK = -36, // itt mozognak; a hátsó fal -25, a legtávolabbi szikla -44 körül van
  FAR = -42.5, // mögöttük: a derengés
  HAZE = -27, // előttük: a füst
  FLAT = 0.34, // mélységben laposabbak, hogy elférjenek a két fal között
  PARALLAX = 0.035; // ennyit mozdulnak Korommal ellentétesen

export function drawDepths(room) {
  if (!room.depths.length) return;
  const theme = THEMES[room.theme],
    { light, haze, sky = false } = { ...FALLBACK, ...theme.depths },
    drift = clamp(ROOM_W / 2 - (game.player.x - game.cam.x), -ROOM_W / 2, ROOM_W / 2) * PARALLAX;
  for (const p of room.depths) {
    const spot = { ...p, x: game.cam.x + p.x + drift, y: game.cam.y + p.y, sd: p.sd ?? hash(p.x, p.y, 5) * 1000 };
    GIANTS[p.prop]({ ...spot, light, haze, sky, look: { f: 0.17, t: FADED } });
  }
}
const FADED = [0.74, 0.74, 0.77]; // a messzeségben fakóbbak
const FALLBACK = { light: [255, 140, 60], haze: [60, 56, 54] };

const put = (name, x, y, { s = 1, z = BACK, ...turn }, look, lit = 1) =>
  addFarModel(name, flatten(placeModel(x, y, z, { s, ...turn }), FLAT / Math.max(s, 0.6)), { ...look, em: lit });
const flatten = (m, by) => {
  for (const i of [2, 6, 10]) m[i] *= by;
  return m;
};

// derengés mögötte: ettől válik ki a sötétből a körvonala
function backlight({ x, y, light, s }, r, a = 0.3) {
  sprite(x, y, FAR, r * s, r * s * 0.8, 0, 0, light, a * 0.62);
  addLight(x, y, r * 1.5 * s, light, 1.5, -22);
}

// lassan felszálló füst vagy gőz: n gomoly h magasra, közben w szélesre terül
function smoke(x, y, { n = 6, h = 60, w = 14, size = 5, speed = 0.1, color, a = 0.35, z = HAZE, wind = 0, sd = 0 }) {
  for (let i = 0; i < n; i++) {
    const p = (game.time * speed + i / n + hash(i, sd, 41)) % 1,
      r = size * (0.7 + p * 2.6);
    sprite(
      x + (hash(i, sd, 42) - 0.5) * w * p + wind * p * p,
      y - h * p,
      z,
      r,
      r * 0.85,
      i,
      1,
      color,
      a * Math.min(1, p * 6) * (1 - p),
      i + sd,
    );
  }
}

const GIANTS = {
  bigGears(o) {
    const { x, y, s, sd, look } = o,
      slow = game.time * 0.22 * (sd % 2 < 1 ? 1 : -1);
    backlight(o, 78, 0.34);
    put('bigCog', x, y, { s, roll: slow }, look);
    // a kisebbek foga a nagyéba illik: 30 és 16 fog
    for (const [a, z] of [
      [0.55, BACK + 3],
      [2.75, BACK - 1.5],
    ]) {
      const far = 47.2 * s;
      const fit = (a * 46 + 16 * Math.PI - Math.PI) / 16;
      put('smallCog', x + Math.cos(a) * far, y - Math.sin(a) * far, { s, z, roll: fit - (slow * 30) / 16 }, look);
    }
    smoke(x + 20 * s, y + 40 * s, { n: 4, h: 70 * s, w: 40, size: 9 * s, speed: 0.06, color: o.haze, a: 0.3, sd });
  },

  bigFan(o) {
    const { x, y, s, light, look } = o,
      turn = -game.time * 0.75;
    sprite(x, y, FAR, 46 * s, 46 * s, 0, 0, light, 0.6);
    sprite(x, y, FAR, 26 * s, 26 * s, 0, 0, [255, 244, 220], 0.35);
    addLight(x, y, 110 * s, light, 1.7, -14);
    put('fanBlades', x, y, { s, z: BACK - 1.5, roll: turn }, look);
    put('fanRing', x, y, { s, z: BACK }, look);
    // a lapátok között kivetülő fénypászmák körbejárnak
    for (let i = 0; i < 5; i++) {
      const a = -turn + (i / 5 + 0.1) * Math.PI * 2;
      sprite(x + Math.cos(a) * 40 * s, y + Math.sin(a) * 40 * s, HAZE, 40 * s, 15 * s, a, 5, light, 0.17);
    }
  },

  oreHoist(o) {
    const { x, s, look, light } = o,
      top = game.cam.top - 30,
      gap = 76 * s, // két vödör között
      run = game.time * 13,
      part = 48 * s;
    sprite(x, o.y, FAR, 46 * s, ROOM_H * 0.62, 0, 0, light, 0.24);
    for (const side of [-1, 1]) {
      const cx = x + side * 17 * s,
        z = BACK + side * 1.5,
        moved = side < 0 ? -run : run; // balra fel, jobbra le
      const shift = (step) => ((moved % step) + step) % step;
      for (let y = top - part + shift(part); y < top + ROOM_H + 60 + part; y += part)
        put('hoistChain', cx, y, { s, z }, look);
      for (let y = top - gap + shift(gap); y < top + ROOM_H + 60 + gap; y += gap) {
        const sway = Math.sin(game.time * 0.9 + y * 0.013) * 0.035;
        put('bucket', cx, y, { s, z: z + 1, roll: sway }, look, side < 0 ? 1 : 0.12); // lefelé üresen, kihűlve jön
        if (side < 0) sprite(cx, y + 6 * s, BACK + 6, 16 * s, 11 * s, 0, 0, light, 0.3);
      }
    }
    addLight(x, game.player.y - 30, 90, light, 0.9, -20);
  },

  pistons(o) {
    const { x, y, s, look, light, sd } = o;
    backlight(o, 74, 0.26);
    for (const [i, side] of [0, -1, 1].entries()) {
      const k = s * (i ? 0.86 : 1),
        t = game.time * 1.15 + i * 2.1,
        beat = Math.sin(t) + 0.28 * Math.sin(2 * t), // fel lassan, le lökve
        cx = x + side * 36 * s,
        base = y + 12 * s,
        z = BACK - (i ? 2 : -2);
      put('pistonRod', cx, base - (14 + 12 * beat) * k, { s: k, z }, look);
      put('pistonCase', cx, base, { s: k, z: z + 1 }, look, 0.75 + 0.35 * beat);
      sprite(cx, base + 22 * k, z + 8, 13 * k, 13 * k, 0, 0, light, 0.24 + 0.12 * beat);
      const push = Math.max(0, -Math.cos(t));
      for (const d of [-1, 1])
        sprite(
          cx + d * (12 + 10 * push) * k,
          base - 4 * k,
          z + 8,
          12 * k,
          6 * k,
          0,
          1,
          [120, 112, 106],
          0.4 * push,
          i + sd,
        );
    }
  },

  // olvadt salak ömlik alá valahonnan fentről
  slagFall({ x, y, s, sd }) {
    const w = 15 * s;
    sprite(x, y, FAR, 64 * s, ROOM_H * 0.7, 0, 0, [200, 62, 18], 0.3);
    sprite(x, y, BACK, w, ROOM_H / 2 + 12, 0, 4, [1250, 300, 48], 1, sd);
    sprite(x, y, BACK + 1, w * 1.5, ROOM_H * 0.62, 0, 0, [255, 84, 22], 0.3);
    for (const at of [-70, 0, 70])
      addLight(x, y + at, 92 * s, [255, 104, 34], 1.4 + 0.2 * Math.sin(game.time * 5 + at), -22);
  },

  // a feje lassan Korom után fordul
  titan(o) {
    const { x, y, s, light, haze, awake, sd } = o,
      look = o.sky ? misty(o, o.look) : o.look;
    const toward = clamp((game.player.x - x) / 170, -1, 1),
      yaw = -0.62 * toward + 0.03 * Math.sin(game.time * 0.4),
      pulse = awake ? 0.78 + 0.22 * Math.sin(game.time * 1.7) : 0;
    sprite(x, y - 8 * s, FAR, 76 * s, 62 * s, 0, 0, light, awake ? 0.22 : 0.17);
    addLight(x + 30 * toward, y - 46 * s, 120 * s, light, awake ? 1.5 : 1, -14);
    put('titan', x, y, { s, yaw }, look, awake ? pulse * 1.3 : 0.02);
    smoke(x, y + 50 * s, { n: 5, h: 60 * s, w: 90 * s, size: 12 * s, speed: 0.05, color: haze, a: 0.34, sd });
    if (!awake) return;
    const c = Math.cos(yaw),
      n = Math.sin(yaw);
    for (const side of [-1, 1]) {
      const ex = x + (side * 7.4 * c - 16 * n) * s,
        ey = y - 2.9 * s;
      sprite(ex, ey, BACK + 9, 11 * s, 7 * s, 0, 0, [255, 60, 24], 0.75 * pulse);
      const a = 0.62 + 0.1 * Math.sin(game.time * 0.5) + 0.9 * (1 - toward) + side * 0.07; // a tekintete végigsöpör a termen
      sprite(ex + Math.cos(a) * 62, ey + Math.sin(a) * 62, HAZE, 62, 13, a, 5, [255, 50, 24], 0.22 * pulse);
    }
    addLight(x, y + 4, 60 * s, [255, 60, 26], 1.3 * pulse, -18);
  },

  airship(o) {
    const { s, y, sd, haze, look } = o,
      { x, dir } = crossing(o, 6.5, 75),
      cy = y + 2.5 * Math.sin(game.time * 0.5 + sd);
    put('airship', x, cy, { s, sx: -dir, roll: 0.02 * Math.sin(game.time * 0.37) }, misty(o, look), 0.9);
    // keresőfény pásztáz alóla
    const a = Math.PI / 2 + 0.62 * Math.sin(game.time * 0.45 + sd),
      from = [x + dir * 6 * s, cy + 14 * s];
    sprite(from[0] + Math.cos(a) * 62, from[1] + Math.sin(a) * 62, BACK + 7, 62, 17, a, 5, [255, 236, 190], 0.34);
    sprite(from[0], from[1], BACK + 8, 7 * s, 7 * s, 0, 0, [255, 236, 190], 0.8);
    for (let i = 0; i < 6; i++)
      sprite(x + dir * (20 - i * 4.8) * s, cy + 6.6 * s, BACK + 7, 5 * s, 4 * s, 0, 0, [255, 170, 80], 0.3);
    smoke(x - dir * 24 * s, cy + 8 * s, {
      n: 7,
      h: 12,
      w: 8,
      size: 4 * s,
      speed: 0.16,
      color: haze,
      a: 0.5,
      wind: -dir * 60,
      z: BACK + 5,
      sd,
    });
  },

  crawler(o) {
    const { s, y, sd, haze, look } = o,
      { x, dir } = crossing(o, 3.2, 70),
      base = y + 26 * s,
      shake = 0.3 * Math.sin(game.time * 13);
    const far = misty(o, look);
    put('crawler', x, base + shake, { s, sx: -dir }, far, 0.95);
    put(
      'crawlerWheel',
      x + dir * 52 * s,
      base - 26.4 * s + shake,
      { s, sx: -dir, z: BACK + 1, roll: dir * game.time * 0.7 },
      far,
    );
    for (const [dx, up, i] of [
      [2, 58, 1],
      [-6, 53, 2],
      [-34, 61, 3],
    ])
      smoke(x + dir * dx * s, base - up * s, {
        n: 8,
        h: 46,
        w: 16,
        size: 5.4 * s,
        speed: 0.085,
        color: haze,
        a: 0.62,
        wind: -dir * 40,
        z: BACK + 4,
        sd: i + sd,
      });
    sprite(x + dir * 6 * s, base - 24 * s, BACK + 6, 54 * s, 26 * s, 0, 0, [255, 150, 70], 0.16);
    // porfelhő a lánctalpaknál
    for (const dx of [-30, 0, 30])
      smoke(x + dx * s, base + 4, {
        n: 5,
        h: 12,
        w: 46,
        size: 7 * s,
        speed: 0.2,
        color: haze,
        a: 0.4,
        wind: -dir * 26,
        z: BACK + 7,
        sd: dx + 40,
      });
  },

  strider(o) {
    const { s, y, sd, haze, look } = o,
      { x, dir } = crossing(o, 5.2 * s, 66),
      step = game.time * 0.95,
      body = y - 10 * s + 1.8 * s * Math.sin(step * 2);
    const far = misty(o, look);
    // két-két láb elöl és hátul; a túloldaliak messzebb, sötétebben
    for (const [i, dx] of [-15, 25, -7, 33].entries()) {
      const near = i < 2,
        phase = step + [0, 2.2, 3.1, 5.2][i],
        swing = 0.27 * Math.sin(phase),
        lift = Math.max(0, Math.cos(phase)) * 4 * s;
      put(
        'striderLeg',
        x - dir * dx * s,
        body - 1 * s - lift,
        { s, sx: -dir, z: BACK + (near ? 2 : -3), roll: -swing * dir },
        near ? far : { ...far, t: [0.16, 0.18, 0.17] },
      );
    }
    put('strider', x, body, { s, sx: -dir, roll: 0.025 * Math.sin(step) }, far, 1.1);
    const eye = [x + dir * 55 * s, body + 8.6 * s];
    sprite(...eye, BACK + 7, 9 * s, 7 * s, 0, 0, [150, 255, 120], 0.55);
    sprite(x - dir * 5 * s, body - 21 * s, BACK + 7, 16 * s, 8 * s, 0, 0, [170, 255, 130], 0.3);
    // köd a lábainál
    for (let i = 0; i < 7; i++)
      sprite(
        x + (i - 3) * 26 * s + 6 * Math.sin(game.time * 0.3 + i),
        y + 50 * s,
        BACK + 6,
        30 * s,
        13 * s,
        0,
        1,
        haze,
        0.42,
        i + sd,
      );
  },
};

// Aki átvonul a termen: merre, hol tart. speed: képpont másodpercenként; half: ennyivel a szélén túl fordul meg.
// A szerkesztőben a helyén áll, hogy látsszon, hová tették.
function crossing({ sd, s, x }, speed, half) {
  const dir = sd % 2 < 1 ? 1 : -1,
    way = ROOM_W + 2 * half * s,
    at = (game.time * speed + ((sd * 0.618) % 1) * way) % way;
  if (view.still) return { x, dir };
  return { x: game.cam.x + (dir > 0 ? at - half * s : ROOM_W + half * s - at), dir };
}

// A messzi dolgokat a levegő a táj színéhez közelíti.
function misty({ sky }, look) {
  return sky ? { ...look, t: [0.34, 0.34, 0.36], e: sky } : look;
}
