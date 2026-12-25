// A fellegvár szárnyainak díszletei: trón, börtöncella, állatketrec, fegyverállvány, kincs.
import { mix, shade, smooth } from '../human.js';
import { around, both, finish, range, shrink } from '../kit.js';
import { cloth, leather, metal } from '../paint.js';
import { addSkull, bone, brass, iron, rivets, steel, turned } from '../props.js';
import { Layer } from '../sculpt.js';
import { ball, block, limb, noise, ring, rod, tube } from '../shapes.js';
import { chipped, hewn, stone, timber } from '../structures.js';

const GLOW = 4,
  WOOL = 16,
  FRONT = Math.PI / 2; // így fordítva a koponya a nézőre néz

const velvet = (p, n, light) => ({
  color: cloth(mix([132, 18, 20], [88, 10, 16], noise(p[0] * 0.3, p[1] * 0.3, p[2] * 0.3)), light),
  material: WOOL,
});
const straw = (p, n, light) => ({
  color: shade(mix([150, 120, 58], [206, 176, 98], noise(p[0] * 2.4, p[1] * 3, p[2] * 0.5)), 0.3 + 0.8 * light),
  material: WOOL,
});
// sötét mélység egy rács mögött
const dark = () => ({ color: [7, 7, 9], material: WOOL });

// két pont között lógó lánc: a szemek felváltva állnak keresztbe
function slack([x0, y0, z0], [x1, y1, z1], sag, r = 0.95, thick = 0.3) {
  const length = Math.hypot(x1 - x0, y1 - y0, z1 - z0) + sag * 0.9,
    n = Math.round(length / (r * 1.45));
  return range(n + 1, (i) => {
    const t = i / n;
    return ring(
      [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 4 * sag * t * (1 - t), z0 + (z1 - z0) * t],
      r,
      thick,
      i % 2 ? 2 : 1,
    );
  });
}

