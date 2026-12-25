// Az ellenségek közös darabjai: egyenruha, páncéllemezek, ökölbe zárt kesztyű, bakancs.
import { rigidInverse, transform } from '../../src/core/matrix.js';
import { creases, pulls, stack } from './folds.js';
import { HAND_POSES, SIDES, arm, handShapes, leg, local, side, smooth, weighBody } from './human.js';
import { ball, block, curve, inflate, limb, ring } from './shapes.js';

export const both = (make) => SIDES.map(make).flat(9);
// a két határ között negatív
export const span = (v, from, to) => Math.abs(v - (from + to) / 2) - (to - from) / 2;
export const armBones = (s) => (s > 0 ? [5, 6] : [7, 8]);
export const legBones = (s) => (s > 0 ? [9, 10, 11] : [12, 13, 14]);

// Súlyozás merev darabokhoz: a legközelebbi csont a megadottak közül, átmenet nélkül
export const rigidOn = (pick) => ({ weigh: (p) => [pick(p), pick(p), 1] });
export const onUpperArm = rigidOn((p) => (p[2] > 0 ? 5 : 7));
// a könyök és a térd mellett a ruhával együtt hajlik, különben széthúzná a szélét
const easing = (pick, from) => ({
  weigh: (p) => {
    const bone = pick(p);
    return local(bone, p)[1] > from ? [bone, bone, 1] : weighBody(p);
  },
});
export const onLowerArm = easing((p) => (p[2] > 0 ? 6 : 8), 2.6);
export const onThigh = rigidOn((p) => (p[2] > 0 ? 9 : 12));
export const onShin = easing((p) => (p[2] > 0 ? 10 : 13), 1.5);
export const onFoot = rigidOn((p) => (p[2] > 0 ? 11 : 14));
export const onChest = rigidOn(() => 2);
export const onHips = rigidOn(() => 0);
export const onHead = rigidOn(() => 4);

// Egy végtagra csavart lemez helye. A szög kifelé 0, előre negatív, hátra pozitív; reach: a tengelytől eddig ér.
export function wrapped(bone, s, { from, to, spread = Math.PI, turn = 0, slant = 0, point = 0, reach = 3.1 }) {
  return (p) => {
    if (p[2] * s < 0) return 9;
    const q = local(bone, p),
      r = Math.hypot(q[0], q[2]);
    let a = Math.atan2(-q[0], -s * q[2]) - turn;
    if (a > Math.PI) a -= Math.PI * 2;
    if (a < -Math.PI) a += Math.PI * 2;
    const y = q[1] - slant * q[0] - point * Math.abs(a);
    return Math.max(span(y, from, to), r - reach, (Math.abs(a) - spread) * Math.max(0.6, r));
  };
}

// Ruhaujj és nadrágszár izmok fölött; size: vastagság
export const sleeves = (size, cuff = 5.4) =>
  both((s) => {
    const { upper, lower } = arm(s);
    return [
      limb([0, 0, 0], [0, 7, 0], 1.62 * size, 1.28 * size, { frame: upper, k: 0.8 }),
      ball(side(s, [0, 0.6, 0.5]), [1.75 * size, 2.1, 1.5 * size], { frame: upper, k: 0.6 }),
      limb([0, 0, 0], [0, cuff, 0], 1.3 * size, 1.08 * size, { frame: lower, k: 0.6 }),
      ball(side(s, [0, 1.8, 0]), [1.34 * size, 2.4, 1.28 * size], { frame: lower, k: 0.5 }),
    ];
  });
export const trouserLegs = (size, to = 6.4) => [
  ball([0, 20.6, 0], [2.4 * size, 2.2, 3.35 * size]),
  ...both((s) => {
    const { upper, lower } = leg(s);
    return [
      ball([-0.9, 19.4, s * 1.7], [1.6 * size, 2, 1.6 * size], { k: 0.7 }),
      limb([0, 0, 0], [0, 9.5, 0], 2.0 * size, 1.55 * size, { frame: upper, k: 0.5 }),
      ball(side(s, [0.3, 3.7, 0.2]), [1.9 * size, 4, 1.8 * size], { frame: upper, k: 0.5 }),
      limb([0, 0, 0], [0, to, 0], 1.55 * size, 1.35 * size, { frame: lower, k: 0.5 }),
      ball([-0.5, 2.4, 0], [1.45 * size, 2.6, 1.45 * size], { frame: lower, k: 0.5 }),
    ];
  }),
];
export const sleeveFolds = (seed, height = 0.3) =>
  both((s) => {
    const { upper, lower } = arm(s);
    return [
      creases(upper, s, [
        ...stack({ from: 4.6, to: 6.9, count: 5, height, width: 0.36, seed: seed + s, spread: 1.2 }),
        ...stack({ from: 1.6, to: 4, count: 3, height: height * 0.7, width: 0.42, seed: seed + 7 + s, spread: 1 }),
      ]),
      creases(lower, s, stack({ from: 0.3, to: 4.6, count: 7, height, width: 0.36, seed: seed + 3 + s, spread: 1.1 })),
    ];
  });
