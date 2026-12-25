// Korom tárgyai: bomba, gyógyital, lebegtető, Vasdongó, hüvely, kulcs.
import { mix, shade, smooth } from './human.js';
import { armour, leather, metal } from './paint.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, block, limb, noise, ring, rod, tube } from './shapes.js';

const PAINT = 14;
const both = (make) => [1, -1].map(make);
const around = (n, make, from = 0) => Array.from({ length: n }, (_, i) => make(from + (i / n) * Math.PI * 2, i));
const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });

const brass = metal([156, 108, 48], [236, 200, 122], 0.55);
const iron = metal([54, 54, 58], [146, 142, 136], 0.5);
const enamel =
  (base, worn = [190, 170, 150]) =>
  (p, n, light, layer, edge) => ({
    color: shade(mix(base, worn, 0.6 * smooth(0.14, 0.4, edge)), 0.38 + 0.7 * light),
    material: PAINT,
  });
const cord = (base) => (p, n, light) => ({
  color: shade(base, (0.4 + 0.7 * light) * (0.7 + 0.5 * noise(p[0] * 5, p[1] * 5, p[2] * 5))),
  material: 16,
});

/* ---------- bomba: rovátkolt vasgolyó, réz gyújtófejjel ---------- */
export const bombLayers = ([x, y, z] = [0, 0, 0], lean = 0) => {
  const at = (a, b, c) => [x + a, y + b, z + c];
  const shell = new Layer(armour([66, 66, 72], { rust: [108, 56, 32] }))
    .add(ball(at(0, -0.4, 0), 2.2))
    .cut(
      around(
        8,
        (a) =>
          tube(
            [
              at(0.3 * Math.cos(a), 1.9, 0.3 * Math.sin(a)),
              at(2.3 * Math.cos(a), -0.4, 2.3 * Math.sin(a)),
              at(0.3 * Math.cos(a), -2.7, 0.3 * Math.sin(a)),
            ],
            0.13,
            0.13,
            {},
            6,
          ),
        0.2,
      ),
      0.08,
    )
    .cut([ring(at(0, 0.75, 0), 1.92, 0.12), ring(at(0, -1.55, 0), 1.92, 0.12)], 0.08);
  const band = new Layer(enamel([172, 34, 22])).add(rod(at(0, -0.85, 0), at(0, 0.05, 0), 2.32, { round: 0.12 }));
  const cap = new Layer(brass)
    .add(
      [
        rod(at(0, 1.5, 0), at(0, 2.3, 0), 0.95, { round: 0.1 }),
        rod(at(0, 2.2, 0), at(0, 2.75, 0), 0.62, { round: 0.1 }),
      ],
      0.05,
    )
    .cut(
      around(8, (a) =>
        rod(at(1.02 * Math.cos(a), 1.6, 1.02 * Math.sin(a)), at(1.02 * Math.cos(a), 2.4, 1.02 * Math.sin(a)), 0.13),
      ),
      0.04,
    );
  const fuse = new Layer(cord([196, 172, 128])).add(
    tube([at(0, 2.6, 0), at(0.1, 3.2, 0), at(0.5 + lean, 3.6, 0.1), at(1.1 + lean, 3.75, 0.1)], 0.24, 0.2),
  );
  return [shell, band, cap, fuse];
};
export const buildBomb = () =>
  finish(
    bombLayers(),
    [
      [-2.8, -3, -2.8],
      [2.8, 4.3, 2.8],
    ],
    0.11,
  );

