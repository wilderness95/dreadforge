// Ruharedők. Mindegyik függvény megmondja, mennyire domborodik ki a szövet egy ponton.
import { rigidInverse, transform } from '../../src/core/matrix.js';
import { limb } from './shapes.js';

const TURN = Math.PI * 2;

export const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Gyűrődések egy végtag körül, a végtag csontjának terében.
//   y: hol van a csont mentén; angle: merre néz a közepe (0 = előre, +: kifelé); spread: meddig ér körbe
//   reach: ennél távolabb már nem hat (a másik láb, a törzs)
//   tilt: mennyire lejt; bow: mennyire hajlik ívbe; width, height: szélesség, magasság
export function creases(frame, outward, list, reach = 2.9) {
  const inverse = rigidInverse(frame);
  return (p) => {
    const q = transform(inverse, p),
      a = Math.atan2(-outward * q[2], q[0]);
    if (Math.hypot(q[0], q[2]) > reach) return 0;
    let sum = 0;
    for (const { y, angle = 0, spread = 1.3, tilt = 0, bow = 0, width = 0.45, height = 0.25 } of list) {
      let turn = (((a - angle) % TURN) + TURN) % TURN;
      if (turn > Math.PI) turn -= TURN;
      const t = turn / spread;
      if (t * t >= 1) continue;
      const h = q[1] - y - tilt * turn - bow * turn * turn;
      // a redő egyik oldala meredek, a másik lankás
      const w = h > 0 ? width : width * 0.55;
      if (Math.abs(h) < w * 2.6) sum += height * (1 - t * t) ** 1.5 * Math.exp(-((h / w) ** 2));
    }
    return sum;
  };
}

// Egymásra torlódó, cikkcakkos redők (bokánál, térdnél, könyöknél).
export function stack({ from, to, count, height = 0.3, width = 0.4, seed = 1, spread = 1.5 }) {
  const rand = random(seed);
  return Array.from({ length: count }, (_, i) => ({
    y: from + ((to - from) * (i + 0.5 * rand())) / Math.max(1, count - 1),
    angle: (i % 2 ? 1 : -1) * (0.7 + rand() * 0.7) + (i % 3 ? 0 : Math.PI),
    spread: spread * (0.8 + 0.5 * rand()),
    tilt: (rand() - 0.5) * 0.7,
    bow: (rand() - 0.4) * 0.35,
    width: width * (0.75 + 0.5 * rand()),
    height: height * (0.7 + 0.5 * rand()),
  }));
}

// Feszülő redők két pont között. list: [honnan, hova, magasság, szélesség]
export function pulls(list, o = {}) {
  const lines = list.map(([from, to, height, width]) => ({
    height,
    width,
    line: limb(from, to, 0, 0, o),
  }));
  return (p) => {
    let sum = 0;
    for (const { line, height, width } of lines) {
      const d = line.distance(p);
      if (d > width * 2.5) continue;
      const t = line.along(p);
      sum += height * Math.exp(-((d / width) ** 2)) * (1 - (2 * t - 1) ** 4);
    }
    return sum;
  };
}

// Szalag egy felületen: öv, heveder, szegés. d: a felület távolsága; across: távolság a szalag középvonalától
export function band(d, thick, across, half, round = 0.08) {
  const x = d - thick + round,
    y = Math.abs(across) - half + round;
  return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(0, Math.max(x, y)) - round;
}
