// Korom: test és külön kezek.
import { ball, block, chain, clouds, limb, noise, ring } from './shapes.js';
import { Layer, sculpt } from './sculpt.js';
import {
  CANVAS,
  HAND_POSES,
  HEAD,
  KNIT,
  LEATHER,
  METAL,
  SIDES,
  SKIN,
  addHand,
  addHead,
  arm,
  armShapes,
  handShapes,
  headShapes,
  leg,
  local,
  mix,
  paintEyes,
  paintSkin,
  shade,
  side,
  smooth,
  torso,
  weighBody,
} from './human.js';
import { beard, hairCap, paintHair, strands, weighHair } from './hair.js';

const skinTone = { base: [190, 128, 98], dirt: 0.2 };
const LEATHER_COLOR = [70, 48, 36];

// A ruha alapszíne; a redők mélyén sötétebb és melegebb.
const cloth = (color, light, deep = 0.42) => mix(shade(color, deep), color, smooth(0.2, 1, light));
const bump = (x, at, width) => Math.exp(-(((x - at) / width) ** 2));

export function buildHero() {
  const trunk = new Layer(null, { hidden: true }).add(torso(1));
  const head = headShapes({ jaw: 1.12, brow: 1.3, ears: false });
  const skin = addHead(new Layer(paintSkin(skinTone)).over(trunk).add(armShapes(1), 0.4), head);
  const eyes = new Layer(paintEyes()).add(head.eyes, 0);

  // trikó
  const shirt = new Layer(
    (p, n, light) => {
      const grime = smooth(26.5, 21.5, p[1]) * (0.25 + 0.45 * clouds(p[0] * 0.35, p[1] * 0.25, p[2] * 0.35)),
        sweat = smooth(3.4, 0.6, Math.hypot(p[0] - 1.8, (p[1] - 28.4) * 0.7, p[2])) * 0.2;
      return { color: mix(cloth([166, 164, 158], light, 0.72), [104, 90, 74], grime + sweat), material: KNIT };
    },
    { weigh: (p) => weighBody(p, [0, 1, 2]) },
  )
    .over(trunk)
    .bend((d, p) => {
      const waist = smooth(28, 22, p[1]);
      const fold = Math.abs(noise(p[0] * 0.55 + 3, p[1] * 1.15 + Math.abs(p[2]) * 0.5, p[2] * 0.5) - 0.5) * 2;
      return Math.max(d - 0.16 - (1 - fold) * 0.2 * (0.25 + waist) - 0.05 * waist, 20.6 - p[1]);
    })
    .cut(
      [
        ball([2.2, 33.9, 0], [3.1, 3.7, 2.15]),
        ball([-1.4, 35.2, 0], [4, 3.2, 2.5]),
        ...SIDES.map((s) => ball([-0.1, 30.9, s * 5.9], [3.1, 3.5, 2.75])),
      ],
      0.08,
    );

  // nadrág
  const legs = new Layer(null, { hidden: true }).add([
    ball([0, 20.5, 0], [2.4, 2.1, 3.4]),
    ...SIDES.flatMap((s) => {
      const { upper, lower } = leg(s);
      const u = { frame: upper },
        l = { frame: lower };
      return [
        ball([-1, 19.4, s * 1.7], [1.65, 2, 1.65], { k: 0.8 }),
        limb([0, 0, 0], [0, 9.5, 0], 2.05, 1.6, { ...u, k: 0.5 }),
        ball(side(s, [0.55, 3.9, 0.15]), [1.75, 4, 1.7], { ...u, k: 0.6 }),
        ball([0.4, 9.5, 0], [1.5, 1.6, 1.5], { ...u, k: 0.5 }),
        limb([0, 0, 0], [-0.1, 5.3, 0], 1.6, 1.5, { ...l, k: 0.5 }),
        ball([-0.7, 2.6, 0], [1.35, 2.6, 1.45], { ...l, k: 0.5 }),
        ball([-0.05, 4.9, 0], [1.85, 0.95, 1.8], { ...l, k: 0.4 }),
      ];
    }),
  ]);
  const trousers = new Layer((p, n, light) => {
    // elöl a comb és a térd kifakult, a szárak alja poros, oldalt varrás fut
    const front = smooth(-0.1, 0.8, n[0]);
    const faded = front * (0.4 * bump(p[1], 15.5, 2.8) + 0.62 * bump(p[1], 11.3, 1.5)) + 0.25 * smooth(0.75, 1, light);
    const dust = 0.5 * smooth(8, 3.6, p[1]);
    const seam = 0.35 * bump(p[0], -0.1, 0.16) * smooth(2.6, 3.2, Math.abs(p[2])) * smooth(20, 19, p[1]);
    let color = mix(cloth([58, 74, 102], light), [122, 134, 150], faded);
    color = mix(color, [92, 80, 66], dust);
    return { color: shade(color, 1 - seam), material: CANVAS };
  })
    .over(legs)
    .bend((d, p) => {
      if (d > 3) return d;
      const near = (y, w) => Math.exp(-(((p[1] - y) / w) ** 2)),
        amount = 0.12 + 0.34 * near(11, 2.4) + 0.4 * near(7, 1.7) + 0.26 * near(18.4, 1.8);
      const fold = 1 - Math.abs(noise(p[0] * 0.5 + 11, p[1] * 0.95 - p[0] * 0.45, p[2] * 0.5) - 0.5) * 3.2;
      return d - amount * fold * 0.75;
    });

  const onHips = { weigh: () => [0, 0, 1] }; // az öv és a táskák nem nyúlnak a combbal
  const belt = new Layer(
    (p, n, light) => ({
      color: shade([54, 38, 30], 0.6 + 0.6 * light * clouds(p[0], p[1] * 2, p[2])),
      material: LEATHER,
    }),
    onHips,
  )
    .over(legs)
    .bend((d, p) => Math.max(d - 0.42, Math.abs(p[1] - 21.6) - 0.5));
  const buckle = new Layer(
    (p, n, light) => ({ color: shade([150, 138, 112], 0.4 + 0.7 * light), material: METAL }),
    onHips,
  )
    .add(block([2.62, 21.6, 0], [0.24, 0.62, 0.8], 0.12))
    .cut(block([2.95, 21.6, 0], [0.24, 0.36, 0.52], 0.08), 0.05);
  const pouches = new Layer(
    (p, n, light) => ({ color: shade(LEATHER_COLOR, 0.5 + 0.65 * light), material: LEATHER }),
    onHips,
  ).add([
    block([0.9, 20.7, 3.55], [0.75, 0.9, 0.5], 0.22, { k: 0 }),
    block([0.9, 21.3, 3.72], [0.82, 0.36, 0.46], 0.14, { k: 0 }),
    block([-0.95, 20.8, 3.5], [0.62, 0.75, 0.45], 0.2, { k: 0 }),
  ]);

  // bakancs
  const boots = new Layer((p, n, light) => {
    const c = mix([46, 37, 33], [96, 76, 58], smooth(0.5, 0.78, clouds(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8)) * 0.7);
    return { color: shade(c, 0.45 + 0.7 * light), material: LEATHER };
  });
  const soles = new Layer((p, n, light) => ({ color: shade([30, 26, 25], 0.5 + 0.6 * light), material: LEATHER }));
  const straps = new Layer((p, n, light) => ({ color: shade([84, 60, 42], 0.45 + 0.7 * light), material: LEATHER }));
  const metal = new Layer((p, n, light) => ({ color: shade([146, 140, 128], 0.4 + 0.7 * light), material: METAL }));
  for (const s of SIDES) {
    const { lower, foot } = leg(s),
      l = { frame: lower },
      f = { frame: foot };
    const shoe = [
      limb([0, 4.8, 0], [0, 9.2, 0], 1.42, 1.2, { ...l, k: 0.3 }),
      ball([-0.35, 6.2, 0], [1.35, 1.7, 1.3], { ...l, k: 0.4 }),
      ring([0, 4.9, 0], 1.32, 0.2, 1, { ...l, k: 0.12 }),
      ball([0, 0, 0], [1.25, 1.2, 1.15], { ...f, k: 0.5 }),
      ball([-0.65, -0.85, 0], [1.1, 1.05, 1.02], { ...f, k: 0.4 }),
      ball([1.2, -0.85, 0], [1.7, 1, 1.12], { ...f, k: 0.5 }),
      ball([2.25, -1.05, s * 0.08], [1.2, 0.85, 1.2], { ...f, k: 0.4 }),
    ];
    boots.add(shoe);
    soles.add([
      block([-0.55, -1.62, 0], [1.2, 0.3, 1.02], 0.24, { ...f, k: 0.1 }),
      block([1.75, -1.7, s * 0.05], [1.78, 0.22, 1.22], 0.2, { ...f, k: 0.3 }),
    ]);
    for (const y of [5.9, 7.7]) {
      straps.add(ring([0, y, 0], y < 7 ? 1.4 : 1.27, 0.2, 1, { ...l, k: 0 }));
      metal.add(block(side(s, [0.55, y, 1.38 - (y - 5.9) * 0.08]), [0.32, 0.32, 0.14], 0.08, { ...l, k: 0 }));
    }
    for (let i = 0; i < 4; i++)
      straps.add(
        limb(
          [1.35 - i * 0.02 + (i > 1 ? (i - 1) * 0.42 : 0), 1.1 - i * 0.55, -0.5],
          [1.35 + (i > 1 ? (i - 1) * 0.42 : 0), 1.2 - i * 0.55, 0.5],
          0.09,
          undefined,
          { ...f, k: 0 },
        ),
      );
  }

  // csuklószorító, a kézmodellek csatlakozását is takarja
  const wraps = new Layer((p, n, light) => ({ color: shade(LEATHER_COLOR, 0.45 + 0.75 * light), material: LEATHER }));
  for (const s of SIDES) {
    const l = { frame: arm(s).lower };
    wraps.add(limb([0, 4.9, 0], [0, 6.75, 0], 0.98, 0.86, { ...l, k: 0 }));
    for (const y of [5, 5.75, 6.6]) wraps.add(ring([0, y, 0], 0.98 - (y - 5) * 0.06, 0.13, 1, { ...l, k: 0.05 }));
    metal.add(block(side(s, [0.1, 5.75, 1.02]), [0.3, 0.26, 0.12], 0.07, { ...l, k: 0 }));
  }

  // haj
  const solids = [...torso(1).flat(9), ...head.shapes.flat(9), ...armShapes(1).slice(0, 2)];
  const solid = (p) => Math.min(...solids.map((shape) => shape.distance(p)));
  const roots = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14 - 0.5) * 2; // elöl, halántéktól halántékig
    roots.push([1.25 - a * a * 0.72, 0.92 - Math.abs(a) ** 2.4 * 0.66, a * 0.95]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12 - 0.5) * 2;
    roots.push([0.55 - a * a * 0.4, 1 - a * a * 0.62, a * 1.05]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12 - 0.5) * 2;
    roots.push([-0.35 - (1 - a * a) * 0.3, 0.8 - a * a * 0.75, a * 1.05]);
  }
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10 - 0.5) * 2;
    roots.push([-1, 0.1 - 0.3 * (i % 2), a * 0.9]);
  }
  const hair = hairCap(new Layer(paintHair([20, 15, 17], [84, 64, 54]), { weigh: weighHair }), skin, 0.3)
    .add(strands({ roots, solid, length: 12.2, width: 0.27, seed: 11 }), 0.06)
    .add(
      strands({
        roots: roots.filter((_, i) => i % 3 === 0),
        solid,
        length: 11,
        width: 0.13,
        seed: 23,
        lift: 0.42,
        wave: 0.3,
      }),
      0.03,
    );
  // néhány kiszabadult tincs a halántéknál
  for (const s of SIDES)
    hair.add([
      chain(
        [
          [1.5, 4.5, s * 1.15],
          [1.95, 4.1, s * 1.4],
          [1.7, 3, s * 1.7],
          [1.35, 1.6, s * 1.75],
          [1.25, 0.2, s * 1.7],
        ],
        [0.1, 0.12, 0.1, 0.08, 0.04],
        { frame: HEAD, k: 0.04, tone: 1 },
      ),
      chain(
        [
          [1.1, 4.4, s * 1.4],
          [1.45, 3.6, s * 1.75],
          [0.95, 2.2, s * 1.98],
          [0.75, 0.4, s * 1.95],
          [0.55, -1, s * 1.9],
        ],
        [0.12, 0.15, 0.13, 0.1, 0.04],
        { frame: HEAD, k: 0.04, tone: 0.8 },
      ),
    ]);
  const brows = new Layer(paintHair([26, 18, 17], [52, 36, 30]), { weigh: () => [4, 4, 1] }).add(
    SIDES.map((s) =>
      chain(
        [
          [2.27, 2.94, s * 0.34],
          [2.2, 3.08, s * 0.78],
          [1.66, 3.04, s * 1.3],
        ],
        [0.09, 0.14, 0.07],
        { frame: HEAD, k: 0.05 },
      ),
    ),
  );
  const whiskers = beard(new Layer(paintHair([30, 21, 19], [92, 62, 46]), { weigh: () => [4, 4, 1] }), skin);

  const inHead = (p) => p[1] > 34.4 || (p[1] > 26.5 && p[0] < -1.9 && Math.abs(p[2]) < 3.6);
  const inHand = ([x, y, z]) => y > 7.25 && y < 13 && Math.hypot(x, z) < 3;
  const wrist = (p) => SIDES.some((s) => inHand(local(s > 0 ? 6 : 8, p)));
  return sculpt({
    layers: [
      trunk,
      skin,
      eyes,
      shirt,
      legs,
      trousers,
      belt,
      buckle,
      pouches,
      boots,
      soles,
      straps,
      metal,
      wraps,
      hair,
      brows,
      whiskers,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-4.6, -0.4, -12.6],
          [5, 35.6, 12.6],
        ],
        cell: 0.21,
        owns: (p) => !inHead(p) && !wrist(p),
      },
      {
        box: [
          [-6.4, 26, -4.2],
          [4, 42.6, 4.2],
        ],
        cell: 0.11,
        owns: inHead,
      },
    ],
  });
}