/* ---------- gyógyital: hasas üveg, benne a világító folyadék ---------- */
export function buildPotion() {
  const outline = (y) => 1.55 + 2.35 * smooth(8.2, 4.6, y) * Math.sqrt(Math.max(0, 1 - ((y - 3.6) / 5) ** 4));
  // Világító anyag: az árnyalatát ide kell festeni. A pereme sötét, a közepe izzik, bal felül csillanás.
  const glass = new Layer((p, n) => {
    const face = Math.max(0, n[2]),
      above = smooth(6.5, 6.9, p[1] + 0.12 * p[0]);
    let c = mix([140, 8, 8], [255, 62, 30], face ** 1.2);
    c = mix(c, [255, 136, 74], 0.7 * smooth(2.6, 0, Math.hypot(p[0] + 0.6, p[1] - 2.8)) * face);
    c = mix(c, [255, 176, 120], 0.8 * smooth(0.6, 0.1, Math.abs(p[1] + 0.12 * p[0] - 6.4)) * face);
    c = mix(c, mix([26, 14, 16], [110, 60, 54], face ** 3), above);
    const shine = smooth(0.93, 0.985, n[0] * -0.52 + n[1] * 0.42 + n[2] * 0.74);
    return { color: mix(c, [255, 214, 196], shine * 0.7), material: 4 };
  })
    .add(rod([0, 1, 0], [0, 9, 0], 5))
    .bend((d, p) => Math.max(Math.hypot(p[0], p[2]) - outline(p[1]), 0.9 - p[1], p[1] - 9));
  const mount = new Layer(brass)
    .add(rod([0, 0, 0], [0, 0.9, 0], 3.3, { round: 0.25 }))
    .add([ring([0, 1.05, 0], 3, 0.42), ring([0, 8.7, 0], 1.65, 0.34, 1, { k: 0 })], 0.1)
    // négy pánt fogja az üveget
    .add(
      around(
        4,
        (a) =>
          tube(
            [
              [3.1 * Math.cos(a), 0.9, 3.1 * Math.sin(a)],
              [4.15 * Math.cos(a), 3.2, 4.15 * Math.sin(a)],
              [3.7 * Math.cos(a), 5.8, 3.7 * Math.sin(a)],
              [1.8 * Math.cos(a), 8.6, 1.8 * Math.sin(a)],
            ],
            0.32,
            0.26,
          ),
        0.785,
      ),
      0.1,
    );
  const cork = new Layer((p, n, light) => ({
    color: shade([152, 108, 66], (0.4 + 0.7 * light) * (0.6 + 0.7 * noise(p[0] * 3, p[1] * 3, p[2] * 3))),
    material: 16,
  })).add(rod([0, 8.6, 0], [0, 11, 0], 1.45, { round: 0.3 }));
  const string = new Layer(cord([188, 164, 122])).add(
    [
      ring([0, 9.35, 0], 1.55, 0.2),
      ring([0, 9.75, 0], 1.52, 0.18, 1, { k: 0.05 }),
      tube(
        [
          [0.4, 9.5, 1.5],
          [1.4, 8.6, 2],
          [1.8, 7.4, 2.5],
        ],
        0.17,
        0.14,
      ),
    ],
    0.05,
  );
  const tag = new Layer((p, n, light) => ({
    color: shade(
      Math.abs(p[0] - 1.9) < 0.24 || Math.abs(p[1] - 6.6) < 0.24 ? [160, 30, 24] : [206, 190, 150],
      0.45 + 0.6 * light,
    ),
    material: 11,
  })).add(block([1.9, 6.6, 2.85], [0.95, 0.95, 0.14], 0.08, { tilt: 0.12 }));
  return finish(
    [glass, mount, cork, string, tag],
    [
      [-4.8, -0.4, -4.8],
      [4.8, 11.5, 4.8],
    ],
    0.16,
  );
}

