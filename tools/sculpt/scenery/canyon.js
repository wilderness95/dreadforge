// Díszletek a sivatagi kanyonhoz: kaktusz, óriás bordák, szörnykoponya, sátor, tűzkosár, rom, száraz fa, edények.
import { mix, shade, smooth } from '../human.js';
import { around, both, finish, range } from '../kit.js';
import { bone, embers, iron, turned } from '../props.js';
import { Layer } from '../sculpt.js';
import { ball, block, chain, clouds, limb, noise, ring, rod, tube } from '../shapes.js';
import { chipped, hewn, stone, timber } from '../structures.js';

const SMOOTH = 15,
  LEAF = 1;
const sand = [186, 134, 84];
// ami a földhöz közel van, azt belepi a homok
const dusty =
  (paint, height = 5, amount = 0.6) =>
  (p, n, light, layer, edge) => {
    const c = paint(p, n, light, layer, edge);
    return {
      ...c,
      color: mix(
        c.color,
        shade(sand, 0.3 + 0.75 * light),
        amount * smooth(height, 0, p[1] + 2 * noise(p[0] * 0.5, p[2] * 0.5, 1)) + 0.25 * smooth(0.6, 1, n[1]),
      ),
    };
  };
const heap = (rx, rz, h = 2) =>
  new Layer((p, n, light) => ({
    color: shade(sand, (0.3 + 0.75 * light) * (0.85 + 0.3 * noise(p[0] * 0.8, p[1], p[2] * 0.8))),
    material: LEAF,
  }))
    .add(ball([0, -0.8, 0], [rx, h, rz]))
    .bend((d, p) =>
      d > 1 ? d : d + (clouds(p[0] * 0.25, 1, p[2] * 0.25) - 0.5) * 1.4 + 0.12 * Math.sin(p[0] * 2.2 + p[2]),
    );

export function buildCactus() {
  const arms = [
    [
      [
        [0, -1, 0],
        [0.4, 10, 0],
        [-0.2, 22, 0],
        [0, 32.6, 0],
      ],
      3.7,
      3.2,
      12,
    ],
    [
      [
        [2, 13, 0.4],
        [7, 13.6, 1.2],
        [9.4, 17, 1.2],
        [9.6, 25.6, 1],
      ],
      2.3,
      2.1,
      9,
    ],
    [
      [
        [-2, 9.4, 0],
        [-6.6, 10, 0.6],
        [-8.8, 13, 0.6],
        [-9, 19.4, 0.4],
      ],
      2.1,
      1.9,
      9,
    ],
    [
      [
        [-1, 23, 0.6],
        [-4.4, 23.6, 2],
        [-5.8, 25.6, 2.2],
        [-5.9, 29.4, 2.2],
      ],
      1.5,
      1.4,
      8,
    ],
  ];
  const flesh = new Layer(
    dusty((p, n, light, layer, edge) => {
      const c = mix([82, 104, 62], [166, 168, 104], 0.7 * smooth(0.05, 0.28, edge));
      return {
        color: shade(
          mix(c, [126, 104, 66], 0.6 * smooth(0.56, 0.7, clouds(p[0] * 0.4, p[1] * 0.3, p[2] * 0.4))),
          0.3 + 0.8 * light,
        ),
        material: SMOOTH,
      };
    }),
  );
  const needles = new Layer((p, n, light) => ({ color: shade([234, 220, 176], 0.55 + 0.5 * light), material: SMOOTH }));
  const scars = [];
  for (const [path, a, b, ribs] of arms) {
    const parts = tube(path, a, b, {}, 5);
    // bordázott test: a sugár a szög szerint hullámzik
    for (const part of parts) {
      const from = part.box[0].map((v, i) => (v + part.box[1][i]) / 2);
      flesh.add(
        {
          ...part,
          distance(p) {
            const d = part.distance(p),
              ang = Math.atan2(p[2] - from[2], p[0] - from[0]);
            return d > 2 ? d : d + 0.42 * (1 - Math.abs(Math.cos((ang * ribs) / 2))) - 0.1;
          },
        },
        0.5,
      );
    }
    parts.forEach((part, k) => {
      if (k % 2) return;
      const c = part.box[0].map((v, i) => (v + part.box[1][i]) / 2);
      for (let i = 0; i < ribs; i++) {
        const t = ((i + 0.0) / ribs) * Math.PI * 2;
        if (Math.sin(t) < -0.35) continue;
        const r = a + 0.05;
        const at = [c[0] + Math.cos(t) * r, c[1], c[2] + Math.sin(t) * r];
        for (const q of [-0.5, 0.5])
          needles.add(
            limb(at, [at[0] + Math.cos(t + q) * 1.1, at[1] + q * 1.2, at[2] + Math.sin(t + q) * 1.1], 0.17, 0.06),
            0,
          );
      }
    });
    scars.push(path.at(-1));
  }
  const bloom = new Layer((p, n, light) => ({ color: shade([222, 70, 92], 0.5 + 0.6 * light), material: LEAF }));
  for (const [x, y, z] of scars.slice(0, 3))
    bloom.add(
      around(6, (a) => ball([x + Math.cos(a) * 1.1, y + 3 - (x ? 1 : 0), z + Math.sin(a) * 1.1], [0.7, 1, 0.7])),
      0.1,
    );
  return finish(
    [flesh, needles, bloom, heap(8, 6)],
    [
      [-12.6, -0.8, -6],
      [13.2, 37.6, 6.6],
    ],
    0.3,
  );
}

