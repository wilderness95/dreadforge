// Ami játék közben széttörik, fölrobban vagy leszakad: olajoshordó, láda, függő teher, a törmelékük, és a ládában
// talált elemózsia.
import { mix, shade, smooth } from './human.js';
import { around, both, finish, range } from './kit.js';
import { armour, fabric, metal, rusty } from './paint.js';
import { brass, iron, rivets, steel } from './props.js';
import { Layer } from './sculpt.js';
import { ball, block, clouds, limb, noise, ring, rod, tube } from './shapes.js';

const GLOW = 4,
  WOOD = 6,
  WOOL = 16;

const timber =
  (base, worn = [196, 164, 118]) =>
  (p, n, light, layer, edge) => ({
    color: shade(
      mix(base, worn, 0.6 * smooth(0.1, 0.36, edge)),
      (0.36 + 0.7 * light) * (0.78 + 0.42 * noise(p[0] * 0.3, p[1] * 0.8, p[2] * 0.8)),
    ),
    material: WOOD,
  });
const rope = (p, n, light) => ({
  color: shade(
    mix([128, 104, 64], [186, 158, 108], 0.5 + 0.5 * Math.sin((p[0] + p[1] * 1.3 + p[2]) * 5)),
    0.35 + 0.75 * light,
  ),
  material: WOOL,
});

/* ---------- olajoshordó: vörös, sárga sávban lángjellel, a repedésein átizzik ---------- */

// lángnyelv körvonala; u, v a jel közepétől
const inFlame = (u, v) => {
  const h = (v + 3) / 6.4;
  if (h < 0 || h > 1) return false;
  const lean = Math.sin(h * 3.2) * 0.5;
  return Math.abs(u - lean) < 2 * Math.sqrt(h * 1.9) * (1 - h) ** 0.85 * 1.35;
};

export function buildDrum() {
  const R = 8.2,
    H = 25;
  const mark = (p) => {
    const v = p[1] - H / 2;
    if (Math.abs(v) > 4.6 || Math.hypot(p[0], p[2]) < R - 0.6) return undefined;
    if (Math.abs(v) > 4) return [34, 26, 22];
    const a = Math.atan2(p[2], p[0]);
    for (const at of [1.35, -1.9]) if (inFlame((a - at) * R, v)) return [34, 26, 22];
    return [222, 164, 40];
  };
  const body = new Layer(armour([158, 34, 22], { mark, rust: [96, 44, 26] }))
    .add(rod([0, 0.3, 0], [0, H - 0.3, 0], R, { round: 0.35 }))
    .add(
      [7.2, 17.8].flatMap((y) => [ring([0, y, 0], R - 0.05, 0.62), ring([0, y + 0.95, 0], R - 0.1, 0.4)]),
      0.45,
    )
    .add([ring([0, 0.6, 0], R, 0.62), ring([0, H - 0.6, 0], R, 0.62)], 0.12)
    .cut(rod([0, H - 0.9, 0], [0, H + 2, 0], R - 0.6, { round: 0.1 }), 0.1)
    .cut([ball([8, 21.4, 5.2], [2, 2.4, 2.2]), ball([-7.6, 4, 5.6], [2.4, 1.8, 2.4])], 1.6);
  const lid = new Layer(rusty([104, 58, 44], 0.7)).add(
    [
      rod([0, H - 1.6, 0], [0, H - 0.8, 0], R - 0.5, { round: 0.06 }),
      rod([-3.8, H - 1, -1], [-3.8, H + 0.2, -1], 0.9, { round: 0.14 }),
    ],
    0.08,
  );
  // csap és szivárgó, izzó olaj
  const tap = new Layer(brass).add(
    [
      rod([3, H - 1, 1.6], [3, H + 1, 1.6], 1.25, { round: 0.14 }),
      rod([1.4, H + 1.3, 1.6], [4.6, H + 1.3, 1.6], 0.42, { round: 0.12 }),
      ring([3, H + 1.3, 1.6], 1.5, 0.34),
    ],
    0.12,
  );
  const leak = new Layer((p, n) => ({
    color: mix(
      [150, 40, 8],
      [255, 176, 70],
      smooth(0.35, 0.7, clouds(p[0] * 1.4, p[1] * 0.7, p[2] * 1.4) + 0.2 * n[2]),
    ),
    material: GLOW,
  })).add(
    [
      tube(
        [
          [3, H - 0.6, 3],
          [3.7, H - 0.2, 6.2],
          [4.1, 21.5, 7.45],
          [3.9, 18.6, 7.6],
          [4.3, 15.4, 7.35],
        ],
        0.62,
        0.3,
      ),
      tube(
        [
          [3.2, H - 0.5, 4],
          [2.2, H - 0.3, 7.2],
          [2, 21.8, 8.05],
          [2.3, 20.2, 8],
        ],
        0.42,
        0.26,
      ),
      ball([3, H - 0.7, 3.4], [2, 0.3, 1.8]),
    ],
    0.3,
  );
  const studs = new Layer(steel).add(
    rivets(
      around(12, (a) => [Math.cos(a) * (R + 0.35), 2.4, Math.sin(a) * (R + 0.35), Math.abs(Math.cos(a)) > 0.7 ? 0 : 2]),
      0.42,
    ),
    0,
  );
  return finish(
    [body, lid, tap, leak, studs],
    [
      [-9.4, -0.4, -9.4],
      [9.4, H + 2, 9.4],
    ],
    0.27,
  );
}