/* ---------- lebegtető: a teteje y = 0, Korom ezen áll ---------- */
const oval = (y0, y1, rx, rz, round = 0.2) => ({
  box: [
    [-rx, y0, -rz],
    [rx, y1, rz],
  ],
  distance(p) {
    const r = Math.hypot(p[0], (p[2] * rx) / rz) - rx,
      x = r * 0.9 + round,
      y = Math.abs(p[1] - (y0 + y1) / 2) - (y1 - y0) / 2 + round;
    return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(0, Math.max(x, y)) - round;
  },
});
export function buildLevitator() {
  const deck = new Layer(armour([92, 98, 108])).add(oval(-1.5, 0, 11.2, 9, 0.45)).cut(oval(-0.25, 0.6, 9.3, 7.3), 0.08);
  // recézett járólap
  const plate = new Layer(metal([78, 80, 86], [178, 176, 170], 0.5)).add(oval(-0.9, -0.2, 9.4, 7.4)).bend((d, p) => {
    if (d > 0.6) return d;
    const u = (p[0] + p[2]) * 0.9,
      v = (p[0] - p[2]) * 0.9,
      cell = (Math.floor(u) + Math.floor(v)) & 1,
      a = (cell ? u : v) % 1,
      b = (cell ? v : u) % 1;
    const bump = smooth(0.32, 0.16, Math.abs(((a + 1) % 1) - 0.5)) * smooth(0.5, 0.36, Math.abs(((b + 1) % 1) - 0.5));
    return d - 0.16 * bump * smooth(-0.5, -0.2, p[1]);
  });
  const bolts = new Layer(iron).add(
    around(12, (a) => ball([10.3 * Math.cos(a), 0, 8.2 * Math.sin(a)], [0.42, 0.24, 0.42]), 0.26),
  );
  const field = new Layer((p, n) => {
    const seg = Math.abs(Math.sin(Math.atan2(p[2], p[0]) * 9));
    return {
      color: mix([60, 160, 255], [190, 240, 255], smooth(0.2, 0.7, seg) * Math.max(0, n[2] * 0.6 + 0.4)),
      material: 4,
    };
  }).add(oval(-2.7, -1.5, 9.7, 7.6, 0.4));
  const under = new Layer(armour([64, 66, 74]))
    .add(oval(-4, -2.5, 8.2, 6.4, 0.7))
    .add(oval(-5, -3.6, 5, 3.9, 0.5), 0.6)
    .cut(
      around(10, (a) => ball([7.9 * Math.cos(a), -3.3, 6.2 * Math.sin(a)], [0.75, 0.9, 0.75])),
      0.15,
    );
  const coils = new Layer(metal([150, 84, 46], [226, 150, 98], 0.5)).add(
    around(10, (a) => ball([7.5 * Math.cos(a), -3.2, 5.9 * Math.sin(a)], [0.6, 0.6, 0.6])),
  );
  const lamp = new Layer(() => ({ color: [130, 214, 255], material: 4 })).add(oval(-5.4, -4.7, 3.4, 2.6, 0.3));
  // összecsukott hordfül
  const handle = new Layer(leather([74, 46, 30])).add(
    tube(
      [
        [-3.4, -1.1, 9.1],
        [-2.4, -2.1, 10],
        [2.4, -2.1, 10],
        [3.4, -1.1, 9.1],
      ],
      0.42,
      0.42,
    ),
  );
  return finish(
    [deck, plate, bolts, field, under, coils, lamp, handle],
    [
      [-11.8, -6, -9.8],
      [11.8, 0.8, 10.8],
    ],
    0.2,
  );
}

