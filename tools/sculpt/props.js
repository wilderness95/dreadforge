// Díszek és berendezés: hordó, láda, ketrec, csontok, kemence, csövek, hangszóró, kamera, lámpák, kar, zászló.
import { basis, mulMat } from '../../src/core/matrix.js';
import { mix, shade, smooth } from './human.js';
import { bombLayers } from './items.js';
import { armour, fabric, metal, rusty } from './paint.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, block, chain, clouds, limb, noise, ring, rod, tube } from './shapes.js';

const STONE = 7,
  PAINT = 14,
  BONE = 15,
  WOOD = 6,
  CLOTH = 16,
  GLOW = 4;
const both = (make) => [1, -1].map(make);
const range = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const around = (n, make, from = 0) => range(n, (i) => make(from + (i / n) * Math.PI * 2, i));
const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });

const iron = rusty([74, 70, 68], 0.7);
const steel = metal([84, 86, 92], [176, 172, 164], 0.5);
const brass = metal([150, 106, 50], [232, 196, 120], 0.55);
const enamel =
  (base, worn = [196, 170, 150]) =>
  (p, n, light, layer, edge) => ({
    color: shade(
      mix(
        mix(base, [60, 34, 24], 0.6 * smooth(0.62, 0.72, clouds(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8))),
        worn,
        0.55 * smooth(0.14, 0.4, edge),
      ),
      0.36 + 0.7 * light,
    ),
    material: PAINT,
  });
// a szálirányt a játék adja hozzá (content/models/grain.js)
const plank = (base) => (p, n, light, layer, edge) => ({
  color: shade(
    mix(base, [176, 146, 108], 0.5 * smooth(0.12, 0.4, edge)),
    (0.36 + 0.7 * light) * (0.8 + 0.4 * noise(p[0] * 0.3, p[1] * 0.8, p[2] * 0.8)),
  ),
  material: WOOD,
});
const embers = (p, n) => {
  const v = clouds(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9) + 0.25 * n[1] + 0.06;
  return {
    color:
      v > 0.62
        ? mix([255, 130, 40], [255, 214, 120], smooth(0.62, 0.85, v))
        : mix([40, 8, 4], [226, 70, 16], smooth(0.3, 0.62, v)),
    material: GLOW,
  };
};
const rivets = (points, r = 0.4, flat = 0.6) =>
  points.map(([x, y, z, axis = 2]) =>
    ball(
      [x, y, z],
      [0, 1, 2].map((a) => (a === axis ? r * flat : r)),
    ),
  );

// egy elforgatott tér: fordulat (y), bólintás (z), dőlés (x)
export const turned = (at, yaw = 0, nod = 0, lean = 0) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    a = Math.cos(nod),
    b = Math.sin(nod),
    e = Math.cos(lean),
    f = Math.sin(lean);
  return mulMat(
    basis(at, [c, 0, s], [0, 1, 0], [-s, 0, c]),
    mulMat(basis([0, 0, 0], [a, b, 0], [-b, a, 0], [0, 0, 1]), basis([0, 0, 0], [1, 0, 0], [0, e, f], [0, -f, e])),
  );
};

/* ---------- csontok ---------- */
const bone = (p, n, light, layer, edge) => {
  const stain = clouds(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9);
  let c = mix([186, 170, 134], [116, 88, 58], smooth(0.45, 0.72, stain));
  c = mix(c, [214, 204, 176], 0.5 * smooth(0.1, 0.3, edge));
  return { color: shade(mix([44, 30, 22], c, smooth(0.15, 0.75, light)), 0.4 + 0.62 * light), material: BONE };
};
// koponya: az arca +x felé néz; s: méret, open: mennyire tátott az álla
function addSkull(layer, frame, s = 1, { jaw = true, open = 0.2 } = {}) {
  const o = { frame },
    k = (v) => v.map((q) => q * s);
  layer
    .add(ball(k([-0.35, 0.95, 0]), k([1.8, 1.5, 1.42]), o), 0)
    .add(
      [ball(k([0.95, 0.15, 0]), k([0.85, 1.1, 0.95]), o), ball(k([1.25, 0.78, 0]), k([0.55, 0.32, 1.02]), o)],
      0.45 * s,
    )
    .add(
      both((d) => ball(k([0.85, -0.12, d * 0.95]), k([0.62, 0.3, 0.3]), o)),
      0.25 * s,
    )
    .add(
      range(6, (i) => ball(k([1.55 - Math.abs(i - 2.5) * 0.14, -0.88, (i - 2.5) * 0.24]), k([0.17, 0.27, 0.14]), o)),
      0.05,
    )
    .cut(
      [
        ...both((d) => ball(k([1.6, 0.35, d * 0.55]), k([0.6, 0.42, 0.4]), o)),
        ball(k([1.85, -0.25, 0.12]), k([0.35, 0.34, 0.14]), o),
        ball(k([1.85, -0.25, -0.12]), k([0.35, 0.34, 0.14]), o),
      ],
      0.12 * s,
    )
    .cut(
      both((d) => ball(k([-0.1, 0.3, d * 1.75]), k([0.8, 0.6, 0.5]), o)),
      0.4 * s,
    );
  if (!jaw) return;
  layer
    .add(
      both((d) =>
        chain(
          [
            k([-0.1, -0.3, d * 1.05]),
            k([0.15, -1.3 - open, d * 0.95]),
            k([1.2, -1.62 - open * 1.4, d * 0.55]),
            k([1.55, -1.66 - open * 1.5, 0]),
          ],
          [0.24, 0.3, 0.3, 0.32].map((v) => v * s),
          o,
        ),
      ),
      0.12 * s,
    )
    .add(
      range(6, (i) =>
        ball(k([1.45 - Math.abs(i - 2.5) * 0.14, -1.3 - open * 1.45, (i - 2.5) * 0.22]), k([0.15, 0.24, 0.12]), o),
      ),
      0.05,
    );
}
const longBone = (a, b, r = 0.42) => {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    side = [-d[1] / l, d[0] / l, 0].map((v) => v * r * 0.75);
  return [
    limb(a, b, r * 0.8, r * 0.8),
    ...[a, b].flatMap((e) =>
      both((s) =>
        ball(
          e.map((v, i) => v + side[i] * s),
          r * 1.15,
        ),
      ),
    ),
  ].map((q) => ({ ...q, k: 0.3 }));
};
const rib = (y, z, x0, r, from, to) =>
  chain(
    range(9, (i) => {
      const a = from + ((to - from) * i) / 8;
      return [x0 + Math.cos(a) * r, y - i * 0.09, z + Math.sin(a) * r * 1.05];
    }),
    range(9, () => 0.24),
  );