/* ---------- a Felvigyázó trónja ---------- */
export function buildThrone() {
  const EYE = 62;
  const steps = new Layer(stone([112, 108, 110], { veins: 0.3 }))
    .add(
      [
        block([0, 2.1, 0], [43, 2.2, 9], 0.4),
        block([0, 6.2, -1.1], [34, 2.1, 7.4], 0.4),
        block([0, 10.2, -2.2], [26, 2.1, 6], 0.4),
      ],
      0,
    )
    .bend(chipped(6, 0.45, 0.7));
  // a háttámla csúcsíves kőlap, fölfelé keskenyedik
  const width = (y) => 14.6 - 2.6 * smooth(20, 70, y) - 12.4 * smooth(70, 92, y) ** 1.6;
  const slab = (grow, z, thick, from = 11) => ({
    box: [
      [-16 - grow, from, z - thick - 1],
      [16 + grow, 93 + grow, z + thick + 1],
    ],
    distance: ([x, y, Z]) =>
      Math.max(Math.abs(x) - width(y) - grow, from - y, y - 90 - grow, Math.abs(Z - z) - thick) * 0.72,
  });
  const seat = new Layer(stone([74, 70, 78], { veins: 0.35, dark: [34, 30, 36] }))
    .add([slab(0, -5.4, 2.2), block([0, 19, -1.6], [14, 7, 5.4], 0.5)], 0.2)
    .add(
      both((s) => [
        block([s * 14.2, 24, -1], [3.1, 13, 5.6], 0.6),
        block([s * 14.2, 37.4, -0.4], [3.8, 1.5, 6.6], 0.5),
        rod([s * 14.2, 12, 4.8], [s * 14.2, 36, 4.8], 1.5, { round: 0.3 }),
      ]),
      0.25,
    )
    // vájt tükör a háttámlán
    .cut(slab(-3.4, -2.6, 1.1, 30), 0.2)
    .bend(chipped(9, 0.3, 0.6));
  // vaspánt a peremén, belőle kifelé álló tüskék; legfölül a Vaskorona
  const frame = new Layer(iron)
    .add({
      box: [
        [-17, 38, -8.4],
        [17, 94, -2],
      ],
      distance: ([x, y, z]) =>
        Math.max(Math.abs(Math.abs(x) - width(y) - 0.3) - 0.9, 39 - y, y - 90, Math.abs(z + 5) - 2.7) * 0.72,
    })
    .add(
      both((s) =>
        range(6, (i) => {
          const y = 43 + i * 7.4,
            x = width(y);
          return limb([s * x, y, -5], [s * (x + 7.4 - i * 0.35), y + 5.2 + i * 0.9, -5], 1.25, 0.12);
        }),
      ),
      0.35,
    )
    .add(
      both((s) =>
        rivets(
          range(9, (i) => [s * width(42 + i * 5), 42 + i * 5, -2.1]),
          0.62,
        ),
      ),
      0.1,
    )
    .add([rod([0, 81, -4.4], [0, 85, -4.4], 8.6, { round: 0.5 })], 0.2)
    .cut(rod([0, 80, -4.4], [0, 88, -4.4], 7.2), 0.1)
    .add(
      around(
        8,
        (a, i) => {
          const x = Math.cos(a),
            z = Math.sin(a) * 0.8;
          return limb([x * 8, 84, -4.4 + z * 8], [x * 10.4, i % 2 ? 93 : 98, -4.4 + z * 9], 1.5, 0.12);
        },
        0.39,
      ),
      0.3,
    );
  const trim = new Layer(brass)
    .add([ring([0, 81.4, -4.4], 8.8, 0.62, 1), ring([0, 84.6, -4.4], 8.8, 0.5, 1)], 0.05)
    // a szem kerete és a sugarai
    .add(
      {
        box: [
          [-11, EYE - 7, -5],
          [11, EYE + 7, -1],
        ],
        distance: ([x, y, z]) => {
          const lens = Math.abs(y - EYE) - (5 - 0.056 * x * x);
          return Math.max(Math.abs(lens * 0.8) - 0.62, Math.abs(z + 3) - 0.9, Math.abs(x) - 10.4) * 0.8;
        },
      },
      0,
    )
    .add(
      range(7, (i) => {
        const a = Math.PI * (0.14 + 0.12 * i);
        return limb(
          [Math.cos(a) * 9.4, EYE + 2 + Math.sin(a) * 4.6, -3],
          [Math.cos(a) * 10.6, EYE + 3 + Math.sin(a) * (i % 2 ? 9 : 12), -3],
          0.5,
          0.1,
        );
      }),
      0.1,
    )
    .add(
      both((s) => [
        block([s * 14.2, 37.6, 6.3], [3.9, 0.55, 0.5], 0.2),
        ring([s * 14.2, 13.4, 4.8], 1.7, 0.45, 1),
        ring([s * 14.2, 34.6, 4.8], 1.7, 0.45, 1),
      ]),
      0,
    );
  const eye = new Layer((p) => {
    const r = Math.hypot(p[0], p[1] - EYE);
    return {
      color: r < 1.1 ? [16, 2, 2] : mix([255, 170, 60], [176, 22, 10], smooth(1.1, 6.4, r)),
      material: r < 1.1 ? WOOL : GLOW,
    };
  }).add({
    box: [
      [-10, EYE - 6, -5],
      [10, EYE + 6, -1],
    ],
    distance: ([x, y, z]) => Math.max((Math.abs(y - EYE) - (4.7 - 0.056 * x * x)) * 0.8, Math.abs(z + 3.4) - 0.7),
  });
  // párna, a lépcsőn lefutó szőnyeg
  const runner = [
    [27.4, 0, -1.6, 3.6],
    [12.5, 0.45, 1.4, 1.3],
    [8.4, 0.45, 4.6, 1.8],
    [4.45, 0.4, 7.2, 1.7],
  ];
  const red = new Layer(velvet)
    .add(block([0, 27, -1], [10.4, 1.7, 4.6], 1.5))
    .add(
      [
        ...runner.slice(1).map(([y, h, z, d]) => block([0, y, z], [8.6, h, d], 0.2)),
        block([0, 20, 4.2], [8.6, 7.4, 0.5], 0.2),
        block([0, 10.4, 4.1], [8.6, 2.2, 0.35], 0.1),
        block([0, 6.4, 6.5], [8.6, 2.2, 0.35], 0.1),
        block([0, 2.4, 9.2], [8.6, 2.1, 0.35], 0.1),
      ],
      0.25,
    )
    .bend((d, p) => (d > 1 ? d : d + 0.24 * Math.sin(p[0] * 1.5 + noise(p[1] * 0.2, 2, 2) * 3)));
  const skulls = new Layer(bone);
  for (const s of [1, -1]) addSkull(skulls, turned([s * 14.2, 41.6, 4.4], FRONT - s * 0.2), 2.1, { open: 0.3 });
  for (const [x, y, z, turn, size] of [
    [-31, 6.2, 5.4, 0.5, 1.7],
    [-35.4, 6, 4.2, -0.3, 1.6],
    [29.6, 10.2, 3.6, -0.5, 1.7],
    [35.6, 6.1, 4.8, 0.35, 1.7],
    [32, 6, 6.2, -0.1, 1.55],
  ])
    addSkull(skulls, turned([x, y, z], FRONT + turn, 0, turn * 0.6), size, { jaw: size > 1.6 });
  const chains = new Layer(iron).add(
    both((s) => [
      ...slack([s * 17.4, 36, 1], [s * 38, 5.6, 2], 5, 1.15, 0.36),
      ...slack([s * 15.4, 55, -4], [s * 41, 34, -5], 7, 1.15, 0.36),
      ...slack([s * 41, 34, -5], [s * 41, 6, -5], 0, 1.15, 0.36),
    ]),
    0,
  );
  const parts = finish(
    [steps, seat, frame, trim, eye, red, skulls, chains],
    [
      [-44, -0.4, -9.6],
      [44, 99, 10.4],
    ],
    0.5,
  );
  return shrink(parts, 0.5);
}

