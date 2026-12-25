// Díszletek a mocsaras erdőhöz: fatörzs, tuskó, gombák, páfrány, nád, totem, lámpás.
import { mix, shade, smooth } from '../human.js';
import { around, both, finish, range } from '../kit.js';
import { iron } from '../props.js';
import { Layer } from '../sculpt.js';
import { ball, block, chain, clouds, curve, limb, noise, ring, rod, tube } from '../shapes.js';
import { hewn, timber } from '../structures.js';

const GLOW = 4,
  WOOD = 6,
  LEAF = 1,
  SMOOTH = 15;

// kéreg: hosszanti barázdák, a mélyük sötét, felfelé néző részein moha
const bark =
  (base = [104, 84, 62], moss = 0.7) =>
  (p, n, light, layer, edge) => {
    let c = shade(base, 0.7 + 0.6 * noise(p[0] * 0.8, p[1] * 0.16, p[2] * 0.8));
    c = mix(c, [152, 132, 104], 0.5 * smooth(0.08, 0.34, edge));
    const grows = clouds(p[0] * 0.22 + 4, p[1] * 0.16, p[2] * 0.22) + 0.3 * n[1] - 0.12 * n[0];
    c = mix(c, [78, 98, 40], moss * smooth(0.5, 0.68, grows));
    return { color: shade(c, 0.24 + 0.84 * light), material: WOOD };
  };
const barked =
  (seed, amount = 1, cx = 0, cz = 0) =>
  (d, p) => {
    if (d > 1.6) return d;
    const a = Math.atan2(p[2] - cz, p[0] - cx),
      twist = a * 3.2 + p[1] * 0.02 + noise(p[1] * 0.09, a, seed) * 2.4;
    const ridge = Math.abs(noise(twist * 1.9 + seed * 9, p[1] * 0.11, seed) - 0.5) * 2,
      plates = noise(p[0] * 0.9, p[1] * 0.42, p[2] * 0.9 + seed);
    return d + amount * (0.95 * smooth(0.34, 0, ridge) + 0.5 * (plates - 0.5));
  };

// kalapos gomba: [talp], [kalap közepe], sugár
const CAP = [70, 236, 196];
const capPaint =
  (color = CAP) =>
  (p, n) => {
    // felülről tompább, alul a lemezek közt izzik; pöttyökkel
    const dots = smooth(0.62, 0.7, noise(p[0] * 1.3, p[1] * 1.3, p[2] * 1.3)),
      v = n[1] > 0.05 ? 0.2 + 0.26 * (1 - n[1]) + 0.5 * dots : 0.95;
    return { color: shade(color, v), material: GLOW };
  };
const stemPaint = (p, n, light) => ({ color: shade([186, 196, 170], 0.3 + 0.75 * light), material: SMOOTH });
function mushroom(stems, caps, foot, top, r) {
  stems.add(
    tube(
      [foot, [(foot[0] * 2 + top[0]) / 3 + (foot[2] - 1) * 0.12, (foot[1] + top[1]) / 2, (foot[2] + top[2]) / 2], top],
      r * 0.24,
      r * 0.17,
    ),
    0.25,
  );
  caps.add(
    {
      box: [top.map((v) => v - r * 1.2), top.map((v) => v + r * 1.2)],
      k: 0,
      distance([x, y, z]) {
        const q = Math.hypot(x - top[0], z - top[2]) / r,
          h = (y - top[1]) / r;
        const dome = Math.hypot(q, Math.max(0, h) / 0.72) - 1,
          under = -0.1 - 0.22 * (1 - q * q) - h - 0.16 * Math.max(0, q - 0.7);
        return Math.max(dome, under - 0.02 + 0.16 * (1 - q)) * r * 0.62;
      },
    },
    0,
  );
}