export function buildBones() {
  const pile = new Layer(bone);
  pile.add([...longBone([-9.4, 0.4, 1], [-3.6, 0.5, 4.2]), ...longBone([-1.5, 0.4, 4.6], [5.4, 0.5, 2.6])], 0.1);
  pile.add([...longBone([-8.6, 0.6, -2.6], [-1.2, 1, -1.8]), ...longBone([1.4, 0.5, -3.2], [6, 1.6, 0.4], 0.36)], 0.1);
  addSkull(pile, turned([-5.6, 1.9, 1.2], 0.95, -0.12, 0.1), 1.12, { jaw: false });
  addSkull(pile, turned([2.6, 2, 1.8], 0.75, -0.05, -0.12), 1.15, { open: 0.05 });
  addSkull(pile, turned([-1.5, 3.7, -1], 0.5, 0.1, 0.16), 1.1, { jaw: false });
  pile.add(
    range(3, (i) => rib(2.2 - i * 0.3, -2.4, 5 - i * 1.5, 2 - i * 0.2, 2.6, 5.4)),
    0.1,
  );
  pile.add(
    [
      ball([-8.2, 0.3, 3.2], [0.5, 0.35, 0.4]),
      ball([0.6, 0.3, 5], [0.4, 0.3, 0.5]),
      ball([6.2, 0.3, 3.4], [0.45, 0.3, 0.35]),
    ],
    0,
  );
  return finish(
    [pile],
    [
      [-10.6, -0.4, -5],
      [7.2, 8, 6],
    ],
    0.17,
  );
}

/* ---------- ketrec, benne csontváz; a felfüggesztése y = 0 ---------- */
export function buildCage() {
  const top = -11.4,
    bottom = -33.6,
    R = 7.4;
  const bars = new Layer(iron)
    .add(
      around(12, (a) =>
        limb([R * Math.cos(a), top, R * Math.sin(a)], [R * Math.cos(a), bottom, R * Math.sin(a)], 0.36, 0.36),
      ),
    )
    .add(
      around(12, (a) =>
        tube(
          [
            [R * Math.cos(a), top, R * Math.sin(a)],
            [R * 0.72 * Math.cos(a), top + 3.4, R * 0.72 * Math.sin(a)],
            [0.7 * Math.cos(a), top + 5.6, 0.7 * Math.sin(a)],
          ],
          0.36,
          0.3,
          {},
          3,
        ),
      ),
      0.05,
    )
    .add(
      [
        ring([0, top, 0], R, 0.5),
        ring([0, -20.4, 0], R, 0.46),
        ring([0, -27, 0], R, 0.4),
        ring([0, bottom, 0], R, 0.55),
      ],
      0.05,
    )
    .add(rod([0, bottom - 0.7, 0], [0, bottom, 0], R + 0.3, { round: 0.15 }), 0.05)
    .add([ball([0, top + 5.8, 0], [1.1, 0.8, 1.1]), ring([0, top + 7.2, 0], 0.85, 0.3, 2)], 0.15);
  const hang = new Layer(iron).add(
    range(3, (i) => {
      const y = -0.4 - i * 1.7;
      return i % 2
        ? tube(
            [
              [0, y, 0.55],
              [0, y - 1.05, 0.7],
              [0, y - 2.1, 0.55],
              [0, y - 2.1, -0.55],
              [0, y - 1.05, -0.7],
              [0, y, -0.55],
              [0, y, 0.55],
            ],
            0.26,
            0.26,
            {},
            3,
          )
        : tube(
            [
              [0.55, y, 0],
              [0.7, y - 1.05, 0],
              [0.55, y - 2.1, 0],
              [-0.55, y - 2.1, 0],
              [-0.7, y - 1.05, 0],
              [-0.55, y, 0],
              [0.55, y, 0],
            ],
            0.26,
            0.26,
            {},
            3,
          );
    }),
    0,
  );
  const body = new Layer(bone);
  // a rúdnak dőlve ül: gerinc, bordák, medence, felhúzott láb, kilógó kar
  const spineAt = [
    [-1.6, -31.6, 0],
    [-2.4, -29, 0],
    [-2.2, -26, 0.2],
    [-1.4, -23.4, 0.5],
    [-0.6, -21.8, 0.8],
  ];
  body.add(
    [
      tube(spineAt, 0.42, 0.36),
      ...range(9, (i) => ball([-2.3 + 0.04 * i * i * 0.3, -31 + i * 1.02, 0.1 + i * 0.07], [0.62, 0.3, 0.6])),
    ],
    0.15,
  );
  body.add(
    range(6, (i) =>
      rib(-23.2 - i * 0.85, 0.5 - i * 0.05, -0.9 - i * 0.12, 2 + 0.16 * i - (i > 3 ? 0.3 * (i - 3) : 0), -2.4, 2.4),
    ),
    0.08,
  );
  body.add([ball([-1.4, -31.8, 0], [1.5, 0.9, 2.2]), ...both((s) => ball([-1.5, -31, s * 1.8], [1, 1.2, 0.5]))], 0.5);
  body.add(
    [
      ...longBone([-0.6, -31.8, 1.7], [4.2, -28, 2.4], 0.44),
      ...longBone([4.3, -28.2, 2.4], [3.4, -33, 2.2], 0.36),
      ...longBone([-0.6, -32, -1.7], [4.8, -32.6, -2.8], 0.44),
    ],
    0.1,
  );
  body.add(
    [
      limb([-1.4, -23.4, 0.6], [0, -23.4, 3], 0.26, 0.26),
      ...longBone([0, -23.4, 3], [2.6, -26.6, 5.6], 0.34),
      ...longBone([2.6, -26.8, 5.6], [5.4, -29.6, 8], 0.28),
    ],
    0.1,
  );
  body.add(
    [
      ...range(4, (i) =>
        limb([5.5, -29.7, 8.1], [5.9 + i * 0.35, -31.4 + Math.abs(i - 1) * 0.2, 8.3 - i * 0.3], 0.17, 0.12),
      ),
      limb([-1.4, -23.4, 0.4], [-1.6, -23.6, -2.4], 0.26, 0.26),
      ...longBone([-1.6, -23.6, -2.4], [0.4, -28.4, -3.6], 0.34),
    ],
    0.08,
  );
  addSkull(body, turned([0.5, -20.6, 1.1], 0.7, -0.45, 0.25), 1.18, { open: 0.45 });
  const rag = new Layer(fabric([88, 70, 50]))
    .add(
      [
        ball([-1.2, -31.4, 0], [1.9, 1.2, 2.5]),
        tube(
          [
            [-0.4, -31, 2],
            [1, -31.8, 3],
            [1.4, -33.2, 3.2],
          ],
          0.7,
          0.4,
        ),
      ],
      0.5,
    )
    .bend((d, p) => (d > 1 ? d : d + (noise(p[0] * 1.6, p[1] * 0.7, p[2] * 1.6) - 0.35) * 0.9));
  return finish(
    [bars, hang, body, rag],
    [
      [-8.6, -35, -8.6],
      [8.6, 0.4, 8.8],
    ],
    0.22,
  );
}