/* ---------- börtöncella: rács egy boltíves fülke előtt ---------- */
export function buildCell() {
  const W = 17.6,
    H = 29;
  const arch = (x, y) => (y < H ? Math.abs(x) - W : Math.hypot(x, (y - H) * 1.3) - W);
  const wall = new Layer(stone([112, 110, 112]))
    .add({
      box: [
        [-W - 6, -0.4, -3.4],
        [W + 6, H + 20, 3.4],
      ],
      distance: ([x, y, z]) => Math.max(Math.abs(arch(x, y) - 2.2) - 2.3, -y - 0.2, Math.abs(z) - 2.8) * 0.8,
    })
    // a kövek közötti rések
    .bend((d, p) => {
      if (d > 1) return d;
      const k = p[1] < H ? p[1] / 6.4 : H / 6.4 + Math.atan2(p[1] - H, Math.abs(p[0])) * 3;
      return d + 0.55 * smooth(0.08, 0, Math.abs(k - Math.round(k)));
    })
    .add(block([0, 0.8, 0.4], [W + 5, 1.1, 3.2], 0.3), 0.1)
    .bend(chipped(12, 0.4, 0.5));
  const depth = new Layer(dark).add({
    box: [
      [-W - 1, 0, -3],
      [W + 1, H + 15, -2],
    ],
    distance: ([x, y, z]) => Math.max(arch(x, y) - 0.6, -y, Math.abs(z + 2.6) - 0.4) * 0.8,
  });
  const top = (x) => H + Math.sqrt(Math.max(0, W * W - x * x)) / 1.3;
  const bars = new Layer(iron)
    .add(
      range(9, (i) => {
        const x = (i - 4) * 4.05;
        // kettőt valaki szétfeszített
        const bent = i === 5 ? 1.5 : i === 6 ? -1.1 : 0;
        return bent
          ? tube(
              [
                [x, 1, 0.6],
                [x + bent * 0.5, 12, 0.7],
                [x + bent, 19, 0.9],
                [x + bent * 0.3, 27, 0.6],
                [x, top(x), 0.6],
              ],
              0.68,
            )
          : rod([x, 1, 0.6], [x, top(x) + 0.6, 0.6], 0.68);
      }),
    )
    .add(
      [9, 25, 37].map((y) => block([0, y, 0.7], [y < H ? W : W * 0.76, 0.95, 0.5], 0.15)),
      0.08,
    )
    .add(
      [9, 25, 37].map((y) =>
        rivets(
          range(9, (i) => [(i - 4) * 4.05, y, 1.5]).filter(([x]) => y < H || Math.abs(x) < W * 0.72),
          0.6,
        ),
      ),
      0.05,
    );
  const lock = new Layer(brass)
    .add([block([-10, 17, 1.7], [3.1, 3.8, 0.9], 0.3), ring([-10, 20.8, 1.9], 1.7, 0.42, 2)], 0.1)
    .cut([ball([-10, 17.6, 2.7], 0.8), block([-10, 16, 2.7], [0.32, 1.4, 0.8], 0.1)], 0.05);
  const inside = new Layer(bone);
  addSkull(inside, turned([8.4, 3.4, -0.6], FRONT + 0.5, 0, 0.3), 1.5);
  inside.add([limb([2, 1.8, -0.8], [6.2, 2.6, -1], 0.42), limb([3.4, 1.6, -0.2], [7.4, 1.9, 0.2], 0.4)], 0.05);
  const floor = new Layer(straw)
    .add(ball([2, 1.6, -0.9], [14, 1.7, 1.6]))
    .bend((d, p) => (d > 1 ? d : d - 0.5 * noise(p[0] * 2.6, p[1] * 2.2, p[2] * 1.4)));
  const shackles = new Layer(iron).add(
    [
      [-6.4, 38],
      [6, 35],
    ].map(([x, y]) => [
      ...slack([x, y, -1.4], [x + 0.4, y - 10, -1.2], 0, 0.8, 0.26),
      ring([x + 0.4, y - 12, -1.1], 1.5, 0.45, 2),
    ]),
    0,
  );
  return finish(
    [wall, depth, bars, lock, inside, floor, shackles],
    [
      [-23.4, -0.6, -3.8],
      [23.4, 48, 3.8],
    ],
    0.38,
  );
}

