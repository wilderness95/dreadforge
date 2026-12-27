// A feladványok tárgyai: a pecsét, az áramfejlesztő és a kapcsolókristály.
// A világító részek fehérek: a játék színezi őket, mint a kapcsolók lámpáit.
import { mix, shade, smooth } from './human.js';
import { armour, glow, metal } from './paint.js';
import { shard } from './beams.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, block, chain, limb, noise, ring, rod } from './shapes.js';

const LAMP = [255, 255, 255];
const both = (make) => [1, -1].map(make);
const around = (n, make, from = 0) => Array.from({ length: n }, (_, i) => make(from + (i / n) * Math.PI * 2, i));
const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });

const brass = metal([150, 108, 46], [240, 208, 130], 0.65);
const copper = metal([150, 84, 46], [226, 150, 98], 0.5);
const iron = metal([58, 58, 62], [150, 146, 138], 0.55);
const porcelain = (p, n, light, layer, edge) => ({
  color: shade(mix([206, 198, 180], [120, 104, 82], 0.7 * smooth(0.8, 0.45, light)), 0.4 + 0.65 * light + edge * 0.1),
  material: 14,
});

/* ---------- pecsét: hatszögű rézérem, közepén izzó kő; az origó a közepe ---------- */
export function buildSeal() {
  const corner = (r) => around(6, (a) => [r * Math.cos(a), r * Math.sin(a), 0], Math.PI / 2);
  const outer = corner(6),
    disc = new Layer(brass)
      .add(rod([0, 0, -0.7], [0, 0, 0.7], 5.2, { round: 0.2 }))
      .add(
        outer.map((from, i) => limb(from, outer[(i + 1) % 6], 0.9, 0.9)),
        0.3,
      )
      .add(
        outer.map((at) => ball(at, [1.25, 1.25, 1.1])),
        0.3,
      )
      .cut(
        around(12, (a) => ball([3.9 * Math.cos(a), 3.9 * Math.sin(a), 1], 0.42)),
        0.05,
      );
  const setting = new Layer(iron).add(ring([0, 0, 0.8], 2.6, 0.45, 2));
  const stone = new Layer(glow(LAMP)).add(ball([0, 0, 0.7], [2.2, 2.2, 1.3]));
  return finish(
    [disc, setting, stone],
    [
      [-7.6, -7.6, -2],
      [7.6, 7.6, 2.6],
    ],
    0.13,
  );
}

/* ---------- áramfejlesztő: vasalapon fekvő réztekercs, fölötte szigetelők és izzó mag ---------- */
export function buildGenerator() {
  const hazard = (p, n) =>
    n[2] > 0.5 && p[1] < 6 ? (Math.floor((p[0] + p[1] + 60) / 2.8) % 2 ? [176, 128, 38] : [34, 32, 32]) : undefined;
  const base = new Layer(armour([70, 76, 82], { mark: hazard }))
    .add(block([0, 3, 0], [13, 3, 8], 0.8))
    .add(
      both((s) => block([s * 10.5, 15, 0], [2.2, 11, 6.2], 0.8)),
      0.4,
    )
    .add(block([0, 27, 0], [12.6, 1.8, 6.8], 0.7), 0.4);
  const core = new Layer(iron).add(rod([-9, 15, 0], [9, 15, 0], 4.6, { round: 0.4 }));
  const coils = new Layer(copper).add(
    Array.from({ length: 9 }, (_, i) => ring([-6.8 + i * 1.7, 15, 0], 6.4, 0.85, 0, { k: 0 })),
    0,
  );
  const bolts = new Layer(iron).add(
    both((s) => [6, 15, 24].map((y) => ball([s * 10.6, y, 6.4], [0.9, 0.9, 0.6]))).flat(),
  );
  const posts = new Layer(porcelain).add(
    both((s) => [0, 1, 2].map((i) => rod([s * 7, 29 + i * 2, 0], [s * 7, 30 + i * 2, 0], 2.4 - i * 0.35))).flat(),
    0.1,
  );
  const cables = new Layer((p, n, light) => ({ color: shade([46, 40, 36], 0.4 + 0.7 * light), material: 15 })).add(
    both((s) =>
      chain(
        [
          [s * 7, 35, 0],
          [s * 11.5, 33, 2],
          [s * 13.4, 22, 4],
          [s * 12.6, 8, 5.5],
        ],
        [0.75, 0.75, 0.75, 0.75],
      ),
    ),
    0.1,
  );
  const lamp = new Layer(glow(LAMP)).add(ball([0, 33.5, 0], [3.4, 4.6, 3.4]));
  const cage = new Layer(iron)
    .add([ring([0, 29.8, 0], 3.8, 0.55, 1), ring([0, 37.2, 0], 2.6, 0.4, 1, { k: 0 })], 0)
    .add(
      around(4, (a) =>
        chain(
          [
            [3.8 * Math.cos(a), 30, 3.8 * Math.sin(a)],
            [4.2 * Math.cos(a), 34, 4.2 * Math.sin(a)],
            [2.4 * Math.cos(a), 37.4, 2.4 * Math.sin(a)],
          ],
          [0.42, 0.42, 0.42],
        ),
      ),
      0.05,
    );
  return finish(
    [base, core, coils, bolts, posts, cables, lamp, cage],
    [
      [-14.6, -0.4, -9],
      [14.6, 39, 9],
    ],
    0.3,
  );
}

/* ---------- kapcsolókristály: vasoszlopon, kalitkában; a golyó átbillenti ---------- */
export function buildEye() {
  const post = new Layer(armour([92, 78, 58]))
    .add(block([0, 1.2, 0], [6, 1.4, 4.4], 0.5))
    .add(rod([0, 2, 0], [0, 13, 0], 1.6, { round: 0.3 }), 0.8)
    .add(ball([0, 13.6, 0], [3.6, 1.5, 3.6]), 0.6);
  const glass = new Layer((p, n) => {
    const facet = 0.5 + 0.5 * (n[0] * 0.55 + n[1] * 0.45 + n[2] * 0.35);
    return { color: shade(LAMP, Math.min(1, 0.25 + 0.75 * facet * facet + 0.1 * noise(p[0], p[1], p[2]))), material: 4 };
  }).add([shard([0, 21, 0], [0, 31, 0], 3.6, 0.2), shard([0, 21.4, 0], [0, 14.6, 0], 3.6, 0.2)]);
  const cage = new Layer(brass)
    .add([ring([0, 15, 0], 4.6, 0.55, 1), ring([0, 30, 0], 3.4, 0.45, 1, { k: 0 })], 0)
    .add(
      around(
        4,
        (a) =>
          chain(
            [
              [4.6 * Math.cos(a), 15, 4.6 * Math.sin(a)],
              [6.2 * Math.cos(a), 22, 6.2 * Math.sin(a)],
              [3.4 * Math.cos(a), 30, 3.4 * Math.sin(a)],
              [0, 33.6, 0],
            ],
            [0.45, 0.45, 0.45, 0.45],
          ),
        0.785,
      ),
      0.05,
    );
  return finish(
    [post, glass, cage],
    [
      [-7.4, -0.4, -7.4],
      [7.4, 34.6, 7.4],
    ],
    0.2,
  );
}