/* ---------- hordó: hengerelt acél, robbanóanyag jelével ---------- */
export function buildBarrel() {
  const mark = (p) => {
    if (Math.abs(p[1] - 8) > 2.45) return undefined;
    const a = Math.atan2(p[2], p[0]);
    for (const at of [1.2, -2]) {
      const u = (a - at) * 5.4,
        v = p[1] - 8,
        r = Math.abs(u) + Math.abs(v);
      if (r > 3.1) continue;
      if (r > 2.55) return [36, 32, 28];
      return (Math.abs(u) < 0.4 && v > -0.5 && v < 1.6) || Math.hypot(u, v + 1.2) < 0.45
        ? [36, 32, 28]
        : [214, 160, 44];
    }
    return undefined;
  };
  const drum = new Layer(armour([112, 106, 52], { mark, rust: [122, 66, 34] }))
    .add(rod([0, 0.2, 0], [0, 15.8, 0], 5, { round: 0.25 }))
    .add(
      [5.4, 10.6].flatMap((y) => [ring([0, y, 0], 4.95, 0.42), ring([0, y + 0.7, 0], 4.92, 0.28)]),
      0.35,
    )
    .add([ring([0, 0.4, 0], 5, 0.42), ring([0, 15.6, 0], 5, 0.42)], 0.1)
    .cut(rod([0, 15.2, 0], [0, 17, 0], 4.6, { round: 0.1 }), 0.08)
    // horpadások
    .cut(
      [
        ball([4.9, 8.6, 3.2], [1.4, 2, 1.6]),
        ball([-5.2, 3, 2.6], [1.2, 1.4, 1.8]),
        ball([1, 12.9, 5.9], [1.8, 1.2, 1.2]),
      ],
      1.2,
    );
  const lid = new Layer(rusty([96, 92, 60], 0.9)).add(
    [
      rod([0, 14.6, 0], [0, 15.25, 0], 4.62, { round: 0.05 }),
      rod([2.4, 15, 1.2], [2.4, 15.9, 1.2], 0.9, { round: 0.12 }),
      rod([-2.8, 15, -0.6], [-2.8, 15.7, -0.6], 0.55, { round: 0.1 }),
    ],
    0.08,
  );
  return finish(
    [drum, lid],
    [
      [-5.9, -0.4, -5.9],
      [5.9, 16.8, 5.9],
    ],
    0.2,
  );
}

/* ---------- bombaláda ---------- */
export function buildCrate() {
  const wood = new Layer(plank([128, 98, 66]));
  for (const z of [5.2, -3.8])
    range(4, (i) =>
      wood.add(
        block([0.1 * (i % 2), 1.6 + i * 3.05, z], [9.6, 1.42, 0.5], 0.16, { tilt: (i % 2 ? -1 : 1) * 0.006, k: 0 }),
      ),
    );
  wood.add(
    both((s) => range(4, (i) => block([s * 9.2, 1.6 + i * 3.05, 0.7], [0.5, 1.4, 4.3], 0.16, { k: 0 }))),
    0,
  );
  wood.add(
    both((s) => [
      block([s * 8, 6.2, 6], [1, 6.2, 0.45], 0.14, { k: 0 }),
      block([s * 8, 6.2, -4.5], [1, 6.2, 0.45], 0.14, { k: 0 }),
    ]),
    0,
  );
  wood.add(block([0, 0.4, 0.7], [9.3, 0.4, 4.6], 0.1, { k: 0 }), 0);
  // égetett bélyeg az oldalán: korona
  const stamp = new Layer((p, n, light) => ({ color: shade([52, 30, 20], 0.5 + 0.5 * light), material: WOOD }))
    .add(
      [
        block([0, 4.4, 5.62], [2.6, 0.45, 0.14], 0.05),
        ...[-2.1, 0, 2.1].map((x) => ({
          ...limb([x * 0.9, 4.8, 5.62], [x * 1.15, 7.6 + (x ? 0 : 0.7), 5.62], 0.75, 0.12),
          k: 0.05,
        })),
      ],
      0.05,
    )
    .bend((d, p) => Math.max(d, Math.abs(p[2] - 5.6) - 0.16));
  const straps = new Layer(iron)
    .add(
      both((s) =>
        [1.4, 11].flatMap((y) => [
          block([s * 8.8, y, 6.45], [1.4, 0.7, 0.2], 0.08),
          block([s * 9.75, y, 5], [0.2, 0.7, 1.6], 0.08),
        ]),
      ),
      0,
    )
    .add(
      rivets(
        both((s) =>
          [1.4, 11].flatMap((y) => [
            [s * 8, y, 6.7],
            [s * 9.4, y, 6.7],
          ]),
        ).flat(),
        0.34,
      ),
      0,
    )
    .add(
      both((s) =>
        tube(
          [
            [s * 9.8, 7, -0.8],
            [s * 10.6, 6, -0.4],
            [s * 10.6, 6, 1.8],
            [s * 9.8, 7, 2.2],
          ],
          0.34,
          0.34,
        ),
      ),
      0.05,
    );
  const straw = new Layer((p, n, light) => ({
    color: shade(mix([176, 142, 74], [112, 84, 42], noise(p[0] * 2.4, p[1] * 6, p[2] * 2)), 0.35 + 0.75 * light),
    material: CLOTH,
  }))
    .add(block([0, 8.6, 0.7], [8.8, 2.6, 4.1], 1))
    .bend((d, p) => (d > 1.5 ? d : d + (noise(p[0] * 1.1 + p[2], p[1] * 2.6, p[2] * 1.4) - 0.5) * 1.3))
    .add(
      range(12, (i) => {
        const x = -8 + i * 1.45,
          u = noise(i * 3.3, 1, 2);
        return limb([x, 11, 4.4], [x + (u - 0.5) * 4, 11.4 + u * 1.6, 5.9 + u * 0.6], 0.16, 0.08);
      }),
      0.05,
    );
  const bombs = [
    [-6, 12.6, 1.6],
    [-1.3, 12.9, 2],
    [3.4, 12.6, 1.5],
    [-3.6, 13, -1.6],
    [6.6, 12.4, -0.4],
    [1.3, 13.2, -1.5],
  ].map((at, i) => bombLayers(at, (i % 3) * 0.3 - 0.3));
  return finish(
    [wood, stamp, straps, straw, ...bombs.flat()],
    [
      [-11, -0.4, -5.4],
      [11, 17.4, 7.2],
    ],
    0.21,
  );
}