/* ---------- Vasdongó: a közepe az origó, jobbra néz; az árbocok csúcsára (±6,6; 5) kerül a rotor ---------- */
export function buildDrone() {
  // sárga-fekete potroh, mint a névadójáé
  const stripes = (p) => (p[0] < 1.6 && Math.floor((p[0] + 20) / 1.5) % 2 ? [34, 31, 30] : [186, 132, 38]);
  const body = new Layer(armour([186, 132, 38], { mark: stripes, rust: [92, 48, 28] }))
    .add(ball([-0.4, 0, 0], [5.2, 4, 4.4]))
    .cut([ring([1.7, 0, 0], 4.2, 0.14, 0)], 0.08)
    .cut(
      both((s) => [0, 1, 2].map((i) => block([-2.6 + i * 0.95, 2.6, s * 3.1], [0.26, 0.9, 0.8], 0.1))),
      0.08,
    );
  const frame = new Layer(iron)
    .add(rod([-0.7, 0, 0], [0.5, 0, 0], 4.5, { hollow: 0.8, round: 0.15 }))
    .add(
      both((s) => [
        limb([s * 2.6, 2.4, 0], [s * 6.6, 2.2, 0], 0.6, 0.5),
        rod([s * 6.6, 1.2, 0], [s * 6.6, 4.2, 0], 0.95),
        limb([s * 6.6, 4, 0], [s * 6.6, 5, 0], 0.34, 0.3),
      ]),
      0.2,
    )
    // talpak
    .add(
      both((s) => [
        limb([-1.6, -3, s * 2], [-2.2, -5, s * 3.1], 0.28, 0.26),
        limb([1.8, -3, s * 2], [2.4, -5, s * 3.1], 0.28, 0.26),
        limb([-3.4, -5, s * 3.1], [3.6, -5, s * 3.1], 0.3, 0.3),
      ]),
      0.12,
    );
  const copper = new Layer(metal([150, 84, 46], [230, 156, 104], 0.4)).add(
    both((s) => [1.7, 2.4, 3.1, 3.8].map((y) => ring([s * 6.6, y, 0], 0.95, 0.24, 1, { k: 0 }))),
  );
  const visor = new Layer(iron).add(ring([4.2, 0.3, 0], 1.85, 0.5, 0)).add(
    tube(
      [
        [4, 2.3, -1.7],
        [5.5, 2.5, 0],
        [4, 2.3, 1.7],
      ],
      0.35,
      0.35,
    ),
    0.2,
  );
  const eye = new Layer((p) => {
    const r = Math.hypot(p[1] - 0.3, p[2]);
    return { color: mix([255, 214, 150], [226, 30, 10], smooth(0.15, 1.1, r)), material: 4 };
  }).add(ball([4.1, 0.3, 0], [1.25, 1.5, 1.5]));
  // hátul a gyújtófej
  const tail = new Layer(enamel([164, 32, 22])).add(
    [rod([-5.9, -0.2, 0], [-4.6, -0.2, 0], 1.1, { round: 0.2 }), limb([-5.8, -0.2, 0], [-7.2, -0.2, 0], 0.5, 0.24)],
    0.15,
  );
  return finish(
    [body, frame, copper, visor, eye, tail],
    [
      [-8, -5.8, -5.2],
      [8, 5.4, 5.2],
    ],
    0.17,
  );
}
export function buildRotor() {
  const blades = new Layer((p, n, light, layer, edge) => ({
    color: shade(
      Math.abs(p[0]) > 4.3 ? [190, 62, 34] : mix([84, 84, 90], [186, 184, 180], smooth(0.1, 0.4, edge)),
      0.45 + 0.65 * light,
    ),
    material: 13,
  })).add(
    both((s) => ({
      box: [
        [Math.min(0, s * 5.7), -0.5, -0.9],
        [Math.max(0, s * 5.7), 0.7, 0.9],
      ],
      distance(p) {
        const t = Math.min(1, Math.max(0, (p[0] * s) / 5.6)),
          a = 0.5 - 0.35 * t,
          z = p[2] * Math.cos(a) + (p[1] - 0.1) * Math.sin(a) * s,
          y = (p[1] - 0.1) * Math.cos(a) - p[2] * Math.sin(a) * s,
          w = 0.42 + 0.42 * Math.sin(Math.min(1, t * 1.15) * Math.PI);
        return Math.max(Math.abs(z) - w, Math.abs(y) - 0.13, p[0] * s - 5.6, -p[0] * s) * 0.9;
      },
    })),
  );
  const hub = new Layer(brass).add(
    [rod([0, -0.4, 0], [0, 0.5, 0], 0.8, { round: 0.15 }), ball([0, 0.55, 0], [0.5, 0.4, 0.5])],
    0.1,
  );
  return finish(
    [blades, hub],
    [
      [-6, -0.9, -1.3],
      [6, 1.2, 1.3],
    ],
    0.11,
  );
}

