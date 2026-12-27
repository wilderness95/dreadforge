// A nagy termek látványa. Mindegyik egy függvény, mint a mélység óriásai (depths.js); megkapja a terem közepét (x, y).
// rise: 0–1, az első belépéskor lassan kivilágosodik (game/halls.js).
import { clamp, hash, lerp, smooth } from '../../core/math.js';
import { game } from '../../core/state.js';
import { sprite } from '../sprites.js';
import { BACK, FAR, HAZE, put, smoke } from './far.js';
import { addLight } from './collector.js';

const wave = (speed, shift = 0) => 0.5 + 0.5 * Math.sin(game.time * speed + shift);
const lamp = (color) => color.map((v) => (v / 255) ** 1.7);
const tint = (color, k) => color.map((v) => (v / 255) * k);

// hol van Korom a terem közepéhez képest: -1 a bal, 1 a jobb szélen
const side = (x) => clamp((game.player.x - x) / 170, -1, 1);

export const HALLS = {
  // Akna: óriás kristályszív a hegy közepén, körülötte lebegő szilánkok
  crystalHeart({ x, y, look, rise }) {
    const blue = [96, 190, 255],
      violet = [150, 120, 255],
      beat = (0.72 + 0.28 * Math.max(0, Math.sin(game.time * 1.5)) ** 3) * rise;
    sprite(x, y + 6, FAR, 165, 104, 0, 0, [40, 96, 190], 0.5 * beat);
    sprite(x, y + 14, FAR + 1, 62, 74, 0, 0, blue, 0.34 * beat);
    // [x, y, méret, dőlés]; az utolsó három a mennyezetről lóg
    for (const [i, [dx, dy, s, roll]] of [
      [0, 62, 6.2, 0.03],
      [-34, 66, 4.1, -0.42],
      [38, 66, 4.4, 0.38],
      [-74, 74, 2.9, -0.8],
      [80, 72, 3.1, 0.74],
      [-118, 82, 2, -0.5],
      [124, 82, 2.2, 0.5],
      [-66, -96, 3.2, Math.PI + 0.16],
      [22, -104, 2.4, Math.PI - 0.1],
      [92, -98, 3.6, Math.PI - 0.24],
    ].entries()) {
      const color = i % 3 === 1 ? violet : blue,
        glow = (0.6 + 1.3 * beat) * (i ? 0.72 + 0.28 * wave(0.9, i * 2) : 1);
      put('crystal', x + dx, y + dy, { s, roll, yaw: i * 1.3, z: BACK - (i ? 1.5 : -1) }, { ...look, lamp: lamp(color), sd: i * 7 }, glow);
      if (i < 5) addLight(x + dx, y + dy - 26, 96, color, 0.9 * glow, -16);
    }
    for (let i = 0; i < 22; i++) {
      const a = game.time * (0.05 + 0.08 * hash(i, 6)) + i * 1.9,
        r = 34 + 104 * hash(i, 7),
        k = wave(2.6, i * 2.3) ** 4;
      sprite(x + Math.cos(a) * r, y + 6 + Math.sin(a) * r * 0.5, BACK + 7, 1.1 + 2.4 * k, 1.1 + 2.4 * k, 0, 0, i % 3 ? blue : violet, (0.35 + 1.5 * k) * beat);
    }
    // fényküllők, lassan fordulnak
    for (let i = 0; i < 6; i++) {
      const a = game.time * 0.07 + (i * Math.PI) / 3;
      sprite(x + Math.cos(a) * 74, y + 14 + Math.sin(a) * 74, HAZE, 74, 20, a, 5, blue, 0.13 * beat);
    }
    addLight(x, y, 190, blue, 1.8 * beat, -10);
  },

  // Olvasztó: láncokon lógó óriás üst, amely időnként megdől, és elárasztja fénnyel a termet
  blastFurnace({ x, y, look, rise }) {
    const t = game.time % 12,
      tilt = smooth(clamp((t - 2) / 2, 0, 1)) * (1 - smooth(clamp((t - 8) / 2, 0, 1))),
      pour = smooth(clamp((tilt - 0.6) / 0.35, 0, 1)) * rise,
      hot = [255, 122, 40],
      s = 3.7,
      arm = 26 * s, // a füle tetejétől a csapokig, amelyeken billen
      cx = x + 92,
      cy = y + 2 + 1.5 * Math.sin(game.time * 0.8),
      roll = 0.92 * tilt + 0.02 * Math.sin(game.time * 0.8),
      floor = y + 106;
    sprite(x + 30, y + 30, FAR, 165, 100, 0, 0, [190, 62, 20], (0.26 + 0.16 * pour) * rise);
    put('boiler', x - 100, floor, { s: 3.5, z: BACK - 3 }, look, 0.7 + 0.4 * wave(3));
    addLight(x - 96, y + 30, 110, hot, (0.8 + 0.3 * wave(3)) * rise, -20);
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) put('hoistChain', cx + d * 10.5 * s, cy - 24 - i * 48, { s: 1, z: BACK + 2 }, look);
    put('crucible', cx - Math.sin(roll) * arm, cy - Math.cos(roll) * arm, { s, roll, z: BACK }, look, 0.7 + 0.5 * tilt);
    addLight(cx - 30, y, 130, hot, (0.7 + 1.1 * pour) * rise, -14);
    if (pour < 0.02) return;
    // a szája bal széléről ömlik
    const lipX = cx - 8 * s * Math.cos(roll) - 3,
      lipY = cy + 8 * s * Math.sin(roll),
      half = (floor - lipY) / 2,
      w = 6 * pour;
    sprite(lipX, lipY + half, BACK + 6, w, half, 0, 4, [1300, 340, 60], 1, 3);
    sprite(lipX, lipY + half, BACK + 7, w * 3, half * 1.1, 0, 0, hot, 0.26 * pour);
    sprite(lipX, floor - 4, BACK + 8, 54 * pour, 17 * pour, 0, 0, [255, 160, 64], 0.5 * pour);
    addLight(lipX, floor - 14, 130, [255, 140, 50], 1.8 * pour + 0.25 * wave(23), -12);
    for (let i = 0; i < 18; i++) {
      const p = (game.time * 1.3 + hash(i, 3)) % 1,
        dx = (hash(i, 4) - 0.5) * 110;
      sprite(lipX + dx * p, floor - 6 - 62 * hash(i, 5) * p + 74 * p * p, BACK + 9, 1.3, 1.3, 0, 0, [255, 200, 110], 2.2 * pour * (1 - p));
    }
    smoke(lipX, floor - 4, { n: 5, h: 80, w: 60, size: 9, speed: 0.16, color: [96, 58, 40], a: 0.3 * pour });
  },

  // Láp: az Öreg Fa. Alszik, de ha Korom közel jön, kinyitja a szemét, és utánanéz
  elderTree({ x, y, look, rise }) {
    const green = [150, 255, 130],
      toward = side(x),
      near = 1 - Math.abs(toward),
      blink = Math.abs(((game.time + 1) % 5.3) - 0.12) < 0.12 ? 0.1 : 1,
      open = smooth(clamp(near * 2.2 - 0.35, 0, 1)) * blink * rise,
      far = { ...look, t: [0.62, 0.66, 0.6] };
    sprite(x, y - 10, FAR, 150, 110, 0, 0, [70, 150, 110], 0.26 * rise);
    put('trunk', x, y + 116, { s: 4.5, yaw: 0.4 + 0.05 * toward, z: BACK }, far);
    for (const [i, [dx, dy, s, roll]] of [
      [-58, 70, 1.7, -0.5],
      [56, 52, 1.5, 0.6],
      [-50, 14, 1.1, -0.9],
      [62, 100, 1.9, 0.2],
      [-76, 104, 1.6, -0.1],
    ].entries()) {
      const glow = (0.75 + 0.35 * wave(1.1, i * 1.7)) * rise;
      put('shrooms', x + dx, y + dy, { s, roll, yaw: i, z: BACK + 6 }, look, glow);
      sprite(x + dx, y + dy - 12 * s, BACK + 9, 26 * s, 20 * s, 0, 0, [70, 230, 200], 0.2 * glow);
    }
    addLight(x, y + 60, 130, [80, 230, 190], 1.1 * rise, -14);
    for (const d of [-1, 1]) {
      const ex = x + d * 17 + 3 * toward,
        ey = y - 22 + 2 * d;
      sprite(ex, ey, BACK + 9, 15, 3 + 9 * open, d * 0.16, 0, green, 0.24 + 0.5 * open);
      sprite(ex, ey, BACK + 10, 7.5, 0.7 + 4 * open, d * 0.16, 0, [235, 255, 170], 0.25 + 1.1 * open);
      sprite(ex + 3.4 * toward, ey, BACK + 11, 1.6, 0.3 + 3.4 * open, 0, 11, [10, 24, 10], 0.95 * open);
      addLight(ex, ey, 60, green, 1.2 * open, -20);
    }
    for (let i = 0; i < 18; i++) {
      const a = game.time * (0.16 + 0.1 * hash(i, 2)) + i * 2.4,
        r = 40 + 110 * hash(i, 3);
      sprite(x + Math.cos(a) * r, y + 6 + Math.sin(a * 1.7) * 62 * hash(i, 4), HAZE + 2, 1.5, 1.5, 0, 0, [190, 255, 140], (0.4 + 1.4 * wave(2.4, i * 3) ** 3) * rise);
    }
  },

  // Kanyon: egy sárkány csontváza; a szeme parazsa felizzik, ha valaki elmegy előtte
  dragonBones({ x, y, look, rise }) {
    const ember = [255, 104, 30],
      near = clamp(1 - Math.abs(game.player.x - x) / 150, 0, 1),
      glow = (0.35 + 0.65 * near) * (0.8 + 0.2 * wave(2.2)) * rise,
      bone = { ...look, t: [0.86, 0.8, 0.72] },
      floor = y + 106;
    sprite(x, y + 20, FAR + 1, 160, 80, 0, 0, [220, 110, 50], 0.16 * rise);
    put('ribs', x + 66, floor, { s: 3, yaw: 0.35, z: BACK - 2 }, bone);
    put('ribs', x + 22, floor + 4, { s: 2.2, yaw: 0.35, z: BACK - 4 }, { ...bone, t: [0.6, 0.55, 0.5] });
    const nod = 0.02 * Math.sin(game.time * 0.35);
    put('beastSkull', x - 52, floor - 2, { s: 3.9, yaw: 0.25 + 0.12 * side(x), roll: nod, z: BACK + 1 }, bone);
    const ex = x - 45,
      ey = floor - 39;
    sprite(ex, ey, BACK + 9, 15, 12, 0, 0, ember, 0.6 * glow);
    sprite(ex, ey, BACK + 10, 4.5, 3.4, 0, 0, [255, 220, 140], 1.2 * glow);
    addLight(ex, ey, 74, ember, 1.8 * glow, -20);
    smoke(x - 52, floor - 22, { n: 6, h: 60, w: 60, size: 8, speed: 0.08, color: [150, 84, 50], a: 0.3 * rise, z: BACK + 8 });
    smoke(x + 40, floor, { n: 7, h: 24, w: 200, size: 14, speed: 0.06, color: [170, 104, 60], a: 0.3, z: BACK + 7, wind: 40 });
  },

  // Hágó: jégoszlopok sora, amelyeken végigfut a sarki fény
  iceOrgan({ x, y, look, rise }) {
    const colors = [
        [90, 255, 190],
        [90, 200, 255],
        [170, 130, 255],
      ],
      floor = y + 50;
    for (let i = 0; i < 9; i++) {
      const k = i - 4,
        s = 2.35 - 0.24 * Math.abs(k),
        px = x + k * 31,
        ring = Math.max(0, Math.sin(game.time * 1.1 - Math.abs(k) * 0.75)) ** 4 * rise, // középről indul kifelé
        color = colors[(i + Math.floor(game.time * 0.12)) % 3],
        height = 50 * s;
      put('icePillar', px, floor, { s, sx: 0.72, yaw: i * 0.8, z: BACK + (i % 2 ? -2 : 1) }, { ...look, e: tint(color, 0.03 + 0.15 * ring) });
      sprite(px, floor - height * 0.55, BACK + 7, 17 * s, height * 0.72, 0, 0, color, 0.05 + 0.15 * ring);
      if (i % 2 === 0) addLight(px, floor - height * 0.5, 84, color, (0.35 + 0.8 * ring) * rise, -16);
      sprite(px, floor - height - 16 * ring - 4, BACK + 8, 2 + 5 * ring, 26 * ring, 0, 0, color, 0.6 * ring);
    }
  },

  // Vaskorona: két kőóriás őrzi a termet; a szemük Koromot követi. Közöttük óriás inga leng
  ironHall({ x, y, look, rise }) {
    const red = [255, 64, 26],
      floor = y + 106,
      swing = 0.62 * Math.sin(game.time * 1.05),
      pivot = y - 118,
      length = 128,
      cx = x + Math.sin(swing) * length,
      cy = pivot + Math.cos(swing) * length;
    sprite(x, y + 10, FAR, 150, 104, 0, 0, [120, 40, 30], 0.42 * rise);
    sprite(x, floor - 20, FAR + 1, 130, 40, 0, 0, [200, 70, 30], 0.3 * rise);
    for (let i = 0; i < 3; i++) {
      const at = 20 + i * 42;
      put('hoistChain', x + Math.sin(swing) * at, pivot + Math.cos(swing) * at, { s: 1, roll: -swing, z: BACK - 2 }, look);
    }
    put('bigCog', cx, cy, { s: 0.95, roll: -swing * 2.4, z: BACK - 1 }, look);
    sprite(cx, cy, BACK + 5, 42, 42, 0, 0, [255, 110, 50], 0.12 * rise);
    addLight(cx, cy, 90, [255, 120, 60], 1.1 * rise, -18);
    for (const d of [-1, 1]) {
      const sx = x + d * 108,
        eyeY = floor - 154.5,
        a = Math.atan2(game.player.y - 26 - eyeY, game.player.x - sx),
        pulse = lerp(0.65, 1, wave(1.6, d)) * rise;
      put('statue', sx, floor, { s: 4.2, sx: -d, yaw: 0.25 * d, z: BACK + 2 }, { ...look, t: [0.4, 0.4, 0.45] }, 0.4);
      addLight(sx, floor - 60, 120, [170, 150, 200], 0.55 * rise, -8);
      for (const e of [-4.5, 4.5]) sprite(sx + e, eyeY, BACK + 12, 6, 4, 0, 0, red, 0.9 * pulse);
      sprite(sx + Math.cos(a) * 80, eyeY + Math.sin(a) * 80, HAZE, 80, 15, a, 5, red, 0.2 * pulse);
      addLight(sx, eyeY, 50, red, 1.2 * pulse, -16);
    }
  },
};