export function buildTrunk() {
  const wood = new Layer(bark()).add(
    tube(
      [
        [0.4, -1, -1],
        [0, 12, -0.6],
        [-1, 26, 0],
        [0.6, 40, -0.4],
        [0.2, 50, -0.8],
      ],
      8.6,
      7.6,
    ),
    2,
  );
  // szétfutó, kanyargó gyökerek
  for (const [a, l, h] of [
    [0.25, 16, 9],
    [1.1, 10.4, 12],
    [2.1, 10, 9],
    [2.95, 16.4, 11],
    [4.2, 9, 7],
    [5.2, 9, 8],
  ]) {
    const x = Math.cos(a),
      z = Math.sin(a) * 0.62;
    wood.add(
      tube(
        [
          [x * 5, h + 3, z * 5],
          [x * 8.2, h * 0.5, z * 8.2],
          [x * l * 0.8 + z * 1.4, 1.4, z * l * 0.8],
          [x * l, -0.9, z * l],
        ],
        3.3,
        1.1,
      ),
      2.4,
    );
  }
  // letört ágcsonkok, odú
  wood
    .add(
      tube(
        [
          [5, 32, 1],
          [10.4, 36, 2],
          [14.6, 41.6, 1.6],
        ],
        2.6,
        1.3,
      ),
      1.6,
    )
    .add(
      tube(
        [
          [-5, 37, 0],
          [-10.6, 39.4, 1],
          [-13.6, 45, 0],
          [-15.4, 50, 0],
        ],
        2.4,
        1.2,
      ),
      1.6,
    )
    .add(ring([-1.6, 24.6, 6.7], 2.8, 1, 2), 0.9)
    .cut(ball([-1.6, 24.6, 7.4], [2.4, 3.3, 3.4]), 0.8)
    .bend(barked(3, 1.05, 0, -0.5));
  const stems = new Layer(stemPaint),
    caps = new Layer(capPaint());
  // polcgombák a törzs oldalán
  const shelves = [
    [6.4, 13.6, 4.6, 2.9],
    [7.2, 17.2, 3.4, 2.2],
    [5.8, 20, 5, 1.7],
    [-6.6, 30.6, 4, 2.5],
    [-5.6, 33.6, 4.8, 1.8],
  ];
  for (const [x, y, z, r] of shelves)
    caps.add({
      box: [
        [x - r * 1.3, y - r * 0.6, z - r * 1.3],
        [x + r * 1.3, y + r * 0.6, z + r * 1.3],
      ],
      k: 0,
      distance: (p) => {
        const q = Math.hypot(p[0] - x, p[2] - z) / r,
          h = p[1] - y;
        return (
          Math.max(
            (q - 1 + 0.12 * Math.sin(Math.atan2(p[2] - z, p[0] - x) * 5)) * r,
            Math.abs(h - 0.35 * (1 - q)) - 0.5 + 0.28 * q,
          ) * 0.75
        );
      },
    });
  mushroom(stems, caps, [-9.4, 1.6, 5.4], [-9.8, 6.2, 6], 2.1);
  mushroom(stems, caps, [-11.8, 0.4, 5], [-12.8, 3.6, 5.6], 1.4);
  return finish(
    [wood, stems, caps],
    [
      [-19, -1, -10.4],
      [18, 49, 11.6],
    ],
    0.42,
  );
}

export function buildStump() {
  const wood = new Layer((p, n, light, layer, edge) => {
    if (n[1] > 0.62 && p[1] > 8.4 && Math.hypot(p[0], p[2]) < 6.4) {
      const r = Math.hypot(p[0] + 0.6, p[2] * 1.05) + 0.5 * noise(p[0] * 0.5, p[2] * 0.5, 2);
      const c = shade([188, 150, 104], 0.78 + 0.24 * Math.sin(r * 5.4));
      return { color: shade(mix(c, [92, 64, 40], smooth(5, 6.4, r)), 0.35 + 0.7 * light), material: WOOD };
    }
    return bark([112, 88, 62], 0.75)(p, n, light, layer, edge);
  })
    .add(rod([0, -1, 0], [0, 10, 0], 6.4, { round: 0.6 }))
    .add(
      around(
        7,
        (a, i) => {
          const l = 9 + 4 * noise(i, 4, 1);
          return tube(
            [
              [Math.cos(a) * 4.6, 5.4, Math.sin(a) * 4],
              [Math.cos(a) * 7, 2.2, Math.sin(a) * 5.8],
              [Math.cos(a) * l, -0.9, Math.sin(a) * l * 0.66],
            ],
            2.3,
            0.9,
          );
        },
        0.3,
      ),
      1.8,
    )
    // ferde vágás és egy letört szilánk
    .bend((d, p) => Math.max(d, p[1] - 9.4 - p[0] * 0.14))
    .add(limb([-4.6, 7, -2.4], [-5.4, 13.6, -2.8], 1.3, 0.2), 0.7)
    .bend(barked(8, 0.8));
  const stems = new Layer(stemPaint),
    caps = new Layer(capPaint());
  mushroom(stems, caps, [3.4, 9.6, 1.6], [4, 14, 2.2], 2.2);
  mushroom(stems, caps, [1.2, 9.2, 3], [0.6, 12, 3.8], 1.5);
  mushroom(stems, caps, [8.4, 1.4, 4.4], [9.4, 5.2, 5], 1.7);
  return finish(
    [wood, stems, caps],
    [
      [-13.6, -0.8, -9.4],
      [13.6, 16.8, 9.6],
    ],
    0.34,
  );
}