/* ---------- állatketrec: valami már szétfeszítette ---------- */
export function buildKennel() {
  const X = 21,
    Z = 6.4,
    TOP = 31;
  const cage = new Layer(iron)
    .add(
      [1.2, TOP].map((y) => [
        ...both((s) => block([0, y, s * Z], [X + 0.8, 1.05, 0.8], 0.2)),
        ...both((s) => block([s * X, y, 0], [0.8, 1.05, Z + 0.8], 0.2)),
      ]),
      0,
    )
    .add(
      both((s) => both((t) => block([s * X, TOP / 2, t * Z], [1, TOP / 2, 1], 0.2))),
      0.1,
    )
    .add(
      [
        block([0, 17, -Z], [X, 0.6, 0.4], 0.1),
        block([-14, 17, Z], [7, 0.6, 0.45], 0.1),
        block([15.6, 17, Z], [5.4, 0.6, 0.45], 0.1),
      ],
      0.05,
    )
    .add(
      range(11, (i) => {
        const x = (i - 5) * 3.8;
        return rod([x, 1, -Z], [x, TOP, -Z], 0.55);
      }),
      0.05,
    )
    // az elülső rudak: középen kihajlítva, egy eltörött
    .add(
      range(11, (i) => {
        const x = (i - 5) * 3.8,
          push = [0, 0, 0, 0, -3, -5.6, 5.4, 2.6, 0, 0, 0][i];
        if (i === 5)
          return tube(
            [
              [x, TOP, Z],
              [x - 1, 26, Z + 1],
              [x - 3.4, 21, Z + 3],
            ],
            0.6,
            0.45,
          );
        if (!push) return rod([x, 1, Z], [x, TOP, Z], 0.6);
        const out = Math.abs(push) * 0.4;
        return tube(
          [
            [x, 1, Z],
            [x + push * 0.6, 8, Z + out * 0.7],
            [x + push, 15, Z + out],
            [x + push * 0.6, 23, Z + out * 0.7],
            [x, TOP, Z],
          ],
          0.6,
        );
      }),
      0.05,
    )
    .add(
      range(7, (i) => rod([(i - 3) * 6, TOP, -Z], [(i - 3) * 6, TOP, Z], 0.5)),
      0.05,
    )
    .add(
      both((s) => both((t) => ball([s * X, TOP + 1.6, t * Z], 1.35))),
      0.2,
    );
  const ropes = new Layer(iron).add(
    [...slack([12, TOP - 1, 2], [13, 12, 3], 0, 1, 0.32), ring([13.1, 9.4, 3.2], 2.3, 0.55, 2)],
    0,
  );
  const sign = new Layer(timber([126, 96, 62], 0))
    .add(block([-14, 25, Z + 1.3], [5.6, 3.6, 0.55], 0.15))
    .bend(hewn(0, 4, 0.5));
  const paint = new Layer(() => ({ color: [122, 20, 14], material: WOOL })).add(
    [
      limb([-16.6, 23.6, Z + 1.9], [-11.4, 26.6, Z + 1.9], 0.42),
      limb([-16.6, 26.6, Z + 1.9], [-11.4, 23.6, Z + 1.9], 0.42),
    ],
    0.1,
  );
  const bed = new Layer(straw)
    .add([ball([-3, 2, 0], [16, 2.4, 5.4]), ball([10, 1.6, 3.4], [8, 1.6, 4.6])], 0.6)
    .bend((d, p) => (d > 1 ? d : d - 0.6 * noise(p[0] * 2.2, p[1] * 2.6, p[2] * 1.6)));
  const rest = new Layer(bone);
  addSkull(rest, turned([-9, 5, 3.4], FRONT + 0.4, 0, 0.4), 1.6);
  rest.add(
    [
      limb([-3, 4.4, 3], [3, 5, 2.4], 0.5),
      ball([-3.2, 4.5, 3], 0.8),
      ball([3.2, 5, 2.4], 0.85),
      ...range(4, (i) =>
        tube(
          [
            [5 + i * 1.7, 3.4, 0.6],
            [5.6 + i * 1.7, 6.6 - i * 0.3, 2.4],
            [6.2 + i * 1.7, 4.2, 4.4],
          ],
          0.34,
          0.2,
        ),
      ),
    ],
    0.15,
  );
  return finish(
    [cage, ropes, sign, paint, bed, rest],
    [
      [-23, -0.4, -8],
      [23, 34, 9.6],
    ],
    0.36,
  );
}