/* ---------- fáklya: háromlábú kovácsoltvas állvány, kosarában parázs ---------- */
export function buildTorch() {
  const stand = new Layer(iron)
    .add(
      around(
        3,
        (a) =>
          tube(
            [
              [0, 5.4, 0],
              [2 * Math.cos(a), 3.8, 2 * Math.sin(a)],
              [3.4 * Math.cos(a), 1.2, 3.4 * Math.sin(a)],
              [4.9 * Math.cos(a), 0.4, 4.9 * Math.sin(a)],
            ],
            0.5,
            0.44,
          ),
        0.5,
      ),
      0.3,
    )
    .add(rod([0, 4.4, 0], [0, 21.4, 0], 0.62), 0.3)
    // csavart rész
    .add(
      both((s) =>
        tube(
          range(9, (i) => [
            0.62 * Math.cos(i * 0.9 + (s > 0 ? 0 : Math.PI)),
            8 + i * 0.85,
            0.62 * Math.sin(i * 0.9 + (s > 0 ? 0 : Math.PI)),
          ]),
          0.34,
          0.34,
          {},
          2,
        ),
      ),
      0.1,
    )
    .add(
      [
        ring([0, 5.4, 0], 0.75, 0.34),
        ring([0, 7.6, 0], 0.7, 0.3),
        ring([0, 15.2, 0], 0.7, 0.3),
        ball([0, 18.4, 0], [1.15, 0.9, 1.15]),
      ],
      0.1,
    );
  const basket = new Layer(iron)
    .add(
      [rod([0, 21, 0], [0, 21.7, 0], 2.4, { round: 0.2 }), ring([0, 23.6, 0], 3.45, 0.34), ring([0, 26.2, 0], 4, 0.42)],
      0.1,
    )
    .add(
      around(9, (a) =>
        tube(
          [
            [2 * Math.cos(a), 21.4, 2 * Math.sin(a)],
            [3.35 * Math.cos(a), 23, 3.35 * Math.sin(a)],
            [3.95 * Math.cos(a), 26, 3.95 * Math.sin(a)],
            [4.5 * Math.cos(a), 28.3, 4.5 * Math.sin(a)],
          ],
          0.4,
          0.14,
        ),
      ),
      0.06,
    );
  const coals = new Layer(embers).add(
    [
      ball([0, 23.6, 0], [3, 2, 3]),
      ...around(7, (a, i) => ball([1.9 * Math.cos(a), 24.8 + (i % 3) * 0.5, 1.9 * Math.sin(a)], [1.2, 1, 1.1])),
      ball([0, 25.8, 0], [1.5, 1.1, 1.4]),
    ],
    0.12,
  );
  return finish(
    [stand, basket, coals],
    [
      [-5.6, -0.3, -5.6],
      [5.6, 29, 5.6],
    ],
    0.2,
  );
}