export function buildShrooms() {
  const stems = new Layer(stemPaint),
    caps = new Layer(capPaint());
  for (const [x, z, h, r, lean] of [
    [0, 0, 15.4, 4.6, 0.6],
    [-6.2, 1, 10.4, 3.4, -1.4],
    [6, -1, 11.4, 3.1, 1.6],
    [-2.4, 3.6, 6.6, 2.3, -0.4],
    [3.4, 3.8, 5, 1.8, 0.8],
    [-9.8, 2.6, 4.8, 1.7, -1.2],
    [9.6, 2.4, 4.2, 1.5, 1],
  ])
    mushroom(stems, caps, [x, -0.6, z], [x + lean, h, z + 0.4], r);
  // gallér a száron
  stems.add([ring([0.3, 10.4, 0.1], 0.95, 0.32), ring([-7.2, 7, 1.2], 0.75, 0.26)], 0.2);
  const soil = new Layer(bark([70, 60, 42], 1))
    .add([ball([0, -0.6, 0.6], [11, 2, 5]), ball([-6, -0.4, 1.6], [6, 1.7, 4]), ball([6, -0.5, 0.6], [6, 1.6, 4])], 1)
    .bend((d, p) => d + (clouds(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7) - 0.5) * 1.1);
  return finish(
    [stems, caps, soil],
    [
      [-13, -1.2, -5.6],
      [13, 20.4, 7.4],
    ],
    0.27,
  );
}

export function buildFern() {
  const green = (p, n, light, layer, edge) => {
    const r = Math.hypot(p[0], p[2]) / 14;
    const c = mix(mix([44, 74, 30], [104, 140, 52], smooth(0.2, 1, r)), [150, 166, 80], 0.5 * smooth(0.1, 0.3, edge));
    return { color: shade(c, (0.34 + 0.75 * light) * (0.8 + 0.4 * noise(p[0], p[1], p[2]))), material: LEAF };
  };
  const leaves = new Layer(green);
  around(11, (a, i) => {
    const l = 10 + 5 * noise(i * 3, 2, 2),
      up = 8.5 + 6 * noise(i * 5, 1, 7),
      cx = Math.cos(a),
      cz = Math.sin(a) * 0.62;
    const path = curve(
      [
        [0, 0, 0],
        [cx * l * 0.3, up * 0.78, cz * l * 0.3],
        [cx * l * 0.72, up, cz * l * 0.72],
        [cx * l * 1.06, up * 0.66, cz * l * 1.06],
      ],
      5,
    );
    leaves.add(
      chain(
        path,
        path.map((_, k) => 0.42 - 0.018 * k),
      ),
      0.1,
    );
    for (let k = 3; k < path.length; k++) {
      const p = path[k],
        q = path[k - 1],
        t = k / (path.length - 1),
        d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]],
        m = Math.hypot(...d) || 1,
        w = 3.6 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.82)) + 0.5;
      for (const s of [1, -1]) {
        // a levélkék a szár két oldalán, kissé lefelé
        const side = [(-d[2] / m) * s, -0.24, (d[0] / m) * s],
          n = Math.hypot(...side) || 1;
        leaves.add(
          limb(
            p,
            [
              p[0] + (side[0] / n) * w + (d[0] / m) * w * 0.45,
              p[1] + (side[1] / n) * w + (d[1] / m) * w * 0.3,
              p[2] + (side[2] / n) * w + (d[2] / m) * w * 0.45,
            ],
            0.46,
            0.12,
          ),
          0.06,
        );
      }
    }
  });
  leaves.add(ball([0, 0.2, 0], [2.4, 1.4, 1.9]), 0.8);
  // kipödörödő hajtások
  leaves.add(
    [
      [1.4, 1.6, 9],
      [-2, 1.2, 7.4],
    ].map(([x, z, h]) =>
      tube(
        [
          [x * 0.4, 0, z],
          [x, h * 0.6, z],
          [x * 1.2, h, z],
          [x * 1.2 + 1.6, h + 0.6, z],
          [x * 1.2 + 1.8, h - 1, z],
          [x * 1.2 + 0.9, h - 0.9, z],
        ],
        0.5,
        0.32,
      ),
    ),
    0.1,
  );
  return finish(
    [leaves],
    [
      [-18, -0.8, -12],
      [18, 16, 12],
    ],
    0.27,
  );
}