// Kéz a saját terében (lásd HAND_POSES); a jobb kéz, a balt a játék tükrözi.
export function buildHand(name) {
  const hand = handShapes(HAND_POSES[name], undefined, 1, 1.12);
  const paint = paintSkin({ ...skinTone, dirt: 0 });
  const knuckles = hand.digits.flat(9).filter((shape) => shape.knuckle);
  const skin = new Layer((p, n, light, layer) => {
    const out = paint([p[0], p[1] - 100, p[2]], n, light, layer);
    const red = Math.max(...knuckles.map((k) => smooth(0.18, -0.12, k.distance(p))));
    let color = mix(out.color, [172, 88, 66], red * 0.38);
    if (hand.nails.some((nail) => nail.distance(p) < 0.02)) color = mix(color, [214, 168, 142], 0.65);
    color = mix(color, [66, 46, 36], 0.25 * smooth(0.5, 0.85, clouds(p[0] * 1.1, p[1] * 1.1 + 4, p[2] * 1.1)));
    return { color, material: SKIN };
  });
  addHand(skin, hand);
  return sculpt({
    layers: [skin],
    weigh: () => [0, 0, 1],
    parts: [
      {
        box: [
          [-2, -1.6, -3.2],
          [2.2, 4.8, 1.6],
        ],
        cell: 0.075,
        owns: (p) => p[1] > -0.75,
      },
    ],
  });
}