// félig betemetett óriás bordakosara
export function buildRibs() {
  const bones = new Layer(dusty(bone, 9, 0.75));
  range(6, (i) => {
    const x = -22 + i * 8.8,
      h = [30, 38, 41, 39, 34, 25][i],
      lean = (i - 2.5) * 1.2;
    for (const s of [1, -1]) {
      const broken = (i === 4 && s > 0) || (i === 0 && s < 0);
      const path = [
        [x, h - 4, -7 + s * 1],
        [x + lean * 0.4, h, -7 + s * 5.4 + 4],
        [x + lean, h * 0.72, 1 + s * 9],
        [x + lean * 1.3, h * 0.34, 1 + s * 9.4],
        [x + lean * 1.1, -1, 1 + s * 7],
      ];
      bones.add(tube(broken ? path.slice(0, 3) : path, 1.35, broken ? 1.1 : 0.85), 0.25);
    }
    bones.add(
      [ball([x, h - 2.6, -7], [3, 2.4, 2.3]), limb([x, h - 1, -7.4], [x - 1.2, h + 4.6, -8.6], 1.2, 0.35)],
      0.8,
    );
    if (i < 5) {
      const h2 = [30, 38, 41, 39, 34, 25][i + 1];
      bones.add(limb([x, h - 2.6, -7], [x + 8.8, h2 - 2.6, -7], 1.5), 0.5);
    }
  });
  bones.bend((d, p) => (d > 1 ? d : d + 0.34 * (clouds(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5) - 0.5)));
  return finish(
    [bones, heap(29, 9, 2.6)],
    [
      [-28, -0.8, -10.4],
      [28, 46, 12],
    ],
    0.42,
  );
}

