// A sugárhíd és a sugárkapu fejei, a kapcsolójuk, és a titkos kamrák kristályai.
// A világító részek fehérek: a játék színezi őket a sugár színére.
import { mix, shade, smooth } from './human.js';
import { armour, glow, metal } from './paint.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, block, chain, clouds, limb, noise, ring, rod } from './shapes.js';

const STONE = 7;
const LAMP = [255, 255, 255];
const both = (make) => [1, -1].map(make);
const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });

const copper = metal([150, 84, 46], [226, 150, 98], 0.5);
const iron = metal([62, 62, 66], [150, 146, 138], 0.5);
const porcelain = (p, n, light, layer, edge) => ({
  color: shade(mix([206, 198, 180], [120, 104, 82], 0.7 * smooth(0.8, 0.45, light)), 0.4 + 0.65 * light + edge * 0.1),
  material: 14,
});
// ferde figyelmeztető csíkok a burkolat elején
const hazard = (from, to) => (p, n) => {
  if (n[2] < 0.5 || p[1] < from || p[1] > to) return undefined;
  return Math.floor((p[0] + p[1] + 60) / 2.4) % 2 ? [176, 128, 38] : [34, 32, 32];
};

// A híd egyik feje: a kő peremén ül, x a sugár iránya, a járófelület y = 0.
export function buildBeamHead() {
  const shell = new Layer(armour([74, 80, 88], { mark: hazard(-13, -9.6) }))
    .add(block([-0.5, -6.5, 0], [3.4, 7, 7.2], 0.9))
    .add(block([1.6, -3, 0], [3, 3.2, 6.2], 1.1), 0.6)
    .add(block([-1.6, 0.1, 0], [2.6, 0.7, 7.6], 0.4), 0.2)
    .cut(block([5.2, -2.6, 0], [2, 1.7, 5.2], 0.6), 0.15)
    .cut(
      [0, 1, 2].map((i) => block([-0.4, -6.2 - i * 1.1, 7.3], [2, 0.26, 0.5], 0.1)),
      0.06,
    );
  const bolts = new Layer(iron).add(
    both((s) => [
      ball([s * 2.3 - 0.5, -8.6, 7.1], [0.62, 0.62, 0.4]),
      ball([s * 2.3 - 0.5, -12.6, 7.1], [0.62, 0.62, 0.4]),
    ]),
  );
  const coils = new Layer(copper)
    .add(
      [0, 1, 2].map((i) => ring([2.1 + i * 1.05, -2.6, 0], 3.5, 0.5, 0, { k: 0 })),
      0,
    )
    .add(
      chain(
        [
          [2.2, -5.9, 3],
          [1.2, -8, 5.2],
          [1.6, -10.5, 6.4],
          [0.2, -12.4, 6.2],
        ],
        [0.5, 0.45, 0.45, 0.5],
      ),
      0.1,
    )
    .bend((d, p) => Math.max(d, p[1] - 0.5));
  const lens = new Layer(glow(LAMP)).add(block([4.3, -2.5, 0], [0.7, 1.4, 4.8], 0.5));
  return finish(
    [shell, bolts, coils, lens],
    [
      [-5, -14.5, -8.6],
      [6.4, 1.6, 8.6],
    ],
    0.24,
  );
}

// A kapu egyik feje: a padlón áll, három fúvókája felfelé néz; a mennyezeten fejjel lefelé ugyanez.
export function buildGateHead() {
  const shell = new Layer(armour([74, 80, 88], { mark: hazard(0.4, 2.2) }))
    .add(block([0, 1.1, 0], [11, 1.5, 6.6], 0.6))
    .add(block([0, 2.7, 0], [9.2, 1.3, 5], 0.7), 0.5)
    .cut(
      [-5.6, 0, 5.6].map((x) => rod([x, 2.4, 0], [x, 6, 0], 1.7)),
      0.1,
    );
  const nozzles = new Layer(copper).add(
    [-5.6, 0, 5.6].flatMap((x) => [ring([x, 4, 0], 2, 0.52, 1, { k: 0 }), ring([x, 4.9, 0], 1.75, 0.36, 1, { k: 0 })]),
  );
  const bolts = new Layer(iron).add(both((s) => ball([s * 9.6, 2.6, 3.4], [0.8, 0.55, 0.8])));
  const lens = new Layer(glow(LAMP)).add([-5.6, 0, 5.6].map((x) => ball([x, 3.4, 0], [1.4, 1, 1.4])));
  return finish(
    [shell, nozzles, bolts, lens],
    [
      [-11.8, -0.8, -7.4],
      [11.8, 6, 7.4],
    ],
    0.26,
  );
}