/* ---------- láda: hevenyészett deszkák, kötéllel átkötve, a résein szalma lóg ki ---------- */

export function buildBox() {
  const W = 11,
    H = 19,
    D = 7.4;
  const boards = new Layer(timber([150, 112, 70]));
  for (const z of [D, -D])
    range(5, (i) =>
      boards.add(
        block([i % 2 ? 0.25 : -0.2, 2 + i * 3.75, z], [W, 1.72, 0.55], 0.2, { tilt: (i % 2 ? -1 : 1) * 0.012, k: 0 }),
        0,
      ),
    );
  boards.add(
    both((s) => range(5, (i) => block([s * (W - 0.4), 2 + i * 3.75, 0], [0.55, 1.7, D - 0.3], 0.2, { k: 0 }))).flat(),
    0,
  );
  range(4, (i) => boards.add(block([-8.1 + i * 5.4, H + 0.4, 0], [2.5, 0.55, D + 0.7], 0.2, { k: 0 }), 0));
  // keret és átló a két oldalán
  const frame = new Layer(timber([118, 82, 48]));
  for (const z of [D + 0.9, -D - 0.9])
    frame.add(
      [
        ...both((s) => block([s * (W - 1.2), H / 2, z], [1.25, H / 2, 0.5], 0.18, { k: 0 })),
        block([0, 1.2, z], [W, 1.2, 0.46], 0.18, { k: 0 }),
        block([0, H - 1, z], [W, 1.2, 0.46], 0.18, { k: 0 }),
        block([0, H / 2, z], [10.6, 1.15, 0.4], 0.18, { tilt: 0.72, k: 0 }),
      ],
      0,
    );
  const nails = new Layer(iron).add(
    rivets(
      both((s) => [1.2, H - 1].flatMap((y) => [-0.6, 0.6].map((x) => [s * (W - 1.2) + x, y, D + 1.45]))).flat(),
      0.3,
    ),
    0,
  );
  const tie = new Layer(rope).add(
    [
      ...both((s) =>
        tube(
          [
            [s * 4.3, 0.2, D + 1.5],
            [s * 4.1, 10, D + 1.75],
            [s * 4.2, H + 0.9, D + 1.2],
            [s * 4.3, H + 1.3, 0],
            [s * 4.2, H + 0.9, -D - 1.2],
            [s * 4.3, 0.2, -D - 1.5],
          ],
          0.42,
          0.42,
        ),
      ),
      tube(
        [
          [-4.2, H + 1.4, 2],
          [-1, H + 1.9, 2.4],
          [1.4, H + 1.5, 2.2],
          [4.2, H + 1.4, 2],
        ],
        0.4,
        0.4,
      ),
      ball([0.2, H + 2, 2.4], [1, 0.75, 0.8]),
    ],
    0.12,
  );
  const straw = new Layer((p, n, light) => ({
    color: shade(mix([150, 120, 58], [206, 176, 98], noise(p[0] * 2.4, p[1] * 3, p[2])), 0.3 + 0.8 * light),
    material: WOOL,
  })).add(
    range(14, (i) => {
      const x = -8.6 + ((i * 5.3) % 17.4),
        y = 3.85 + 3.75 * (i % 4);
      return limb([x, y, D - 0.6], [x + Math.sin(i * 2.1) * 1.6, y - 1.4 - (i % 3) * 0.5, D + 1.1], 0.17, 0.1);
    }),
    0,
  );
  return finish(
    [boards, frame, nails, tie, straw],
    [
      [-12.4, -0.4, -10],
      [12.4, H + 3.4, 10],
    ],
    0.32,
  );
}

/* ---------- függő teher: vastömb a láncon; az origója a felfüggesztése ---------- */