export const legFolds = (seed, height = 0.3) =>
  both((s) => {
    const { upper, lower } = leg(s);
    return [
      pulls(
        [
          [side(s, [1.5, 0.8, -1.4]), side(s, [1.9, 2.8, 1]), height, 0.34],
          [side(s, [1.3, 2.4, -1.5]), side(s, [1.9, 5.4, 0.9]), height, 0.36],
          [side(s, [-1.5, 2, -1.2]), side(s, [-1.6, 4.4, 1.2]), height, 0.36],
        ],
        { frame: upper },
      ),
      creases(upper, s, stack({ from: 6, to: 9.4, count: 6, height, width: 0.36, seed, spread: 1.2 })),
      creases(lower, s, stack({ from: 0.6, to: 5.6, count: 8, height, width: 0.4, seed: seed + 2, spread: 1.2 })),
    ];
  });
export const puff = (list, p) => list.reduce((sum, fold) => sum + fold(p), 0);

// Kesztyűs, markoló kéz az alkar végén; a hüvelykujj előre néz
export function addFists(layer, size = 1.15, thick = 0.06) {
  for (const s of SIDES) {
    const { lower } = arm(s),
      at = (i) => lower[4 + i] * 6.7 + lower[12 + i];
    const hand = handShapes(HAND_POSES.grip, { ...lower, 12: at(0), 13: at(1), 14: at(2) }, -s, size);
    layer.add(hand.palm.map((shape) => inflate(shape, thick)));
    for (const digit of hand.digits)
      for (const [i, shape] of digit.entries()) layer.add(inflate(shape, thick), i ? shape.k : 0.24);
  }
  return layer;
}

// Magas szárú bakancs acélorral. A lábfej saját terében dolgozik.
export function addBoots({ boots, soles, caps }, size = 1, shaft = 5) {
  for (const s of SIDES) {
    const { lower, foot } = leg(s),
      l = { frame: lower },
      f = { frame: foot },
      m = (v) => v * size;
    boots.add([
      limb([0, shaft, 0], [0, 9.2, 0], m(1.42), m(1.2), { ...l, k: 0.3 }),
      ring([0, shaft + 0.1, 0], m(1.36), 0.2, 1, { ...l, k: 0.12 }),
      ball([0, 0, 0], [m(1.25), 1.25, m(1.14)], { ...f, k: 0.5 }),
      ball([-0.65, -0.85, 0], [m(1.1), 1.05, m(1.04)], { ...f, k: 0.4 }),
      ball([1.2, -0.85, 0], [m(1.75), 0.98, m(1.12)], { ...f, k: 0.5 }),
      ball([2.25, -1.02, s * 0.08], [m(1.2), 0.84, m(1.2)], { ...f, k: 0.3 }),
    ]);
    caps.plate(
      boots,
      0.12,
      (p) => {
        const q = local(s > 0 ? 11 : 14, p);
        return p[2] * s < 0 ? 9 : Math.max(2.1 * size - q[0] + 0.25 * q[1] * q[1] * 0.4, q[1] + 0.1);
      },
      0.06,
    );
    soles
      .add([
        block([-0.6, -1.64, 0], [m(1.2), 0.34, m(1.08)], 0.16, { ...f, k: 0.05 }),
        block([1.8, -1.72, s * 0.05], [m(1.78), 0.22, m(1.26)], 0.14, { ...f, k: 0.2 }),
      ])
      .cut(
        [0, 1, 2, 3].map((i) => block([0.75 + i * 0.72, -1.95, 0], [0.13, 0.17, 1.7], 0.04, f)),
        0.04,
      );
  }
}