// szarvas szörny koponyája, a homokban fekszik; jobbra néz
export function buildSkull() {
  const skull = new Layer(dusty(bone, 5, 0.7))
    .add(
      [ball([-4, 9.4, 0], [6.6, 5.8, 5.4]), ball([3.4, 7.6, 0], [6.4, 3.9, 3.9]), ball([10, 5.6, 0], [4.4, 2.7, 2.9])],
      1.8,
    )
    // szemöldökcsont, járomív
    .add(
      both((s) => [
        limb([-2.4, 12, s * 3.6], [4, 11, s * 3.8], 1.5, 0.9),
        tube(
          [
            [-6, 6.6, s * 5],
            [0, 5.2, s * 5.4],
            [6, 5.4, s * 3.6],
          ],
          1.1,
          0.8,
        ),
      ]),
      0.7,
    )
    .cut(
      [
        ...both((s) => ball([1, 9, s * 4.6], [2.3, 1.7, 2])),
        ...both((s) => ball([12.6, 6.8, s * 1.4], [1.5, 0.8, 0.8])),
        ...both((s) => ball([-5, 7.4, s * 5.8], [2.4, 1.6, 1.6])),
      ],
      0.35,
    )
    // állkapocs, kissé nyitva
    .add(
      both((s) =>
        tube(
          [
            [-7, 5, s * 4.4],
            [-5, 0.8, s * 4.2],
            [4, 0, s * 3],
            [11.6, 1.4, s * 1.2],
          ],
          1.4,
          1,
        ),
      ),
      0.6,
    )
    .add(ball([11.4, 1.4, 0], [1.6, 1.1, 1.7]), 0.6)
    .bend(chipped(3, 0.3, 0.5));
  const teeth = new Layer(bone).add(
    both((s) => [
      ...range(7, (i) =>
        limb(
          [2.4 + i * 1.6, 4.4 + i * 0.05, s * (3.6 - i * 0.24)],
          [2.6 + i * 1.6, 2.6 - (i === 5 ? 1.4 : 0), s * (3.6 - i * 0.24)],
          0.62,
          0.12,
        ),
      ),
      ...range(6, (i) =>
        limb(
          [1.8 + i * 1.7, 0.8 + i * 0.12, s * (3.2 - i * 0.28)],
          [2 + i * 1.7, 2.8 + (i === 5 ? 1 : 0), s * (3.2 - i * 0.28)],
          0.55,
          0.12,
        ),
      ),
    ]),
    0,
  );
  const horns = new Layer((p, n, light, layer, edge) => {
    const c = mix([112, 88, 64], [206, 180, 136], smooth(0.05, 0.3, edge));
    return { color: shade(mix(c, [60, 46, 36], 0.6 * smooth(14, 24, p[1])), 0.3 + 0.8 * light), material: SMOOTH };
  })
    .add(
      both((s) =>
        tube(
          [
            [-5, 12.6, s * 3],
            [-10, 17.6, s * 6],
            [-10.6, 23.4, s * 8.6],
            [-5.4, 27.6, s * 9.4],
          ],
          2.1,
          0.25,
          {},
          5,
        ),
      ),
    )
    .bend((d, p) => (d > 1 ? d : d + 0.24 * Math.max(0, Math.sin(Math.hypot(p[0] + 4, p[1] - 12) * 2.1))));
  return finish(
    [skull, teeth, horns, heap(15, 7)],
    [
      [-15.6, -0.8, -11.4],
      [16.4, 29, 11.4],
    ],
    0.32,
  );
}

export function buildTent() {
  // foltozott bőrsátor: nyolcszög alapú kúp, a rudak közt behorpad
  const top = 34,
    sag = (y, a) => {
      const t = y / top,
        s = Math.abs((((((a / (Math.PI * 2)) * 9 + 9) % 1) + 1) % 1) - 0.5) * 2; // 1 a rúdnál
      return 19 * (1 - t) ** 0.92 * (0.9 + 0.1 * s ** 2) + 1.4;
    };
  const open = (p) => p[2] > 0 && Math.abs(p[0] + (p[1] - 8) * 0.03) < 4.8 * (1 - p[1] / 19) && p[1] < 19;
  const patchId = (a, y) => noise(Math.floor(a * 2.4 + 9) * 3.3, Math.floor(y / 6.5) * 5.1, 4);
  const hide = new Layer(
    dusty((p, n, light, layer, edge) => {
      const a = Math.atan2(p[2] * 1.35, p[0]),
        id = patchId(a, p[1]);
      let c = mix([150, 104, 66], [196, 156, 108], id);
      if (id > 0.72) c = [128, 62, 44];
      // festett sáv: cikcakk
      const zig = Math.abs(p[1] - 23.4 - 4.4 * Math.abs(((((a * 3.4) % 1) + 1.5) % 1) - 0.5));
      if (zig < 0.62) c = [92, 34, 28];
      const seam = Math.min(Math.abs(((a * 2.4 + 9) % 1) - 0.5), Math.abs(((p[1] / 6.5) % 1) - 0.5) * 1.4);
      c = mix(c, [78, 52, 36], 0.7 * smooth(0.49, 0.5, seam));
      c = mix(c, [214, 178, 134], 0.4 * smooth(0.08, 0.3, edge));
      return {
        color: shade(c, (0.26 + 0.82 * light) * (0.85 + 0.3 * noise(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7))),
        material: 2,
      };
    }, 6),
  ).add({
    box: [
      [-22, -1, -16],
      [22, 35, 16],
    ],
    distance(p) {
      const [x, y, z] = [p[0], p[1], p[2] * 1.35],
        r = Math.hypot(x, z),
        R = sag(Math.max(0, Math.min(top - 0.5, y)), Math.atan2(z, x));
      const wall = Math.abs(r - R + 0.4) - 0.5 + 0.35 * (noise(p[0] * 0.3, p[1] * 0.3, p[2] * 0.3) - 0.5),
        ends = Math.max(-y, y - top + 1.6);
      return Math.max(wall, ends, open(p) ? 0.6 : -9) * 0.62;
    },
  });
  // félrehajtott bejárati lap
  hide.add(
    both((s) =>
      chain(
        [
          [s * 1, 18.4, 7],
          [s * 4, 10, 11],
          [s * 7.4, 1, 14.4],
        ],
        [0.8, 1.5, 1.1],
      ),
    ),
    0.6,
  );
  const poles = new Layer(timber([146, 112, 74], 1))
    .add(
      around(
        9,
        (a) =>
          limb(
            [Math.cos(a) * 20, 0, (Math.sin(a) * 20) / 1.35],
            [-Math.cos(a) * 3.4, 41 + 2 * Math.sin(a * 5), -Math.sin(a) * 2.6],
            0.6,
            0.5,
          ),
        0.35,
      ),
      0,
    )
    .add([ring([0, 34.4, 0], 1.7, 0.6), ring([0, 35.4, 0], 1.6, 0.5)], 0.1);
  // belül parázsló tűz fénye
  const inside = new Layer((p) => {
    const v = smooth(18, 0, p[1]) * smooth(7, 0, Math.abs(p[0]));
    return { color: mix([18, 8, 5], [236, 112, 36], v * v), material: 4 };
  }).add({
    box: [
      [-16, 0, -10],
      [16, 22, 9],
    ],
    distance: (p) => Math.max(Math.abs(p[2] - 1) - 0.6, Math.abs(p[0]) - 9 * (1 - p[1] / 24), -p[1], p[1] - 21) * 0.8,
  });
  return finish(
    [hide, poles, inside, heap(23, 13, 1.4)],
    [
      [-23, -0.6, -15],
      [23, 44, 17],
    ],
    0.42,
  );
}