/* ---------- mentőlámpás ---------- */
export function buildLantern() {
  const pole = new Layer(plank([118, 92, 64]))
    .add(
      tube(
        [
          [-0.2, -1, 0],
          [0.1, 10, 0.1],
          [-0.2, 20, 0],
          [0, 32.8, 0],
        ],
        1,
        0.78,
        {},
        5,
      ),
    )
    .bend((d, p) => (d > 1 ? d : d + (noise(p[0] * 1.2, p[1] * 0.35, p[2] * 1.2) - 0.5) * 0.35));
  const arm = new Layer(iron)
    .add(
      tube(
        [
          [-0.8, 29.6, 0],
          [1.4, 33.2, 0],
          [4.2, 34, 0],
          [5.2, 33.2, 0],
          [5, 32.3, 0],
        ],
        0.4,
        0.3,
      ),
      0.2,
    )
    .add(
      [
        tube(
          [
            [0.6, 26.6, 0],
            [2.2, 29.4, 0],
            [3, 33.6, 0],
          ],
          0.3,
          0.3,
        ),
        ring([0, 29.6, 0], 0.92, 0.3),
        ring([0, 26.6, 0], 0.94, 0.3),
        ring([0, 0.6, 0], 1.05, 0.34),
      ],
      0.1,
    )
    // a lámpás váza
    .add(
      [
        rod([5, 22, 0], [5, 22.9, 0], 1.75, { round: 0.2 }),
        rod([5, 21.5, 0], [5, 22.1, 0], 1.2, { round: 0.2 }),
        ring([5, 26.2, 0], 1.72, 0.16),
        rod([5, 29.3, 0], [5, 29.8, 0], 1.85, { round: 0.15 }),
        ball([5, 29.8, 0], [1.5, 1.1, 1.5]),
        rod([5, 30.4, 0], [5, 31.3, 0], 0.55, { round: 0.1 }),
        ring([5, 32, 0], 0.62, 0.18, 2),
      ],
      0.05,
    )
    .add(
      around(
        4,
        (a) =>
          tube(
            [
              [5 + 1.55 * Math.cos(a), 22.8, 1.55 * Math.sin(a)],
              [5 + 1.85 * Math.cos(a), 26.2, 1.85 * Math.sin(a)],
              [5 + 1.6 * Math.cos(a), 29.4, 1.6 * Math.sin(a)],
            ],
            0.17,
            0.17,
          ),
        0.785,
      ),
      0.05,
    );
  return finish(
    [pole, arm],
    [
      [-1.8, -1.6, -2.4],
      [7.6, 34.8, 2.4],
    ],
    0.17,
  );
}
export function buildLanternGlass() {
  const glass = new Layer((p, n) => {
    const x = p[0] - 5,
      y = p[1] - 25.4,
      flame = smooth(1, 0.2, Math.hypot(x / 0.62, (y - (y > 0 ? 0.3 * y : 0)) / 1.7));
    let c = mix([112, 44, 12], [236, 138, 54], Math.max(0, n[2]) ** 1.4);
    c = mix(c, [255, 236, 186], flame);
    return { color: c, material: GLOW };
  })
    .add(ball([5, 26, 0], [1.42, 3.5, 1.42]))
    .bend((d, p) => Math.max(d, 22.9 - p[1], p[1] - 29.3));
  return finish(
    [glass],
    [
      [3.2, 22.4, -1.9],
      [6.8, 29.8, 1.9],
    ],
    0.13,
  );
}

/* ---------- a rács karja ---------- */
export function buildLeverBase() {
  const plate = new Layer(
    armour([92, 82, 66], {
      mark: (p, n) =>
        n[2] > 0.5 && Math.abs(p[1]) > 4.6 && Math.abs(p[0]) < 4.6
          ? Math.floor((p[0] + p[1] + 40) / 1.5) % 2
            ? [186, 136, 40]
            : [34, 32, 30]
          : undefined,
    }),
  )
    .add(block([0, 0, 0], [6, 6.4, 0.8], 0.4))
    .add(block([0, 0, 0.8], [2.3, 5.4, 0.7], 0.3), 0.15)
    .cut(block([0, 0, 1.6], [0.95, 4.5, 2.4], 0.2), 0.08);
  const gear = new Layer(steel).add(
    [
      ...both((s) => rod([s * 1.1, 0, 0.6], [s * 2.6, 0, 0.6], 1.3, { round: 0.15 })),
      ...both((s) => ball([s * 2.6, 0, 0.6], [0.5, 0.75, 0.75])),
    ],
    0.05,
  );
  const bolts = new Layer(iron).add(rivets(both((s) => both((t) => [s * 4.8, t * 5.1, 0.95])).flat(), 0.62, 0.8));
  return finish(
    [plate, gear, bolts],
    [
      [-6.6, -7, -1.4],
      [6.6, 7, 2.4],
    ],
    0.15,
  );
}
export function buildLeverArm() {
  const shaft = new Layer(steel)
    .add([limb([0, 0, 0], [0, 8.6, 2.1], 0.72, 0.5), rod([-0.7, 0, 0], [0.7, 0, 0], 0.95, { round: 0.1 })], 0.15)
    .add(
      [0.62, 0.7].map((t) => ball([0, 8.6 * t, 2.1 * t], [0.72, 0.3, 0.72])),
      0.05,
    );
  const knob = new Layer(enamel([184, 32, 22])).add(ball([0, 9.8, 2.35], [1.5, 1.6, 1.5]));
  return finish(
    [shaft, knob],
    [
      [-2, -1.4, -1.4],
      [2, 11.9, 4.3],
    ],
    0.12,
  );
}

/* ---------- hangszóró: két tölcsér egy rúdon; a mennyezet y = 0 ---------- */
export function buildSpeaker() {
  const bracket = new Layer(iron)
    .add(
      [
        rod([0, -10, 0], [0, 0.2, 0], 0.62),
        rod([0, -0.7, 0], [0, 0.4, 0], 2.2, { round: 0.2 }),
        block([0, -11.4, 0.4], [2, 1.6, 1.8], 0.35),
        ring([0, -5, 0], 0.7, 0.28),
      ],
      0.15,
    )
    .add(
      rivets(
        [
          [-1.3, -11.4, 2.2],
          [1.3, -11.4, 2.2],
        ],
        0.4,
      ),
      0.05,
    );
  const horn = (s) => {
    // tengelye oldalra, kissé lefelé és a néző felé
    const from = [s * 1.6, -11.4, 0.6],
      to = [s * 9, -13.6, 4],
      d = to.map((v, i) => v - from[i]),
      l = Math.hypot(...d),
      u = d.map((v) => v / l);
    const radius = (t) => 0.95 + 4.1 * Math.max(0, t) ** 2.1;
    return {
      box: [
        [Math.min(s * 1, s * 12), -19.6, -4.4],
        [Math.max(s * 1, s * 12), -8, 8],
      ],
      k: 0.1,
      distance(p) {
        const q = p.map((v, i) => v - from[i]),
          h = q[0] * u[0] + q[1] * u[1] + q[2] * u[2],
          r = Math.hypot(...q.map((v, i) => v - u[i] * h)),
          t = h / l,
          wall = Math.abs(r - radius(Math.min(1.02, t))) * 0.72 - 0.2;
        return Math.max(wall, -h, h - l);
      },
      axis: { u },
    };
  };
  const horns = both(horn);
  const paint = armour([104, 96, 78], { rust: [116, 62, 34] });
  const shell = new Layer((p, n, light, layer, edge) => {
    const c = paint(p, n, light, layer, edge),
      { u } = horns[p[0] > 0 ? 0 : 1].axis,
      inside = n[0] * u[0] + n[1] * u[1] + n[2] * u[2] > 0.25;
    return inside ? { ...c, color: shade(mix(c.color, [92, 38, 26], 0.5), 0.8) } : c;
  }).add(horns, 0.1);
  const driver = new Layer(steel).add(
    both((s) => [
      rod([s * 1.2, -11.3, 0.5], [s * 3.4, -11.9, 1.5], 1.5, { round: 0.3 }),
      limb([s * 3, -11.8, 1.3], [s * 6.4, -12.8, 2.9], 0.7, 0.2),
    ]),
    0.1,
  );
  const cable = new Layer((p, n, light) => ({ color: shade([30, 28, 28], 0.5 + 0.6 * light), material: 15 })).add(
    tube(
      [
        [0.7, 0, -0.5],
        [1.5, -3, -0.3],
        [0.9, -7, 0.6],
        [1.5, -10, 0.4],
      ],
      0.24,
      0.24,
    ),
  );
  return finish(
    [bracket, shell, driver, cable],
    [
      [-12.4, -19.6, -4.4],
      [12.4, 1, 8.2],
    ],
    0.2,
  );
}