/* ---------- fegyverállvány ---------- */
export function buildRack() {
  const wood = new Layer(timber([104, 74, 46], 1))
    .add(
      both((s) => [block([s * 17.4, 18, -1.6], [1.6, 18, 1.8], 0.2), block([s * 17.4, 1.2, 0], [2.2, 1.3, 5], 0.3)]),
      0.1,
    )
    .bend(hewn(1, 5, 0.6));
  const shelf = new Layer(timber([118, 86, 54], 0))
    .add([
      block([0, 27, -1.4], [18.6, 1.5, 1.5], 0.2),
      block([0, 4.6, 0], [18.6, 1.2, 3.4], 0.2),
      block([0, 35.6, -1.2], [20, 1.2, 3], 0.2),
    ])
    .cut(
      range(5, (i) => rod([(i - 2) * 6.6, 25, 0.6], [(i - 2) * 6.6, 29, 0.6], 1.25)),
      0.1,
    )
    .bend(hewn(0, 5, 0.6));
  const guns = [-13.2, -6.6, 0, 6.6, 13.2].map((x, i) => ({ x, lean: (noise(i * 7, 1, 1) - 0.5) * 0.9 }));
  const metalwork = new Layer(steel).add(
    guns
      .filter((_, i) => i !== 3) // az egyik helye üres: valaki már elvitte
      .map(({ x, lean }) => [
        rod([x, 15, 1.4], [x + lean, 33.4, 0.4], 0.62),
        block([x, 15.6, 1.7], [0.9, 3.2, 1.1], 0.2),
        block([x, 13.4, 3.1], [0.5, 1.1, 1.2], 0.15),
        rod([x + lean * 0.9, 30.6, 0.5], [x + lean, 33.8, 0.4], 0.86, { round: 0.1 }),
        ball([x + lean, 32.8, 1.3], [0.24, 0.7, 0.3]),
      ]),
    0.15,
  );
  const stocks = new Layer(timber([96, 58, 34], 1)).add(
    guns
      .filter((_, i) => i !== 3)
      .map(({ x, lean }) => [
        limb([x, 13, 1.5], [x - lean * 0.4, 6.4, 1.2], 1.05, 1.9),
        limb([x, 18.4, 1.7], [x + lean * 0.6, 24.6, 1.1], 1.05, 0.85),
      ]),
    0.25,
  );
  const straps = new Layer(leather([74, 44, 28])).add(
    guns
      .filter((_, i) => i % 2 === 0)
      .map(({ x }) =>
        tube(
          [
            [x + 0.8, 24, 1.8],
            [x + 2.4, 17, 3],
            [x + 0.9, 8, 2.4],
          ],
          0.34,
        ),
      ),
    0.05,
  );
  const helmets = new Layer(metal([92, 92, 96], [180, 176, 166], 0.5))
    .add(
      [-11, 1.5].map((x) => [ball([x, 40, 0], [4.2, 4, 3.8]), rod([x, 37, 0.1], [x, 38.1, 0.1], 5.1, { round: 0.4 })]),
      0.3,
    )
    .cut(
      [-11, 1.5].map((x) => block([x, 34, 0], [7, 3, 7], 0.1)),
      0.05,
    )
    .add(
      [-11, 1.5].map((x) => block([x, 41.6, 0.4], [0.45, 2.9, 3.6], 0.3)),
      0.2,
    );
  const box = new Layer(metal([70, 78, 58], [150, 146, 120], 0.5))
    .add(block([12.4, 39.6, 0], [5, 2.9, 2.7], 0.25))
    .add([block([12.4, 42.6, 0], [5.3, 0.6, 3], 0.2), block([12.4, 41, 2.9], [1, 1.2, 0.4], 0.15)], 0.05)
    .bend((d, p) => (d > 1 ? d : d + 0.3 * smooth(0.25, 0, Math.abs(Math.abs(p[0] - 12.4) - 3))));
  return finish(
    [wood, shelf, metalwork, stocks, straps, helmets, box],
    [
      [-21.4, -0.4, -5.4],
      [21.4, 46, 5.8],
    ],
    0.34,
  );
}