// Késes kapcsoló: palatábla a falon, két porcelán szigetelő, fölötte a jelzőlámpa. A közepe az origó.
export function buildSwitchBase() {
  const board = new Layer((p, n, light) => ({
    color: shade([58, 60, 66], (0.4 + 0.7 * light) * (0.75 + 0.5 * clouds(p[0] * 0.5, p[1] * 0.5, p[2]))),
    material: STONE,
  })).add(block([0, -0.6, 0], [6.6, 9.2, 0.9], 0.35));
  const frame = new Layer(armour([92, 78, 58]))
    .add(both((s) => block([s * 6.8, -0.6, 0.2], [0.8, 10, 1.3], 0.3)))
    .add(
      both((s) => block([0, -0.6 + s * 9.6, 0.2], [7.6, 0.8, 1.3], 0.3)),
      0.1,
    )
    .add(rod([0, 9.4, 0.4], [0, 11.6, 0.4], 2, { k: 0.3 }));
  const white = new Layer(porcelain).add(
    both((s) =>
      [5, -5.2].flatMap((y) => [0, 1].map((i) => rod([s * 3, y, 0.6 + i], [s * 3, y, 1.5 + i], 1.7 - i * 0.3))),
    ),
    0.1,
  );
  const contacts = new Layer(copper)
    .add(
      both((s) => both((t) => block([s * 3 + t * 0.62, 5, 3.4], [0.2, 1.2, 1.2], 0.1, { k: 0 }))),
      0,
    )
    .add(
      both((s) => block([s * 3, -5.2, 2.9], [1, 1, 0.5], 0.15)),
      0,
    )
    .add(
      both((s) => rod([s * 4.4, -5.2, 3.5], [s * 1.6, -5.2, 3.5], 0.42)),
      0.05,
    )
    .add(
      both((s) =>
        chain(
          [
            [s * 3, -6, 2.4],
            [s * 3.4, -7.6, 2],
            [s * 2.6, -9.6, 1.6],
            [s * 3, -12, 0.6],
          ],
          [0.5, 0.5, 0.5, 0.5],
        ),
      ),
      0.1,
    );
  const lamp = new Layer(glow(LAMP)).add(ball([0, 12.2, 0.8], [1.7, 1.9, 1.7]));
  const guard = new Layer(iron)
    .add([ring([0, 11.4, 0.8], 2, 0.3, 1), ring([0, 13, 0.8], 1.8, 0.24, 1, { k: 0 })], 0)
    .add(
      both((s) =>
        chain(
          [
            [s * 2, 11.2, 0.8],
            [s * 1.9, 13.2, 0.8],
            [0, 14.6, 0.8],
          ],
          [0.24, 0.24, 0.24],
        ),
      ),
      0.05,
    );
  return finish(
    [board, frame, white, contacts, lamp, guard],
    [
      [-8.6, -13, -1.8],
      [8.6, 15.4, 5.2],
    ],
    0.2,
  );
}

// A kapcsoló két rézkése a piros fogantyúval; az origó a csuklópánt, y a kések iránya.
export function buildSwitchArm() {
  const blades = new Layer(copper)
    .add(both((s) => block([s * 3, 5.6, 0], [0.26, 6.2, 0.95], 0.12)))
    .add(both((s) => rod([s * 3.7, 0, 0], [s * 2.3, 0, 0], 1), 0.05));
  const bar = new Layer((p, n, light) => ({
    color: shade([48, 40, 36], (0.4 + 0.7 * light) * (0.8 + 0.4 * noise(p[0], p[1] * 3, p[2]))),
    material: 15,
  })).add(block([0, 11.6, 0], [4.4, 0.85, 1.1], 0.3));
  const grip = new Layer((p, n, light, layer, edge) => ({
    color: shade(mix([150, 34, 24], [196, 96, 62], smooth(0.1, 0.4, edge)), 0.4 + 0.7 * light),
    material: 14,
  })).add([limb([0, 12, 0], [0, 15.4, 0], 0.8, 1.2), ball([0, 16.4, 0], [1.55, 1.7, 1.55])], 0.4);
  const pin = new Layer(iron).add(both((s) => ball([s * 3, 10.9, 1], [0.45, 0.45, 0.3])));
  return finish(
    [blades, bar, grip, pin],
    [
      [-5.2, -1.6, -2.2],
      [5.2, 18.8, 2.2],
    ],
    0.17,
  );
}