export function buildReeds() {
  const stalk = new Layer((p, n, light) => ({
    color: shade(
      mix([74, 86, 38], [156, 150, 82], smooth(4, 22, p[1])),
      (0.4 + 0.7 * light) * (0.8 + 0.4 * noise(p[0] * 2, p[1] * 0.3, p[2] * 2)),
    ),
    material: LEAF,
  }));
  const heads = new Layer((p, n, light) => ({
    color: shade([112, 68, 38], (0.4 + 0.75 * light) * (0.8 + 0.4 * noise(p[0] * 3, p[1] * 3, p[2] * 3))),
    material: LEAF,
  }));
  range(17, (i) => {
    const h = (k) => noise(i * 3.7, k * 5.3, 9),
      x = -9 + (i / 16) * 18,
      z = (h(1) - 0.5) * 8,
      tall = 13 + 14 * h(2),
      lean = (h(3) - 0.5) * 7 + x * 0.12;
    const tip = [x + lean, tall, z];
    stalk.add(
      tube(
        [[x, -0.6, z], [x + lean * 0.25, tall * 0.5, z], i % 3 ? [x + lean * 1.5, tall * 0.94, z] : tip],
        0.44,
        i % 3 ? 0.1 : 0.26,
      ),
      0,
    );
    if (i % 3) return;
    heads.add(
      [
        limb([tip[0] - lean * 0.06, tall - 1.2, z], [tip[0] + lean * 0.05, tall + 2.8, z], 0.95),
        limb([tip[0], tall + 3, z], [tip[0] + lean * 0.12, tall + 6, z], 0.25, 0.1),
      ],
      0.1,
    );
  });
  // széles, megtört levelek
  range(9, (i) => {
    const h = (k) => noise(i * 4.1, k * 3.3, 21),
      x = -8 + i * 2,
      z = 1 + h(1) * 3,
      d = h(2) > 0.5 ? 1 : -1,
      t = 9 + 8 * h(3);
    stalk.add(
      tube(
        [
          [x, -0.5, z],
          [x + d * 1.6, t * 0.75, z],
          [x + d * 5, t, z + 0.6],
          [x + d * 8.4, t * 0.62, z + 1],
        ],
        0.55,
        0.1,
      ),
      0,
    );
  });
  const mud = new Layer(bark([66, 58, 42], 0.9))
    .add(ball([0, -1, 0], [11, 2, 5.6]))
    .bend((d, p) => d + (clouds(p[0] * 0.6, 1, p[2] * 0.6) - 0.5));
  return finish(
    [stalk, heads, mud],
    [
      [-16.4, -1.2, -6.4],
      [16.4, 34.4, 6.8],
    ],
    0.27,
  );
}