/* ---------- megfigyelő kamera ---------- */
export function buildCamera() {
  const housing = new Layer(armour([98, 100, 98]))
    .add(block([-0.4, 0, 0], [4.4, 1.6, 1.7], 0.35))
    .add(block([0.2, 1.75, 0], [5.4, 0.2, 2.2], 0.1), 0.05) // napellenző
    .add(
      both((s) => block([0.4, 1.4, s * 2.15], [5, 0.5, 0.14], 0.06)),
      0.05,
    )
    .cut(
      range(5, (i) => block([-3.6 + i * 0.6, 0, 1.75], [0.14, 0.9, 0.2], 0.05)),
      0.04,
    );
  const lensRing = new Layer(steel).add(
    [
      rod([3.7, 0, 0], [5, 0, 0], 1.45, { round: 0.12 }),
      rod([4.8, 0, 0], [5.8, 0, 0], 1.25, { hollow: 0.3, round: 0.08 }),
    ],
    0.05,
  );
  const eye = new Layer((p) => ({
    color: mix([255, 210, 180], [214, 22, 10], smooth(0.05, 0.75, Math.hypot(p[1], p[2]))),
    material: GLOW,
  })).add(ball([5.2, 0, 0], [0.6, 0.95, 0.95]));
  const mount = new Layer(iron)
    .add(
      [
        limb([-1.2, 1.8, 0], [-2.6, 6.6, 0], 0.6, 0.6),
        ball([-1.2, 2.2, 0], 1),
        ball([-2.6, 6.6, 0], 0.95),
        rod([-2.6, 6.6, 0], [-2.6, 7.6, 0], 1.8, { round: 0.15 }),
      ],
      0.15,
    )
    .add(
      tube(
        [
          [-4.6, 0.4, 0],
          [-6, 1.4, 0.2],
          [-5.2, 4.4, 0.4],
          [-3, 6.6, 0.4],
        ],
        0.28,
        0.28,
      ),
      0.05,
    );
  const lamp = new Layer(() => ({ color: [255, 60, 30], material: GLOW })).add(
    ball([-3.4, 1, 1.75], [0.34, 0.34, 0.25]),
  );
  return finish(
    [housing, lensRing, eye, mount, lamp],
    [
      [-6.8, -2.2, -2.8],
      [6.4, 8, 2.8],
    ],
    0.14,
  );
}

/* ---------- kemence ---------- */
export function buildFurnace() {
  const stones = new Layer((p, n, light, layer, edge) => {
    const id = noise(Math.round(p[0] / 4) * 3.7, Math.round(p[1] / 4) * 5.1, 1),
      soot = smooth(8.4, 6.2, Math.hypot(p[0], Math.max(0, p[1] - 11.5))) + smooth(7, 0, p[1]) * 0.3;
    let c = shade([126, 104, 86], 0.7 + 0.6 * id);
    c = mix(c, [168, 148, 124], 0.4 * smooth(0.1, 0.35, edge));
    c = mix(c, [30, 22, 20], Math.min(0.85, soot));
    return { color: shade(c, 0.32 + 0.75 * light), material: STONE };
  });
  const rough = (shape, seed) => ({
    ...shape,
    k: 0,
    distance: (p) => shape.distance(p) + (clouds(p[0] * 0.7 + seed, p[1] * 0.7, p[2] * 0.7) - 0.5) * 0.9,
  });
  // falpillér két oldalt, fölötte boltív ékkövekből
  both((s) =>
    range(3, (i) =>
      stones.add(
        rough(
          block([s * (10.6 + (i % 2) * 0.4), 2 + i * 3.9, -0.4 + (i % 2) * 0.5], [3 + (i % 2) * 0.3, 1.8, 5.2], 0.5),
          i * 3 + s,
        ),
      ),
    ),
  );
  range(9, (i) => {
    const a = Math.PI * (i / 8),
      frame = turned([Math.cos(a) * 10.4, 12.6 + Math.sin(a) * 10.4, 0], 0, a - Math.PI / 2);
    stones.add(rough(block([0, 0, i % 2 ? 0.4 : -0.1], [1.75, i === 4 ? 3.5 : 2.9, 5], 0.45, { frame }), i * 7));
  });
  stones.add([block([0, 0.1, 0.6], [14, 0.9, 6], 0.4, { k: 0 }), block([0, 12, -5.4], [10.5, 12, 1.4], 0.4, { k: 0 })]);
  const grate = new Layer(rusty([66, 60, 58], 0.8))
    .add(
      [-5.6, -2.8, 0, 2.8, 5.6].map((x) => rod([x, 0.8, 4], [x, 12.6 + Math.sqrt(Math.max(0, 47 - x * x)), 4], 0.55)),
    )
    .add(
      [
        rod([-7.6, 5.4, 4.3], [7.6, 5.4, 4.3], 0.6),
        rod([-7.6, 12.6, 4.3], [7.6, 12.6, 4.3], 0.6),
        rod([-7.6, 1.2, 4.3], [7.6, 1.2, 4.3], 0.6),
      ],
      0.05,
    )
    .add(
      [
        ...both((s) => rod([s * 7.5, 0.6, 4], [s * 7.5, 13, 4], 0.65)),
        tube(
          range(9, (i) => [Math.cos((Math.PI * i) / 8) * 7.5, 13 + Math.sin((Math.PI * i) / 8) * 7.2, 4]),
          0.65,
          0.65,
          {},
          2,
        ),
      ],
      0.1,
    )
    .add(
      [
        ...[3, 10].map((y) => rod([-9.4, y, 4.8], [-6.8, y, 4.8], 0.8, { round: 0.2 })),
        block([7, 8.6, 4.8], [1.4, 1.2, 0.6], 0.2),
        ring([7, 7.2, 5.4], 1, 0.26, 2),
      ],
      0.08,
    );
  const coal = new Layer(embers).add(
    range(30, (i) =>
      ball([-6.6 + ((i * 5.3) % 13.2), 1 + noise(i, 3, 1) * 4.4, -3 + ((i * 2.7) % 5.4)], [1.6, 1.25, 1.4]),
    ),
    0.2,
  );
  return finish(
    [stones, grate, coal],
    [
      [-15, -1.4, -7.4],
      [15, 27.6, 6.6],
    ],
    0.27,
  );
}