/* ---------- üres hüvely ---------- */
export function buildShell() {
  const hull = new Layer(enamel([168, 36, 26], [214, 120, 96]))
    .add(rod([-0.55, 0, 0], [1.3, 0, 0], 0.4, { hollow: 0.12, round: 0.04 }))
    .bend((d, p) => (d > 0.3 ? d : d + 0.03 * Math.cos(Math.atan2(p[2], p[1]) * 10)));
  const base = new Layer(brass).add(
    [rod([-1.05, 0, 0], [-0.3, 0, 0], 0.42, { round: 0.04 }), rod([-1.15, 0, 0], [-0.98, 0, 0], 0.5, { round: 0.04 })],
    0,
  );
  return finish(
    [hull, base],
    [
      [-1.4, -0.7, -0.7],
      [1.6, 0.7, 0.7],
    ],
    0.05,
  );
}

/* ---------- kulcs: koronás fogó, faragott toll ---------- */
export function buildKey() {
  const body = new Layer(metal([148, 104, 48], [244, 214, 142], 0.75))
    .add(ring([-3.9, 0, 0], 1.75, 0.42, 2))
    // korona a fogóban
    .add(
      [
        block([-3.9, -0.55, 0], [0.95, 0.25, 0.28], 0.1),
        ...[-0.8, 0, 0.8].map((x) => limb([-3.9 + x, -0.5, 0], [-3.9 + x * 1.15, 0.6 + (x ? 0 : 0.3), 0], 0.24, 0.12)),
        limb([-5.4, -0.55, 0], [-4.7, -0.55, 0], 0.2, 0.2),
        limb([-3.1, -0.55, 0], [-2.4, -0.55, 0], 0.2, 0.2),
      ],
      0.08,
    )
    .add([ball([-3.9, 2.35, 0], [0.5, 0.42, 0.4]), ball([-5.35, 1.6, 0], 0.36), ball([-2.45, 1.6, 0], 0.36)], 0.2)
    .add(rod([-2.2, 0, 0], [5.4, 0, 0], 0.46, { round: 0.1 }), 0.15)
    .add(
      [
        ring([-1.9, 0, 0], 0.55, 0.28, 0),
        ring([-1.1, 0, 0], 0.48, 0.2, 0),
        ring([2.1, 0, 0], 0.46, 0.18, 0),
        ball([5.6, 0, 0], [0.5, 0.56, 0.56]),
      ],
      0.06,
    )
    .add(block([4, -1.3, 0], [1.25, 1.35, 0.26], 0.08), 0.06)
    .cut(
      [
        block([4, -1.35, 0], [0.24, 0.62, 0.6], 0.05),
        block([3.35, -2.45, 0], [0.24, 0.5, 0.6], 0.05),
        block([4.75, -2.3, 0], [0.24, 0.6, 0.6], 0.05),
        block([4.55, -0.95, 0], [0.4, 0.17, 0.6], 0.05),
      ],
      0.03,
    );
  return finish(
    [body],
    [
      [-6.4, -3, -1],
      [6.5, 3.2, 1],
    ],
    0.1,
  );
}