export function buildBrazier() {
  const legs = new Layer(iron)
    .add(
      around(
        3,
        (a) => {
          const c = Math.cos(a),
            s = Math.sin(a) * 0.8;
          return tube(
            [
              [c * 6.4, -0.4, s * 6.4],
              [c * 3, 7, s * 3],
              [c * 2.4, 12, s * 2.4],
              [c * 6, 19, s * 6],
              [c * 7.6, 21.8, s * 7.6],
            ],
            0.75,
            0.55,
          );
        },
        0.6,
      ),
      0.2,
    )
    .add([ring([0, 10.4, 0], 2.6, 0.5), ball([0, 10.4, 0], [1.4, 1.1, 1.4])], 0.2);
  const bowl = new Layer(iron)
    .add({
      box: [
        [-8, 13, -8],
        [8, 22, 8],
      ],
      distance([x, y, z]) {
        const r = Math.hypot(x, y - 21.4, z);
        return Math.max(Math.abs(r - 6.9) - 0.42, y - 20.8) * 0.95;
      },
    })
    .add([ring([0, 20.8, 0], 6.9, 0.55), ring([0, 17.6, 0], 5.9, 0.3)], 0.15)
    // kivert szemek a tál oldalán
    .cut(
      around(7, (a) => ball([Math.cos(a) * 6.4, 19.2, Math.sin(a) * 6.4], [1, 0.7, 1]), 0.45),
      0.1,
    );
  const coals = new Layer(embers).add(
    range(26, (i) =>
      ball([-4.6 + ((i * 3.7) % 9.2), 19.6 + 1.6 * noise(i, 1, 1), -4.4 + ((i * 2.3) % 8.8)], [1.4, 1.1, 1.3]),
    ),
    0.15,
  );
  return finish(
    [legs, bowl, coals],
    [
      [-9.6, -0.8, -8.6],
      [9.6, 23.4, 8.6],
    ],
    0.27,
  );
}