export function buildLoad() {
  const stripes = (p) => {
    if (p[1] > -19.4 || Math.abs(p[2]) < 7) return undefined;
    return (p[0] + p[1] + 60) % 5.2 < 2.6 ? [206, 152, 40] : [34, 28, 24];
  };
  const ingot = new Layer(armour([84, 82, 84], { mark: stripes, rust: [122, 64, 32] }))
    .add(block([0, -16, 0], [13, 8.6, 8], 0.9))
    .cut(
      both((s) => block([0, -13.4, s * 8.4], [9.4, 3, 0.9], 0.4)),
      0.2,
    )
    .cut(
      [
        ball([13, -24, 7], [2.4, 1.6, 2]),
        ball([-12.6, -8.4, 7.6], [1.8, 1.5, 1.6]),
        ball([5, -24.6, 8], [1.5, 0.9, 1.2]),
      ],
      0.7,
    );
  // két vasalt pánt fogja át, fölül összefutnak
  const straps = new Layer(rusty([70, 64, 60], 0.9))
    .add(
      both((s) => [
        block([s * 8.6, -16, 8.35], [1.5, 8.9, 0.5], 0.16, { k: 0 }),
        block([s * 8.6, -16, -8.35], [1.5, 8.9, 0.5], 0.16, { k: 0 }),
        block([s * 8.6, -7.2, 0], [1.5, 0.5, 8.6], 0.16, { k: 0 }),
        limb([s * 8.6, -7, 0], [s * 1.6, -2.4, 0], 0.95, 0.85, { k: 0.3 }),
      ]).flat(),
      0.1,
    )
    .add([ring([0, -1.6, 0], 1.9, 0.62, 2), ball([0, -3.4, 0], [2.4, 1, 1.5])], 0.35);
  const studs = new Layer(steel).add(
    rivets(both((s) => [-10, -13.6, -17.4, -21].map((y) => [s * 8.6, y, 8.9])).flat(), 0.62),
    0,
  );
  return finish(
    [ingot, straps, studs],
    [
      [-14.4, -25.6, -9.8],
      [14.4, 1.4, 9.8],
    ],
    0.29,
  );
}

/* ---------- törmelék ---------- */

export const buildSplinter = () =>
  finish(
    [
      new Layer(timber([156, 116, 72], [214, 184, 138]))
        .add(block([0, 0, 0], [3.6, 0.85, 0.34], 0.08, { tilt: 0.08 }))
        .cut([limb([4.2, 1.4, 0], [1.4, 0.3, 0], 0.7, 0.1), limb([-4.2, -1.1, 0], [-1.9, 0.1, 0], 0.66, 0.1)], 0.05),
    ],
    [
      [-4.4, -1.6, -0.8],
      [4.4, 1.6, 0.8],
    ],
    0.16,
  );

export const buildScrap = () =>
  finish(
    [
      new Layer(armour([150, 34, 22], { rust: [70, 38, 26] })).add(
        [
          block([-1.4, 0.1, 0], [1.9, 1.7, 0.24], 0.08, { tilt: 0.3 }),
          block([1.3, 0.7, 0.35], [1.5, 1.3, 0.24], 0.08, { tilt: -0.5 }),
        ],
        0.25,
      ),
    ],
    [
      [-4, -2.6, -1],
      [4, 2.8, 1.2],
    ],
    0.16,
  );

/* ---------- elemózsia: vászonba kötött cipó, mellette kulacs ---------- */

export function buildRation() {
  const crust = new Layer((p, n, light) => {
    const flour = smooth(0.5, 0.7, clouds(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9)) * Math.max(0, n[1]);
    return {
      color: shade(
        mix(mix([124, 70, 30], [206, 142, 72], Math.max(0, n[1])), [236, 214, 176], flour * 0.7),
        0.4 + 0.7 * light,
      ),
      material: WOOL,
    };
  })
    .add(ball([-1.2, 2.7, 0.4], [4.6, 2.7, 3.2]))
    .cut(
      range(3, (i) => limb([-3.4 + i * 2, 5.7, -1.4], [-2.4 + i * 2, 5.6, 2.4], 0.42, 0.42)),
      0.3,
    );
  const cloth = new Layer(fabric([172, 52, 38], { worn: [222, 160, 140] }))
    .add(ball([-1.2, 1, 0.4], [5.2, 1.9, 3.8]))
    .add([limb([3, 1.2, 2.6], [5.4, 0.5, 4.2], 0.9, 0.35), limb([-5.4, 1.2, 1.8], [-7.2, 0.5, 3], 0.9, 0.35)], 0.7)
    .bend((d, p) => d + 0.16 * Math.sin(p[0] * 2.2 + p[2] * 1.7));
  const flask = new Layer(metal([92, 112, 96], [196, 206, 190], 0.6))
    .add(rod([5, 0, -1.4], [5, 6.4, -1.4], 2.1, { round: 0.6 }))
    .add([rod([5, 6.2, -1.4], [5, 7.4, -1.4], 0.9, { round: 0.1 }), ring([5, 3.4, -1.4], 2.12, 0.22)], 0.25);
  const cap = new Layer(brass).add([rod([5, 7.3, -1.4], [5, 8.4, -1.4], 1.15, { round: 0.2 })], 0);
  return finish(
    [crust, cloth, flask, cap],
    [
      [-7.8, -0.4, -4.4],
      [7.6, 9, 5],
    ],
    0.17,
  );
}