/* ---------- kristályok ---------- */
// hatszögű oszlop, hegyes véggel
export function shard(from, to, radius, turn) {
  const d = to.map((v, i) => v - from[i]),
    len = Math.hypot(...d),
    u = d.map((v) => v / len),
    a = Math.abs(u[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1],
    t = a[0] * u[0] + a[2] * u[2],
    x = a.map((v, i) => v - u[i] * t),
    xl = Math.hypot(...x),
    X = x.map((v) => v / xl),
    Y = [u[1] * X[2] - u[2] * X[1], u[2] * X[0] - u[0] * X[2], u[0] * X[1] - u[1] * X[0]];
  const pad = radius * 1.3;
  return {
    k: 0,
    box: [from.map((v, i) => Math.min(v, to[i]) - pad), from.map((v, i) => Math.max(v, to[i]) + pad)],
    distance(p) {
      const q = p.map((v, i) => v - from[i]),
        h = q[0] * u[0] + q[1] * u[1] + q[2] * u[2],
        r = q[0] * X[0] + q[1] * X[1] + q[2] * X[2],
        s = q[0] * Y[0] + q[1] * Y[1] + q[2] * Y[2];
      let side = -1e9;
      for (let i = 0; i < 6; i++) {
        const w = turn + (i * Math.PI) / 3;
        side = Math.max(side, r * Math.cos(w) + s * Math.sin(w));
      }
      const tip = side * 0.8 + (h - len) * 0.6;
      return Math.max(side - radius, tip, -h);
    },
  };
}

export function buildCrystal() {
  const stone = new Layer((p, n, light) => ({
    color: shade([84, 78, 76], (0.35 + 0.75 * light) * (0.7 + 0.6 * clouds(p[0] * 0.6, p[1] * 0.6, p[2] * 0.6))),
    material: STONE,
  }))
    .add(
      [ball([-2.4, 0, 0], [5.2, 2.2, 4]), ball([3.2, -0.2, 0.6], [4.4, 1.8, 3.6]), ball([0, 0.3, -1.4], [4, 2.8, 3])],
      0.8,
    )
    .bend((d, p) => d + (clouds(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9) - 0.5) * 1.1);
  // a lapok a normáljuk szerint kapnak árnyalatot: különben a világító anyag egyszínű folt lenne
  const glass = new Layer((p, n, light, layer, edge) => {
    const facet = 0.5 + 0.5 * (n[0] * 0.55 + n[1] * 0.45 + n[2] * 0.35),
      core = 0.6 + 0.4 * noise(p[0] * 0.7, p[1] * 0.4, p[2] * 0.7),
      root = smooth(0, 7, p[1]);
    const v = (0.16 + 0.62 * facet * facet) * core * (0.4 + 0.6 * root) + 0.5 * smooth(0.12, 0.42, edge);
    return { color: shade(LAMP, Math.min(1, v)), material: 4 };
  }).add([
    shard([0, 0, 0], [0.8, 15.5, -0.4], 2, 0.2),
    shard([-2.2, 0, 0.8], [-6.4, 10.4, 1.6], 1.5, 0.5),
    shard([2.4, 0, 0.6], [6.6, 9, 1.8], 1.35, 0.1),
    shard([-0.8, 0, 2], [-1.8, 7.4, 4.2], 1.15, 0.8),
    shard([1.6, 0, 2.2], [3, 5.2, 4.6], 0.85, 0.3),
    shard([-3.6, 0, 1.4], [-8, 4.2, 3], 0.8, 0),
  ]);
  return finish(
    [stone, glass],
    [
      [-10, -2.4, -5.6],
      [9.4, 17.6, 6.6],
    ],
    0.24,
  );
}