// törött oszlop faragott jelekkel, mellette a ledőlt felső dobja
export function buildRuin() {
  const paint = dusty(stone([186, 146, 104], { veins: 0.2, dark: [104, 70, 48] }), 6, 0.7);
  const shaft = new Layer(paint)
    .add([block([-3, 1.6, 0], [9.4, 2, 8.4], 0.4), block([-3, 4.6, 0], [8, 1.4, 7.2], 0.3)], 0.1)
    .add(rod([-3, 5, 0], [-3, 33, 0], 6.2, { round: 0.2 }), 0.2)
    // letört, ferde tető
    .bend((d, p) =>
      p[1] < 10 ? d : Math.max(d, p[1] - 27 - 0.75 * (p[0] + 3) - 3.4 * (clouds(p[0] * 0.3, 1, p[2] * 0.3) - 0.5)),
    );
  // dobok illesztése, faragott sávok
  shaft.bend((d, p) => {
    if (d > 1 || p[1] < 6.2 || p[0] > 4) return d;
    const a = Math.atan2(p[2], p[0] + 3),
      y = p[1];
    let cut = 0.5 * smooth(0.28, 0, Math.min(Math.abs(y - 13.4), Math.abs(y - 20.8)));
    const u = (a / Math.PI) * 6,
      k = Math.floor(u),
      f = u - k - 0.5;
    // jelek a két illesztés között: szem, nap, lépcső
    const v = (y - 17.1) / 2.6;
    if (Math.abs(v) < 1) {
      const m = ((k % 3) + 3) % 3;
      const g =
        m === 0
          ? Math.abs(Math.hypot(f * 1.7, v) - 0.62)
          : m === 1
            ? Math.min(Math.abs(Math.abs(f) * 2 + Math.abs(v) - 0.8), Math.hypot(f * 2, v) - 0.16)
            : Math.abs(v - Math.round(f * 4) * 0.4);
      cut = Math.max(cut, 0.5 * smooth(0.16, 0.05, g));
    }
    return d + cut;
  });
  const drum = turned([12.6, 5.2, 2.4], 0.5, 0.06, 0);
  const rubble = new Layer(paint)
    .add([block([0, 0, 0], [0.1, 0.1, 0.1], 0, { frame: drum })])
    .add({
      box: [
        [4, -1, -6],
        [20, 12, 10],
      ],
      k: 0,
      distance(p) {
        const q = [p[0] - 12.8, p[1] - 4.8, p[2] - 2.2],
          along = q[0] * 0.5 + q[2] * 0.86,
          side = q[0] * 0.86 - q[2] * 0.5,
          r = Math.hypot(side, q[1]),
          a = Math.atan2(q[1], side);
        return Math.max(r - 5.6 + 0.3 * Math.max(0, Math.cos(a * 9)), Math.abs(along) - 4.4) * 0.95;
      },
    })
    .add(
      [ball([-13.6, 0.6, 5], [2.4, 1.7, 2]), ball([5.8, 0.4, 7], [1.7, 1.2, 1.5]), ball([-10.6, 0, 8], [1.2, 0.9, 1])],
      0,
    )
    .bend(chipped(12, 0.6, 0.9));
  shaft
    .cut([ball([3.4, 10, 3.4], [2.2, 2.6, 2]), ball([-9, 24, 3], [2, 3, 2]), ball([-12, 3, 8], [2, 2.6, 2])], 0.5)
    .bend(chipped(4, 0.55, 0.9));
  return finish(
    [shaft, rubble, heap(18, 9.4, 1.6)],
    [
      [-17.4, -0.8, -9.4],
      [20, 34, 10.6],
    ],
    0.4,
  );
}