// Lemezsor egy végtagon: a lemez alsó peremén szegély fut. trim: a szegély rétege, vagy semmi
export function lame(main, trim, base, bone, s, thick, o, rim = 0.32) {
  main.plate(base, thick, wrapped(bone, s, o), 0.12);
  trim?.plate(
    base,
    thick + 0.12,
    wrapped(bone, s, { ...o, from: o.to - rim, to: o.to + 0.06, spread: o.spread + 0.04 }),
    0.1,
  );
}
// Lábszárvédő térdlemezzel; base: amin fekszik
export function greaves(plates, trim, straps, base, { size = 1, thick = 0.4, spread = 1.2 } = {}) {
  for (const s of SIDES) {
    const bone = s > 0 ? 10 : 13,
      l = { frame: leg(s).lower },
      turn = -Math.PI / 2;
    plates
      .plate(base, thick, wrapped(bone, s, { from: 1.7, to: 7.5, spread, turn }), 0.12)
      .add(block([1.25 * size, 0.05, 0], [0.6 * size, 1.15, 1.2 * size], 0.42, { ...l, k: 0.05 }))
      .add(limb([1.75 * size, -0.9, 0], [1.95 * size, 1, 0], 0.2, 0.34, { ...l, k: 0.25 }))
      .add(limb([1.85 * size, 2.1, 0], [1.65 * size, 7.2, 0], 0.28, 0.2, { ...l, k: 0.2 }));
    for (const [from, to] of [
      [1.6, 2.0],
      [7.2, 7.6],
    ])
      trim.plate(base, thick + 0.14, wrapped(bone, s, { from, to, spread: spread + 0.05, turn }), 0.1);
    for (const y of [3.1, 5.8]) straps.plate(base, 0.24, wrapped(bone, s, { from: y, to: y + 0.55 }), 0.08);
  }
}

// Övre fűzött táskák; at: hol ülnek a ruhán [előre, fel, kifelé]
export const pouch = (base, s, at, [w, h, d]) => {
  const [x, y, z] = base.snap([at[0], at[1], s * at[2]]);
  return [
    block([x, y, z + s * d * 0.5], [w, h, d], 0.2, { k: 0 }),
    block([x, y + h * 0.62, z + s * d * 0.62], [w * 1.1, h * 0.45, d * 1.02], 0.18, { k: 0 }),
    block([x, y - h * 0.05, z + s * d * 1.62], [w * 0.22, h * 0.5, 0.1], 0.06, { k: 0 }),
  ];
};

// Lelógó szoknya, kabátalj a combcsonton; hátrafelé és kifelé bővül
export function skirt(frame, { from = 0, to, top, bottom, k = 0.6 }) {
  return limb([0, from, 0], [0, to, 0], top, bottom, { frame, k });
}
// függőleges redők egy végtag körül: [szög, magasság, szélesség], a szög 0 = kifelé
export function drapes(frame, s, from, to, list) {
  const inverse = rigidInverse(frame);
  return (p) => {
    const q = transform(inverse, p),
      a = Math.atan2(q[0], -s * q[2]),
      r = Math.hypot(q[0], q[2]);
    const t = smooth(from, to, q[1]);
    let sum = 0;
    for (const [angle, height, width] of list) {
      let d = Math.abs(a - angle - 0.12 * Math.sin(q[1] * 0.7 + angle * 5));
      if (d > Math.PI) d = Math.PI * 2 - d;
      d *= r;
      if (d < width * 2.5) sum += height * t * Math.exp(-((d / width) ** 2));
    }
    return sum;
  };
}

// szegecsek egy lemez felszínén; at: [előre, fel, oldalra] pontok, a legközelebbi felületre ülnek
export const studs = (base, at, radius = 0.17, o = {}) =>
  at.map((point) => ball(base.snap(point), radius, { k: 0, ...o }));

// Egymásra boruló lemezek a from és a to magasság között: a lemez alja kiáll, alatta mély árok. at(p): a magasság
export const lames = (from, to, count, height, at = (p) => p[1]) => {
  const size = (to - from) / count;
  return (p) => {
    const y = (at(p) - from) / size;
    if (y < 0 || y > count) return 0;
    const t = y - Math.floor(y); // 0 = a lemez alja
    return height * (1 - t) - height * 0.9 * smooth(0.12, 0, t);
  };
};

// Láncszemek egy görbe mentén, felváltva elforgatva. size: egy szem fél hossza, wire: a vastagsága
export function links(points, size = 0.62, wire = 0.17, o = {}) {
  const path = curve(points, 14),
    out = [];
  let walked = size * 0.75;
  for (let i = 1, n = 0; i < path.length; i++) {
    const a = path[i - 1],
      d = path[i].map((v, k) => v - a[k]),
      length = Math.hypot(...d) || 1e-6,
      t = d.map((v) => v / length);
    for (; walked <= length; walked += size * 1.45, n++) {
      const centre = a.map((v, k) => v + t[k] * walked),
        up = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0],
        cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
        side = cross(t, up),
        l = Math.hypot(...side),
        across =
          n % 2
            ? side.map((v) => v / l)
            : cross(
                t,
                side.map((v) => v / l),
              );
      const at = (k) => {
        const c = Math.cos((k / 8) * Math.PI * 2),
          s = Math.sin((k / 8) * Math.PI * 2);
        return centre.map((v, j) => v + t[j] * c * size + across[j] * s * size * 0.6);
      };
      for (let k = 0; k < 8; k++) out.push(limb(at(k), at(k + 1), wire, wire, { k: k ? 0.04 : 0, ...o }));
    }
    walked -= length;
  }
  return out;
}