// három egymásra faragott arc: bagoly, medve, béka
export function buildTotem() {
  const wood = timber([142, 104, 68], 1);
  const paints = [
    [
      [196, 74, 40],
      [28, 36.4],
    ],
    [
      [62, 142, 126],
      [14.4, 27.4],
    ],
    [
      [206, 152, 62],
      [2.6, 13.6],
    ],
  ];
  const marks = new Map(); // festett részek középpontjai
  const spot = (at, r, color) => marks.set(at, [r, color]);
  const body = new Layer((p, n, light, layer, edge) => {
    const c = wood(p, n, light, layer, edge);
    for (const [at, [r, color]] of marks) {
      const d = Math.hypot(p[0] - at[0], p[1] - at[1], (p[2] - at[2]) * 0.6);
      if (d < r)
        return {
          ...c,
          color: mix(
            c.color,
            shade(color, 0.35 + 0.75 * light),
            0.85 * smooth(0.28, 0.4, noise(p[0] * 1.3, p[1] * 1.3, p[2] * 1.3)) * smooth(r, r - 0.25, d),
          ),
        };
    }
    const band = paints.find(([, [a, b]]) => Math.abs(p[1] - a) < 0.8 || Math.abs(p[1] - b) < 0.6);
    return band
      ? {
          ...c,
          color: mix(c.color, shade(band[0], 0.35 + 0.75 * light), 0.6 * smooth(0.3, 0.45, noise(p[0], p[1], p[2]))),
        }
      : c;
  });
  body.add([rod([0, -1, 0], [0, 38, 0], 5, { round: 0.6 })]);
  // béka: széles száj, kidülledő szemek
  body.add([ball([0, 8, 2.4], [6, 5.4, 4.4]), ...both((s) => ball([s * 3.2, 11.6, 4.6], 1.9))], 0.6).cut(
    tube(
      [
        [-5, 6.8, 5],
        [-2, 5.4, 6.8],
        [2, 5.4, 6.8],
        [5, 6.8, 5],
      ],
      0.6,
    ),
    0.2,
  );
  both((s) => spot([s * 3.2, 11.8, 6.4], 1.2, [236, 206, 130]));
  // medve: orr, fülek, agyarak
  body
    .add(
      [
        ball([0, 21.4, 2], [5.6, 5.8, 4.4]),
        ball([0, 19.4, 5.8], [2.5, 2, 2.6]),
        ...both((s) => ball([s * 4.6, 26, 1.6], [1.6, 1.8, 1.1])),
      ],
      0.6,
    )
    .add(ball([0, 20.6, 8], [1.1, 0.8, 0.6]), 0.1)
    .cut([block([0, 16.6, 6.4], [2.8, 1, 2], 0.4), ...both((s) => ball([s * 2.4, 23, 6], [1, 0.8, 1.2]))], 0.25);
  both((s) => spot([s * 2.4, 24.6, 5], 1.3, [196, 74, 40]));
  // bagoly: csőr, gyűrűs szemek, szemöldöktollak
  body
    .add(
      [
        ball([0, 33, 1.6], [5.4, 5.2, 4]),
        ...both((s) => ring([s * 2.3, 33.8, 5], 1.6, 0.55, 2)),
        limb([0, 33.4, 5.4], [0, 30.4, 7], 1, 0.3),
        ...both((s) =>
          chain(
            [
              [s * 0.8, 35.6, 5.2],
              [s * 3.6, 37.2, 4.4],
              [s * 6.2, 40.4, 2.4],
            ],
            [0.8, 0.95, 0.2],
          ),
        ),
      ],
      0.35,
    )
    .cut(
      both((s) => ball([s * 2.3, 33.8, 5.6], [0.9, 0.9, 1.2])),
      0.15,
    );
  both((s) => spot([s * 2.3, 33.8, 5.4], 2.3, [236, 206, 130]));
  // szárnyak oldalt
  const wings = new Layer((p, n, light, layer, edge) => {
    const c = wood(p, n, light, layer, edge),
      row = Math.floor((Math.abs(p[0]) - 4) / 2.4);
    return {
      ...c,
      color: mix(
        c.color,
        shade(
          [
            [62, 142, 126],
            [206, 152, 62],
            [196, 74, 40],
          ][((row % 3) + 3) % 3],
          0.35 + 0.75 * light,
        ),
        0.6 * smooth(0.35, 0.5, noise(p[0] * 0.9, p[1] * 0.9, 3)),
      ),
    };
  }).add(
    both((s) =>
      range(5, (i) =>
        limb([s * (4 + i * 1.4), 30.4 - i * 0.2, -0.6], [s * (6.6 + i * 2.5), 27.4 - 6 + i * 1.9, -0.8], 1, 0.75),
      ),
    ),
    0.12,
  );
  wings.bend((d, p) => Math.max(d, Math.abs(p[2] + 0.7) - 0.75));
  body.bend(hewn(1, 5, 0.6));
  const teeth = new Layer((p, n, light) => ({
    color: shade([226, 214, 184], 0.4 + 0.65 * light),
    material: SMOOTH,
  })).add(
    [
      ...both((s) => limb([s * 1.8, 17.6, 6.2], [s * 1.7, 15.6, 6.8], 0.5, 0.15)),
      ...range(5, (i) =>
        limb(
          [-3.2 + i * 1.6, 7, 6.4 - Math.abs(i - 2) * 0.4],
          [-3.2 + i * 1.6, 6, 6.6 - Math.abs(i - 2) * 0.4],
          0.38,
          0.15,
        ),
      ),
    ],
    0,
  );
  return finish(
    [body, wings, teeth],
    [
      [-18, -0.8, -6],
      [18, 41, 9.4],
    ],
    0.34,
  );
}