export function buildDeadtree() {
  const wood = new Layer(
    dusty(
      (p, n, light, layer, edge) => {
        const c = mix(
          shade([150, 124, 96], 0.65 + 0.6 * noise(p[0] * 1.4, p[1] * 0.18, p[2] * 1.4)),
          [214, 192, 156],
          0.5 * smooth(0.08, 0.3, edge),
        );
        return { color: shade(c, 0.22 + 0.86 * light), material: 6 };
      },
      5,
      0.5,
    ),
  );
  const branch = (points, a, b) => wood.add(tube(points, a, b, {}, 5), 0.7);
  branch(
    [
      [0, -1, 0],
      [1.4, 7, 0.4],
      [-0.8, 14, 0],
      [1.2, 21, -0.4],
    ],
    3.4,
    2.1,
  );
  for (const a of [0.2, 1.5, 2.8, 4.2, 5.3])
    branch(
      [
        [Math.cos(a) * 1.8, 3.6, Math.sin(a) * 1.6],
        [Math.cos(a) * 4.6, 0.8, Math.sin(a) * 3.6],
        [Math.cos(a) * 8.4, -1, Math.sin(a) * 5],
      ],
      1.7,
      0.5,
    );
  branch(
    [
      [1.2, 20, -0.4],
      [5, 25, 0.6],
      [5.6, 31, 0],
      [10.4, 36.6, 0.4],
      [10.6, 42, 0],
    ],
    1.9,
    0.18,
  );
  branch(
    [
      [1, 20.4, -0.4],
      [-3.4, 26, -1],
      [-3, 32, -0.6],
      [-7.6, 38, -1.4],
      [-7, 43.6, -1],
    ],
    1.8,
    0.18,
  );
  branch(
    [
      [-0.6, 13.4, 0],
      [-6, 17.6, 1.4],
      [-9.4, 17.4, 2],
      [-14.4, 22.6, 2],
      [-19, 23.4, 1.6],
    ],
    1.5,
    0.15,
  );
  branch(
    [
      [5.6, 29.6, 0.2],
      [10.6, 30.4, 2],
      [14, 28, 2.2],
      [18.6, 31.4, 2],
    ],
    1.1,
    0.13,
  );
  branch(
    [
      [0.6, 16, 0],
      [6.4, 18.4, 1],
      [10, 22.4, 1.6],
      [15.4, 21.8, 1.4],
    ],
    1.2,
    0.14,
  );
  branch(
    [
      [-3.2, 30, -0.8],
      [1, 34.6, -1],
      [1.4, 40.6, -0.6],
    ],
    0.9,
    0.12,
  );
  branch(
    [
      [-12, 20, 2],
      [-13.4, 26, 1.6],
      [-17, 29.4, 1],
    ],
    0.75,
    0.12,
  );
  branch(
    [
      [-6.6, 36, -1.2],
      [-12, 38.4, -0.6],
      [-14, 42.4, 0],
    ],
    0.7,
    0.12,
  );
  branch(
    [
      [10.4, 36, 0.4],
      [14.6, 37.6, 1.4],
      [17, 41.4, 1],
    ],
    0.65,
    0.12,
  );
  wood.cut(ball([0.6, 10.4, 2.8], [1.1, 2.3, 1.5]), 0.6).bend((d, p) => {
    if (d > 1.4) return d;
    const a = Math.atan2(p[2], p[0] - 0.4) * 1.6 + p[1] * 0.16;
    return d + 0.55 * smooth(0.3, 0, Math.abs(noise(a * 2.4, p[1] * 0.09, 4) - 0.5) * 2) * smooth(26, 6, p[1]);
  });
  return finish(
    [wood, heap(10, 6.4, 1.5)],
    [
      [-20, -0.8, -6.6],
      [19.6, 44.4, 7],
    ],
    0.34,
  );
}

export function buildPots() {
  const clay = (seed, base) => (p, n, light, layer, edge) => {
    const y = p[1];
    let c = shade(base, 0.8 + 0.35 * noise(p[0] * 0.6 + seed, y * 0.3, p[2] * 0.6));
    c = mix(c, [226, 178, 128], 0.5 * smooth(0.12, 0.34, edge));
    return { color: shade(c, 0.28 + 0.8 * light), material: SMOOTH };
  };
  // profil: magasság szerinti sugár
  const pot = (paint, [x, z], h, R, neck, band, { broken = false, tilt = 0 } = {}) =>
    new Layer((p, n, light, layer, edge) => {
      const c = paint(p, n, light, layer, edge),
        t = p[1] / h,
        a = Math.atan2(p[2] - z, p[0] - x);
      const zig = t - 0.56 - 0.07 * (Math.abs(((((a * 2.6) % 1) + 1) % 1) - 0.5) * 4 - 1);
      if (Math.abs(zig) < 0.022 || Math.abs(t - 0.44) < 0.016 || Math.abs(t - 0.68) < 0.016)
        return {
          ...c,
          color: mix(
            c.color,
            shade(band, 0.3 + 0.75 * light),
            0.85 * smooth(0.25, 0.4, noise(p[0] * 1.6, p[1] * 1.6, p[2] * 1.6)),
          ),
        };
      return c;
    }).add({
      box: [
        [x - R - 1.5, -0.6, z - R - 1.5],
        [x + R + 1.5, h + 1, z + R + 1.5],
      ],
      distance([px, y, pz]) {
        const t = Math.max(0, Math.min(1, y / h)),
          belly = R * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 1.12))) * (t < 0.8 ? 1 : 1),
          r =
            t > 0.78
              ? neck + (Math.max(belly, neck) - neck) * smooth(0.88, 0.78, t) + 1.1 * smooth(0.93, 1, t)
              : Math.max(belly, neck);
        const q = Math.hypot(px - x - tilt * y, pz - z);
        const rim = broken ? y - h * (0.62 + 0.2 * noise(Math.atan2(pz - z, px - x) * 2.2, 1, 8)) : y - h;
        return Math.max(Math.abs(q - r + 0.35) - 0.4, -y, rim) * 0.72;
      },
    });
  const tall = pot(clay(1, [176, 96, 58]), [-6.4, -0.6], 17.4, 6, 2.7, [70, 34, 26]).add(
    both((s) =>
      tube(
        [
          [-6.4 + s * 2.6, 15.8, -0.6],
          [-6.4 + s * 5.4, 15.4, -0.6],
          [-6.4 + s * 5.2, 11.6, -0.6],
        ],
        0.7,
      ),
    ),
    0.4,
  );
  const wide = pot(clay(5, [150, 84, 58]), [5.4, 0.4], 11, 6.2, 3.6, [220, 172, 96]);
  const small = pot(clay(9, [196, 122, 74]), [13.6, 3], 7.4, 3.8, 2, [92, 40, 30], { broken: true });
  const shards = new Layer(clay(9, [196, 122, 74])).add(
    [
      [16.8, 0.4, 5.6, 0.4],
      [11, 0.3, 6.8, 1.2],
      [18.4, 0.3, 2.4, 2],
    ].map(([x, y, z, a]) => block([0, 0, 0], [1.5, 0.3, 1.1], 0.15, { frame: turned([x, y, z], a, 0.2) })),
    0,
  );
  return finish(
    [tall, wide, small, shards],
    [
      [-14, -0.6, -7.4],
      [20.4, 18.6, 8.6],
    ],
    0.32,
  );
}