/* ---------- csövek ---------- */
export function buildPipes() {
  const flange = (at, axis, r = 2.5) => {
    const d = [0, 1, 2].map((a) => (a === axis ? 0.45 : 0));
    return [
      rod(
        at.map((v, i) => v - d[i] * 1.7),
        at.map((v, i) => v + d[i] * 1.7),
        r,
        { round: 0.12, k: 0.03 },
      ),
      ...around(
        8,
        (a) => {
          const q = [0, 0, 0];
          q[(axis + 1) % 3] = Math.cos(a) * (r - 0.45);
          q[(axis + 2) % 3] = Math.sin(a) * (r - 0.45);
          return rod(
            at.map((v, i) => v + q[i] - d[i] * 2.5),
            at.map((v, i) => v + q[i] + d[i] * 2.5),
            0.3,
            { round: 0.08, k: 0 },
          );
        },
        0.39,
      ),
    ];
  };
  const pipe = new Layer(rusty([104, 84, 70], 0.95))
    .add(
      [
        rod([-14.8, -4, 0], [14.8, -4, 0], 1.75, { round: 0.1 }),
        rod([3, -4, 0], [3, -33.6, 0], 1.55, { round: 0.1 }),
        ball([3, -4, 0], 2.1),
      ],
      0.6,
    )
    .add(
      [
        ...flange([-9, -4, 0], 0),
        ...flange([-1, -4, 0], 0),
        ...flange([10.4, -4, 0], 0),
        ...flange([3, -9.6, 0], 1, 2.3),
        ...flange([3, -27.4, 0], 1, 2.3),
        rod([3, -21, 0], [3, -15.6, 0], 2.15, { round: 0.4 }),
      ],
      0.05,
    );
  const thin = new Layer(metal([140, 80, 46], [216, 144, 94], 0.7)).add(
    [
      tube(
        [
          [-14.8, -7.4, 1],
          [-6, -7.4, 1],
          [-2.4, -7.6, 1],
          [-1.6, -10, 1],
          [-1.6, -20, 1],
          [-1.2, -22.8, 0.8],
          [1.4, -23.2, 0.4],
          [3, -23.2, 0],
        ],
        0.62,
        0.62,
        {},
        4,
      ),
      ...[-11, -5].map((x) => block([x, -7.4, 0.8], [0.4, 0.95, 1.1], 0.15)),
      block([-1.6, -14, 0.8], [0.95, 0.4, 1.1], 0.15),
    ],
    0.08,
  );
  const stem = new Layer(steel).add(
    [rod([3, -18.3, 1.8], [3, -18.3, 4.4], 0.5), ball([3, -18.3, 4.4], [0.8, 0.8, 0.45])],
    0.1,
  );
  const wheel = new Layer(enamel([172, 34, 24])).add(
    [
      ring([3, -18.3, 4.2], 3.3, 0.42, 2),
      ...around(
        5,
        (a) => limb([3, -18.3, 4.2], [3 + 3.2 * Math.cos(a), -18.3 + 3.2 * Math.sin(a), 4.2], 0.32, 0.28),
        0.3,
      ),
    ],
    0.12,
  );
  const gauge = new Layer(brass)
    .add([rod([-5, -2.6, 0.4], [-5, -0.8, 0.4], 0.45), rod([-5, 0.7, 0], [-5, 0.7, 1.4], 1.85, { round: 0.2 })], 0.1)
    .cut(rod([-5, 0.7, 1.1], [-5, 0.7, 2], 1.5), 0.03);
  const dial = new Layer((p, n, light) => {
    const x = p[0] + 5,
      y = p[1] - 0.7,
      a = Math.atan2(y, x),
      r = Math.hypot(x, y);
    const needle = Math.abs(x * 0.55 - y * 0.83) < 0.14 && x * 0.83 + y * 0.55 > -0.3;
    return {
      color: shade(
        needle ? [150, 24, 16] : r > 1.05 && Math.abs(Math.sin(a * 6)) < 0.3 ? [40, 34, 30] : [222, 212, 184],
        0.55 + 0.5 * light,
      ),
      material: PAINT,
    };
  }).add(rod([-5, 0.7, 0.8], [-5, 0.7, 1.15], 1.55));
  return finish(
    [pipe, thin, stem, wheel, gauge, dial],
    [
      [-15.2, -34, -2.9],
      [15.2, 2.9, 5.2],
    ],
    0.22,
  );
}