/* ---------- a kincstár aranya ---------- */
export function buildHoard() {
  const gold = metal([150, 96, 26], [236, 190, 96], 0.55);
  const mound = (x, z) =>
    11.6 * Math.exp(-((x + 5) ** 2) / 120 - (z + 1) ** 2 / 36) + 6 * Math.exp(-((x - 13) ** 2) / 60 - z ** 2 / 30);
  const coins = new Layer(gold).add({
    box: [
      [-24, -0.4, -7],
      [24, 13, 7],
    ],
    distance: ([x, y, z]) => Math.max((y - mound(x, z)) * 0.62, -y - 0.1, (Math.hypot(x, z * 3.4) - 22.6) * 0.5),
  });
  // érmék a halom felszínén: lapos korongok, mind más szögben
  const coin = ([x, y, z], [nx, ny, nz], r = 1.75) => {
    const l = Math.hypot(nx, ny, nz) / 0.42;
    return rod([x, y, z], [x + nx / l, y + ny / l, z + nz / l], r, { round: 0.12 });
  };
  range(96, (i) => {
    const x = -20 + ((i * 7.37) % 41),
      z = -3 + ((i * 2.93) % 8.6),
      y = mound(x, z);
    if (y < 0.5) return;
    // a halom lejtése, kicsit megbillentve
    const slope = [mound(x - 0.5, z) - mound(x + 0.5, z), 1, mound(x, z - 0.5) - mound(x, z + 0.5)],
      tilt = (k) => 0.9 * (noise(i * 2.3, k, 9) - 0.5);
    coins.add(coin([x, y - 0.15, z], [slope[0] + tilt(4), 1, slope[2] + 0.25 + tilt(7)]), 0);
  });
  const chest = new Layer(timber([104, 66, 38], 0))
    .add([block([13, 7, -1.6], [8, 6, 4.6], 0.4)], 0)
    .cut(block([13, 11.4, -1.6], [6.9, 4, 3.6], 0.2), 0.1)
    // a fedele hátrahajlik
    .add(rod([5.2, 15.6, -6.4], [20.8, 15.6, -6.4], 4.2, { round: 0.3 }), 0)
    .cut(block([13, 17, -2.2], [9, 5.6, 3], 0.2), 0.1)
    .bend(hewn(0, 4, 0.4));
  const bands = new Layer(iron)
    .add([
      ...[6.6, 13, 19.4].map((x) => block([x, 7, 3.1], [0.8, 6.2, 0.45], 0.12)),
      block([13, 12.8, 3], [8.4, 0.6, 0.5], 0.12),
      block([13, 1.5, 3], [8.4, 0.6, 0.5], 0.12),
      block([13, 9.4, 3.8], [1.7, 1.9, 0.5], 0.2),
    ])
    .add(
      rivets(
        [6.6, 13, 19.4].flatMap((x) => [2.8, 6.4, 11.2].map((y) => [x, y, 3.6])),
        0.45,
      ),
      0.05,
    );
  const heap = new Layer(gold).add(ball([13, 11, -1.6], [6.6, 3.2, 3.6]));
  range(34, (i) => {
    const x = 13 + (noise(i * 4.1, 2, 6) * 1.5 - 0.75) * 7.4,
      z = -1.6 + (noise(i * 2.9, 5, 3) * 1.5 - 0.75) * 4,
      r = Math.min(1, Math.hypot((x - 13) / 6.6, (z + 1.6) / 3.6));
    const y = 11 + 3.2 * Math.sqrt(1 - r * r);
    heap.add(coin([x, y - 0.1, z], [(x - 13) * 0.14, 1, 0.5 + 0.6 * noise(i, 3, 3)], 1.6), 0);
  });
  // serleg, korona, gyűrűk, ékkövek
  const cups = new Layer(gold)
    .add(
      [
        rod([-14.6, 5, 3], [-14.8, 5.8, 3], 1.7, { round: 0.2 }),
        limb([-14.8, 5.6, 3], [-15.3, 9, 3], 0.42),
        limb([-15.3, 9.4, 3], [-15.8, 12.4, 3], 1.5, 2.1),
      ],
      0.3,
    )
    .cut(limb([-15.7, 11.6, 3], [-16.2, 14.4, 3], 1.4, 1.9), 0.1);
  const crown = new Layer(gold)
    .add(rod([-4.6, 11.4, 0.4], [-4.2, 13.4, 0.6], 3.7, { round: 0.2 }), 0)
    .cut(rod([-4.8, 10.6, 0.4], [-4, 15, 0.6], 3.1), 0.05)
    .add(
      around(7, (a) =>
        limb(
          [-4.3 + Math.cos(a) * 3.4, 13, 0.6 + Math.sin(a) * 3.4],
          [-4 + Math.cos(a) * 3.9, 16, 0.7 + Math.sin(a) * 3.9],
          0.7,
          0.15,
        ),
      ),
      0.15,
    )
    .add([ring([5.2, 5.2, 4.6], 1.1, 0.34, 0), ring([-9, 7.4, 4], 1, 0.3, 1)], 0);
  const gem = (color) => (p, n, light) => ({
    color: shade(color, 0.25 + 0.5 * light + 0.3 * Math.max(0, n[1])),
    material: GLOW,
  });
  const rubies = new Layer(gem([206, 26, 30])).add(
    [
      ball([-3.6, 12.6, 4.3], [0.8, 0.8, 0.5]),
      ball([-9.6, 8, 3.6], [1.1, 0.9, 1]),
      ball([2.4, 7, 4.2], [0.9, 0.8, 0.9]),
    ],
    0,
  );
  const jades = new Layer(gem([40, 176, 110])).add(
    [ball([-6.8, 12.8, 3.6], [0.7, 0.7, 0.5]), ball([-18, 3, 3.4], [1, 0.9, 1]), ball([6.8, 3.6, 5], [0.9, 0.8, 0.8])],
    0,
  );
  return finish(
    [coins, chest, bands, heap, cups, crown, rubies, jades],
    [
      [-23.4, -0.3, -11],
      [23.4, 20.4, 7],
    ],
    0.32,
  );
}