// indán lógó, vesszőből font lámpás, benne szentjánosbogarak; y = 0 a mennyezet
export function buildLampion() {
  const vine = new Layer(bark([92, 78, 48], 0.6)).add(
    [
      tube(
        [
          [0, 1, 0],
          [0.7, -4, 0.3],
          [-0.5, -8, -0.2],
          [0, -12.4, 0],
        ],
        0.75,
        0.6,
      ),
      tube(
        [
          [0.6, 1, 0],
          [-0.6, -5, 0.4],
          [0.7, -9.4, 0.2],
          [0, -12.4, 0],
        ],
        0.45,
        0.4,
      ),
    ],
    0.2,
  );
  const R = (y) => 4.7 * Math.sqrt(Math.max(0, 1 - ((y + 18.4) / 6.6) ** 2)) + 0.2;
  const wicker = new Layer(timber([150, 116, 70], 1))
    .add(
      around(10, (a) =>
        range(8, (i) => {
          const at = (t) => {
            const y = -12.4 - 12 * t;
            return [Math.cos(a) * R(y), y, Math.sin(a) * R(y)];
          };
          return limb(at(i / 8), at((i + 1) / 8), 0.34);
        }),
      ),
      0.1,
    )
    .add(
      [-14.4, -18.4, -22.2].map((y) => ring([0, y, 0], R(y), 0.42)),
      0.15,
    )
    .add(
      [
        rod([0, -12.9, 0], [0, -11.6, 0], 1.6, { round: 0.3 }),
        rod([0, -25.2, 0], [0, -24.2, 0], 1.5, { round: 0.3 }),
        limb([0, -25, 0], [0, -28.4, 0], 0.4, 0.1),
      ],
      0.2,
    );
  const light = new Layer((p) => {
    const v = clouds(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8);
    return { color: mix([150, 190, 60], [255, 246, 160], smooth(0.4, 0.66, v)), material: GLOW };
  }).add(ball([0, -18.6, 0], [3.2, 4.4, 3.2]));
  const leaves = new Layer((p, n, l) => ({ color: shade([78, 104, 40], 0.4 + 0.8 * l), material: LEAF })).add(
    [
      [1.4, -5, 1],
      [-1.4, -8, 0.6],
      [1.3, -11, 1.2],
      [-1.6, -2.4, 0.4],
    ].map(([x, y, z]) => ball([x * 1.6, y - 0.8, z], [1.7, 0.75, 0.35], { tilt: x > 0 ? -0.6 : 0.6 })),
    0,
  );
  return finish(
    [vine, wicker, light, leaves],
    [
      [-6.2, -29, -6],
      [6.2, 0.6, 6],
    ],
    0.24,
  );
}

// kötélhíd darabja háttérnek: két cölöp között
export function buildRopeRail() {
  const posts = new Layer(timber([122, 92, 60], 1))
    .add(both((s) => [limb([s * 20, -1, 0], [s * 20.6, 15.4, 0.3], 1.35, 1.2)]))
    .bend(hewn(1, 6, 0.6));
  const rope = new Layer((p, n, light) => ({
    color: shade([168, 140, 92], (0.36 + 0.75 * light) * (0.75 + 0.35 * Math.sin((p[0] + p[1]) * 5))),
    material: LEAF,
  }))
    .add(
      [13.4, 7.6].map((y) =>
        tube(
          [
            [-20.4, y, 0.6],
            [-10, y - 2.6, 1],
            [0, y - 3.4, 0.7],
            [10, y - 2.6, 1],
            [20.4, y, 0.6],
          ],
          0.5,
        ),
      ),
    )
    .add(
      both((s) =>
        [13.4, 7.6].flatMap((y) => [ring([s * 20.4, y, 0.2], 1.45, 0.42), ring([s * 20.4, y - 0.8, 0.2], 1.45, 0.42)]),
      ),
      0.1,
    )
    .add(
      both((s) =>
        tube(
          [
            [s * 20.6, 12.6, 1.8],
            [s * 21, 9.4, 2.2],
            [s * 20.4, 6.2, 2],
          ],
          0.36,
          0.22,
        ),
      ),
    );
  const caps = new Layer(iron).add(
    both((s) => rod([s * 20.58, 14.8, 0.3], [s * 20.64, 16, 0.3], 1.6, { round: 0.3, frame: undefined })),
  );
  return finish(
    [posts, rope, caps],
    [
      [-23, -0.8, -2.4],
      [23, 16.8, 3.4],
    ],
    0.3,
  );
}