/* ---------- rongyos zászló a korona szemével ---------- */
export function buildBanner() {
  const wave = (x, y) =>
    Math.sin(x * 1.15 + 0.6 * Math.sin(y * 0.12)) * (0.55 + 0.028 * -y) + Math.sin(x * 0.45 + y * 0.1) * 0.5;
  // 0..1: mennyire esik a jelre a pont; a pereme lágy, hogy ne legyen recés
  const crown = (x, y) => {
    const v = y + 13.4,
      eye = 2.1 - 0.075 * x * x - Math.abs(v + 2.9),
      pupil = Math.hypot(x, v + 2.9);
    const iris = Math.max(Math.min(eye, 1.35 - pupil, pupil - 0.55), Math.min(eye, 0.5 - eye + 0.05));
    const u = Math.abs(x) / 5.2,
      peaks = 1.5 + 3.6 * Math.abs(Math.cos(u * Math.PI)) * (1 - 0.18 * u);
    const band = Math.min(v - 0.6, peaks - (v - 0.6), (5.2 - Math.abs(x)) * 1.2),
      gap = Math.abs(v - 1.75) - 0.16;
    return smooth(-0.14, 0.14, Math.max(iris, Math.min(band, gap)));
  };
  const base = fabric([146, 30, 26], { worn: [186, 70, 52], dust: [70, 40, 30], low: -31 });
  const clothLayer = new Layer((p, n, light, layer, edge) => {
    const c = base(p, n, light, layer, edge),
      faded = noise(p[0] * 0.8, p[1] * 0.8, 2);
    if (Math.abs(p[0]) > 8.6 && Math.abs(p[0]) < 9.3)
      return { ...c, color: shade([176, 134, 60], (0.35 + 0.7 * light) * (0.75 + 0.4 * faded)) };
    const gold = crown(p[0], p[1]) * smooth(0.12, 0.3, faded);
    return { ...c, color: mix(c.color, shade([206, 164, 82], (0.35 + 0.7 * light) * (0.7 + 0.45 * faded)), gold) };
  }).add({
    box: [
      [-10.4, -31, -3],
      [10.4, 0.4, 3],
    ],
    distance(p) {
      const [x, y, z] = p,
        torn = -29.4 + 7.5 * noise(x * 0.55, 3, 1) + 2 * noise(x * 2.2, 5, 1),
        hole = Math.min(
          ...[
            [-5.4, -22.6, 1.5, 2.4],
            [7.4, -5.2, 0.8, 1.5],
            [3.4, -24.4, 1.1, 1.7],
          ].map(
            ([a, b, rx, ry]) =>
              (Math.hypot((x - a) / rx, (y - b) / ry) - 1 + (noise(x * 1.8, y * 1.8, 4) - 0.5) * 0.7) * rx,
          ),
        );
      return (
        Math.max(
          Math.abs(z - wave(x, y)) * 0.8 - 0.24,
          Math.abs(x) - 10 + 0.3 * noise(y * 0.8, 1, 1),
          y - 0.1,
          torn - y,
          -hole,
        ) * 0.9
      );
    },
  });
  const pole = new Layer(iron)
    .add(
      [
        rod([-11.4, 0, 0], [11.4, 0, 0], 0.62),
        ...both((s) => [ball([s * 11.7, 0, 0], 0.95), limb([s * 12, 0, 0], [s * 13.2, 0, 0], 0.4, 0.08)]),
      ],
      0.1,
    )
    .add(
      [-8.4, -4.2, 0, 4.2, 8.4].map((x) => ring([x, 0, 0], 0.85, 0.26, 0)),
      0,
    );
  return finish(
    [clothLayer, pole],
    [
      [-13.6, -31.4, -3.4],
      [13.6, 1.4, 3.4],
    ],
    0.21,
  );
}

/* ---------- fénycső ---------- */
export function buildTube() {
  const hood = new Layer(armour([116, 122, 122]))
    .add(block([0, 0.2, 0], [11.8, 0.7, 1.9], 0.3))
    .add(
      both((s) => block([0, -0.6, s * 1.7], [11.6, 0.8, 0.22], 0.1)),
      0.1,
    )
    .add(
      both((s) => block([s * 11.3, -1, 0], [0.7, 1.4, 1.3], 0.25)),
      0.08,
    );
  const hangers = new Layer(iron).add(
    [
      ...both((s) => [
        rod([s * 7, 0.6, 0], [s * 7, 5, 0], 0.3),
        rod([s * 7, 4.6, 0], [s * 7, 5.2, 0], 1.1, { round: 0.12 }),
        ball([s * 7, 0.95, 0], [0.7, 0.4, 0.7]),
      ]),
      tube(
        [
          [1, 0.8, 0.4],
          [2, 2.6, 0.6],
          [1.4, 5, 0.2],
        ],
        0.26,
        0.26,
      ),
    ],
    0.05,
  );
  const caps = new Layer(steel).add(both((s) => rod([s * 10.6, -1.6, 0], [s * 9.8, -1.6, 0], 0.82, { round: 0.08 })));
  return finish(
    [hood, hangers, caps],
    [
      [-12.6, -2.8, -2.4],
      [12.6, 5.6, 2.4],
    ],
    0.16,
  );
}
export function buildTubeGlow() {
  const gas = new Layer((p) => ({
    color: mix([255, 255, 255], [120, 150, 196], smooth(7.5, 10, Math.abs(p[0]))),
    material: GLOW,
  })).add(rod([-10, -1.6, 0], [10, -1.6, 0], 0.66));
  return finish(
    [gas],
    [
      [-10.4, -2.6, -1],
      [10.4, -0.6, 1],
    ],
    0.16,
  );
}

export function buildLink() {
  const link = new Layer(iron).add({
    box: [
      [-1.1, -2.1, -0.4],
      [1.1, 2.1, 0.4],
    ],
    distance: ([x, y, z]) => Math.hypot(Math.hypot(x, Math.max(0, Math.abs(y) - 1.05)) - 0.66, z) - 0.34,
  });
  return finish(
    [link],
    [
      [-1.4, -2.5, -0.7],
      [1.4, 2.5, 0.7],
    ],
    0.14,
  );
}