/* ---------- siklóbomba: lapos, páncélozott korong, alatta lebegő mezővel ---------- */
export function buildGlider() {
  const shell = new Layer(armour([86, 94, 100], { rust: [108, 60, 34] }))
    .add(ball([0, 0.6, 0], [6.2, 3.3, 5.2]))
    .bend((d, p) => Math.max(d, 0.4 - p[1]))
    .cut(
      [
        ...around(6, (a) =>
          tube(
            [
              [1.6 * Math.cos(a), 3.9, 1.4 * Math.sin(a)],
              [4.6 * Math.cos(a), 2.9, 3.9 * Math.sin(a)],
              [6.4 * Math.cos(a), 0.6, 5.4 * Math.sin(a)],
            ],
            0.17,
            0.17,
            {},
            6,
          ),
        ),
        ball([5.4, 1.6, 0], [1.3, 1.1, 1.5]),
      ],
      0.12,
    );
  const rim = new Layer(brass).add(oval(-0.35, 0.7, 6.7, 5.7, 0.3)).cut(
    around(14, (a) => ball([6.8 * Math.cos(a), 0.2, 5.8 * Math.sin(a)], [0.42, 0.42, 0.42]), 0.22),
    0.06,
  );
  const under = new Layer(iron).add(oval(-1.5, -0.2, 4.9, 4.1, 0.5));
  const field = new Layer((p) => ({
    color: mix([50, 150, 255], [190, 236, 255], smooth(4.6, 1, Math.hypot(p[0], p[2]))),
    material: 4,
  })).add(oval(-2.2, -1.4, 4.1, 3.4, 0.35));
  const eye = new Layer(() => ({ color: [255, 92, 40], material: 4 })).add(ball([5.05, 1.5, 0], [0.75, 0.62, 0.95]));
  const cap = new Layer(enamel([172, 34, 22])).add(rod([0, 3.5, 0], [0, 4.2, 0], 1.25, { round: 0.2 }));
  const fuse = new Layer(brass).add([
    rod([0, 4.1, 0], [0, 4.7, 0], 0.55, { round: 0.12 }),
    ring([0, 4.2, 0], 1.0, 0.2, 1),
  ]);
  return finish(
    [shell, rim, under, field, eye, cap, fuse],
    [
      [-7.3, -2.8, -6.2],
      [7.3, 5, 6.2],
    ],
    0.14,
  );
}

/* ---------- fegyveralkatrész: csődarab, fogaskerék és rugó bőrszíjjal összekötve ---------- */
export function buildPart() {
  const barrel = new Layer(iron)
    .add(rod([-5.4, -0.4, 0], [5.6, 1.1, 0], 1.05, { round: 0.12 }))
    .add(
      [
        rod([4.6, 0.96, 0], [5.8, 1.13, 0], 1.32, { round: 0.12 }),
        rod([-5.5, -0.42, 0], [-4.7, -0.3, 0], 1.3, { round: 0.12 }),
      ],
      0.05,
    )
    .cut([rod([4, 0.88, 0], [7, 1.29, 0], 0.62), rod([-7, -0.62, 0], [-4, -0.2, 0], 0.62)], 0.05);
  const gear = new Layer(brass)
    .add(rod([-0.4, 1.1, 1.3], [-0.4, 1.1, 2.2], 2.5, { round: 0.12 }))
    .add(
      around(10, (a) => block([-0.4 + 2.75 * Math.cos(a), 1.1 + 2.75 * Math.sin(a), 1.75], [0.42, 0.42, 0.42], 0.1)),
      0.05,
    )
    .cut(
      [
        rod([-0.4, 1.1, 0.6], [-0.4, 1.1, 3], 0.6),
        ...around(5, (a) =>
          rod(
            [-0.4 + 1.55 * Math.cos(a), 1.1 + 1.55 * Math.sin(a), 0.6],
            [-0.4 + 1.55 * Math.cos(a), 1.1 + 1.55 * Math.sin(a), 3],
            0.44,
          ),
        ),
      ],
      0.05,
    );
  const spring = new Layer(iron).add(
    Array.from({ length: 7 }, (_, i) => ring([-3.9 + i * 0.52, -1.55 + i * 0.07, 1], 0.78, 0.17, 0)),
  );
  const strap = new Layer(leather([82, 50, 32])).add(
    [-2.7, 2.7].map((x) => rod([x - 0.4, 0.12 + x * 0.136, 0], [x + 0.4, 0.2 + x * 0.136, 0], 1.32, { round: 0.12 })),
  );
  const spark = new Layer(() => ({ color: [255, 190, 90], material: 4 })).add(ball([-0.4, 1.1, 1.9], 0.42));
  return finish(
    [barrel, gear, spring, strap, spark],
    [
      [-6.4, -2.9, -1.6],
      [6.6, 4.6, 2.9],
    ],
    0.11,
  );
}