// pányvázó cölöp kötéllel és szarvas koponyával
export function buildSkullPost() {
  const post = new Layer(dusty(timber([150, 116, 80], 1), 5))
    .add([limb([0, -1, 0], [0.8, 30, -0.4], 1.7, 1.4), limb([-7.6, 22.4, 0.4], [8.4, 23.6, 0.2], 1.05, 0.95)], 0.2)
    .bend(hewn(1, 8, 0.7));
  const f = turned([0.7, 27.4, 2.4], 1.25, -0.25);
  const skull = new Layer(bone)
    .add([ball([-0.6, 1.2, 0], [2.6, 2.3, 2.3], { frame: f }), ball([2.6, -0.6, 0], [2.9, 1.5, 1.5], { frame: f })], 1)
    .cut(
      both((s) => ball([0.9, 1, s * 1.7], [1, 0.8, 0.9], { frame: f })),
      0.2,
    )
    .add(
      both((s) =>
        chain(
          [
            [-1, 2.6, s * 1.6],
            [-1.8, 4, s * 5],
            [-0.8, 7, s * 7.4],
            [0.8, 9.6, s * 7.8],
          ],
          [0.9, 0.75, 0.5, 0.1],
          { frame: f },
        ),
      ),
      0.3,
    );
  const rope = new Layer((p, n, light) => ({
    color: shade([184, 148, 96], (0.36 + 0.75 * light) * (0.78 + 0.3 * Math.sin((p[0] - p[1]) * 5))),
    material: LEAF,
  }))
    .add(
      [21.8, 22.8, 23.8, 24.8].map((y) => ring([0.6, y, -0.2], 1.75, 0.45)),
      0.1,
    )
    .add(
      [
        [-6.4, 22, 10],
        [7, 23, 7],
        [5.2, 23, 12],
      ].map(([x, y, l]) =>
        tube(
          [
            [x, y, 1.4],
            [x + 0.5, y - l * 0.5, 1.8],
            [x, y - l, 1.5],
          ],
          0.36,
          0.26,
        ),
      ),
    );
  // tollak, csontok a zsinórokon
  const charms = new Layer((p, n, light) => ({
    color: shade(p[0] < 0 ? [186, 58, 40] : [70, 120, 126], 0.4 + 0.7 * light),
    material: LEAF,
  })).add([
    ball([-6.4, 10.4, 1.5], [0.9, 2.4, 0.3]),
    ball([7, 14.4, 1.5], [0.9, 2.2, 0.3]),
    ball([5.2, 9.4, 1.5], [0.8, 2, 0.3]),
  ]);
  return finish(
    [post, skull, rope, charms, heap(6, 5, 1.6)],
    [
      [-10.6, -0.8, -5.4],
      [12.4, 38.4, 8],
    ],
    0.27,
  );
}
