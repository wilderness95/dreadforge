// Az Őr: gázálarcos, hosszú kabátos katona rohamsisakban, mellvérttel, a hátán két palackkal.
import { ball, block, clouds, limb, noise, ring, rod, tube } from './shapes.js';
import { creases, stack } from './folds.js';
import {
  addBoots,
  addFists,
  armBones,
  both,
  drapes,
  legFolds,
  onChest,
  onHead,
  onHips,
  onLowerArm,
  onShin,
  onUpperArm,
  pouch,
  puff,
  skirt,
  sleeveFolds,
  sleeves,
  span,
  trouserLegs,
  wrapped,
} from './gear.js';
import { BONES, CANVAS, HEAD, SIDES, arm, headShapes, leg, local, shade, smooth, torso, weighBody } from './human.js';
import { armour, bump, fabric, glow, leather, metal } from './paint.js';
import { Layer, sculpt } from './sculpt.js';

const COAT = [100, 98, 71];

export function buildGuard() {
  const trunk = new Layer(null, { hidden: true })
    .add(torso(1.08))
    .add([ball([0, 24.4, 0], [2.6, 3.6, 3.3], { k: 1 }), ball([0, 21, 0], [2.6, 2, 3.5], { k: 0.8 })]);

  /* ---------- kabát ---------- */
  const drape = both((s) =>
    drapes(leg(s).upper, s, 0.5, 9, [
      [-2.5, 0.3, 0.4],
      [-1.75, 0.34, 0.42],
      [-1.05, 0.26, 0.4],
      [-0.4, 0.34, 0.45],
      [0.35, 0.3, 0.42],
      [1.05, 0.34, 0.45],
      [1.8, 0.26, 0.4],
      [2.5, 0.3, 0.4],
    ]),
  );
  const coatFolds = [
    ...sleeveFolds(4, 0.3),
    creases(BONES[1], 1, stack({ from: 1.2, to: 4.4, count: 7, height: 0.24, width: 0.36, seed: 31, spread: 1.1 }), 9),
  ];
  const hem = (p) => 9.5 + (noise(p[0] * 1.3, 2, p[2] * 1.3) - 0.35) * 1.5 - 0.25 * Math.abs(p[0]);
  const coat = new Layer((p, n, light, layer, edge) => {
    const out = fabric(COAT, { worn: [126, 128, 96], dust: [84, 70, 52], low: 8 })(p, n, light, layer, edge);
    const inside = p[1] < 18 && light < 0.5 ? 0.6 : 1;
    // dupla varrás a szegély fölött
    const stitch = bump(p[1] - hem(p), 0.75, 0.1) + bump(p[1] - hem(p), 1.05, 0.1);
    return { ...out, color: shade(out.color, inside * (1 - 0.3 * Math.min(1, stitch))) };
  })
    .over(trunk)
    .add(sleeves(1.02, 5.2))
    .add(both((s) => [skirt(leg(s).upper, { from: 0.4, to: 11.4, top: 2.25, bottom: 3.0, k: 1 })]))
    .bend((d, p) => (d > 2 ? d : Math.max(d - 0.12 - puff(coatFolds, p) - puff(drape, p), hem(p) - p[1])))
    // a szárnyak belül üregesek, elöl-hátul nyitottak
    .cut(
      both((s) => limb([0, 6.5, 0], [0, 13, 0], 1.7, 2.75, { frame: leg(s).upper })),
      0.05,
    )
    .cut([block([0, 12, 0], [5, 7.6, 0.22], 0.1)], 0.12);
  const lapels = new Layer(fabric(shade(COAT, 0.8), { worn: [118, 118, 90], low: -9 }), onChest).plate(coat, 0.3, (p) =>
    Math.max(Math.abs(Math.abs(p[2]) - 1.5 - (31.6 - p[1]) * -0.25) - 0.8, span(p[1], 29.4, 33.4), 0.2 - p[0]),
  );

  /* ---------- nadrág, bakancs, lábszárvédő ---------- */
  const under = legFolds(5, 0.26);
  const trousers = new Layer(fabric([72, 70, 58], { low: 0 }))
    .add(trouserLegs(0.92, 6))
    .bend((d, p) => (d > 2 ? d : d - puff(under, p)));
  const boots = new Layer(leather([46, 38, 32], [122, 96, 72], 0.85));
  const soles = new Layer((p, n, light) => ({ color: shade([32, 28, 27], 0.5 + 0.6 * light), material: CANVAS }));
  const caps = new Layer(metal([58, 55, 51], [112, 106, 96]));
  addBoots({ boots, soles, caps }, 1.06, 5);
  const shin = new Layer(armour([93, 96, 75]), onShin);
  const kneeStraps = new Layer(leather([50, 36, 28]), onShin);
  const base = new Layer(null, { hidden: true }).over(boots).add(trouserLegs(0.92, 6));
  for (const s of SIDES) {
    const bone = s > 0 ? 10 : 13,
      front = -Math.PI / 2;
    shin
      .plate(base, 0.36, wrapped(bone, s, { from: 1.6, to: 7.4, spread: 1.15, turn: front }), 0.12)
      .plate(base, 0.5, wrapped(bone, s, { from: 1.4, to: 2.1, spread: 1.2, turn: front }), 0.12)
      .plate(base, 0.5, wrapped(bone, s, { from: 6.9, to: 7.6, spread: 1.2, turn: front }), 0.12)
      .add(ball([1.35, 0, 0], [0.75, 1.15, 1.25], { frame: leg(s).lower, k: 0.05 }))
      .add(limb([1.75, 1.9, 0], [1.6, 7.2, 0], 0.26, 0.2, { frame: leg(s).lower, k: 0.15 }), 0.15);
    for (const y of [2.9, 5.9]) kneeStraps.plate(base, 0.22, wrapped(bone, s, { from: y, to: y + 0.55 }), 0.08);
  }

  /* ---------- páncél ---------- */
  // a mellvérten a vörös szem jele
  const eye = (p, n) => {
    if (n[0] < 0.4 || p[0] < 1.5) return undefined;
    const y = p[1] - 28.9,
      z = p[2],
      lid = Math.hypot(z / 2.15, y / 1.15),
      iris = Math.hypot(z, y);
    if (iris < 0.42) return [24, 14, 12];
    if (iris < 0.85) return [156, 138, 106];
    return lid < 1 ? [122, 24, 18] : undefined;
  };
  const cuirass = new Layer(armour([102, 105, 85], { mark: eye }), onChest)
    .plate(
      coat,
      0.5,
      (p) =>
        Math.max(span(p[1], 25.2, 31.9 - 0.16 * p[2] * p[2]), Math.abs(p[2]) - 3.5 + 0.12 * (29 - p[1]), 0.6 - p[0]),
      0.16,
    )
    .plate(coat, 0.66, (p) => Math.max(span(p[1], 25.1, 25.8), Math.abs(p[2]) - 3.2, 0.7 - p[0]), 0.12)
    .plate(
      coat,
      0.66,
      (p) => Math.max(span(p[1] + 0.16 * p[2] * p[2], 31.2, 31.95), Math.abs(p[2]) - 3.1, 0.6 - p[0]),
      0.12,
    )
    // hasi lemezek
    .plate(coat, 0.42, (p) => Math.max(span(p[1], 23.9, 25.3), Math.abs(p[2]) - 2.6, 0.9 - p[0]), 0.12)
    .plate(coat, 0.32, (p) => Math.max(span(p[1], 22.7, 24.1), Math.abs(p[2]) - 2.3, 0.9 - p[0]), 0.12);
  const rivets = new Layer(metal([84, 79, 69]), onChest);
  for (const [y, z] of [
    [30.6, 2.5],
    [28.8, 3],
    [27, 2.85],
    [25.45, 2.4],
    [25.45, 1.2],
    [24.5, 2.1],
    [23.3, 1.9],
  ])
    for (const s of SIDES) rivets.add(ball(cuirass.snap([4, y, s * z]), 0.2, { k: 0 }));
  const shoulders = new Layer(armour([93, 96, 75]), onUpperArm);
  const vambraces = new Layer(armour([93, 96, 75]), onLowerArm);
  const cuffs = new Layer(leather([50, 38, 30], [128, 98, 70]), onLowerArm);
  for (const s of SIDES) {
    const [upper, lower] = armBones(s);
    for (const [i, [from, to]] of [
      [-1.8, 1.4],
      [1.0, 2.6],
      [2.2, 3.8],
    ].entries())
      shoulders.plate(coat, 0.62 - i * 0.13, wrapped(upper, s, { from, to, spread: 1.75 - i * 0.15 }), 0.14);
    shoulders.plate(coat, 0.74, wrapped(upper, s, { from: 1.0, to: 1.5, spread: 1.75 }), 0.12);
    vambraces
      .plate(coat, 0.34, wrapped(lower, s, { from: 1.2, to: 4.7, spread: 1.5 }), 0.12)
      .plate(coat, 0.46, wrapped(lower, s, { from: 4.2, to: 4.8, spread: 1.55 }), 0.12);
    cuffs
      .add(limb([0, 4.6, 0], [0, 6.6, 0], 1.18, 0.98, { frame: arm(s).lower, k: 0 }))
      .add(ring([0, 4.85, 0], 1.2, 0.16, 1, { frame: arm(s).lower, k: 0.06 }));
    for (const y of [1.7, 3.6]) cuffs.plate(coat, 0.2, wrapped(lower, s, { from: y, to: y + 0.5 }), 0.08);
  }
  const gloves = addFists(new Layer(leather([44, 35, 30], [116, 90, 66])), 1.2);

  /* ---------- öv, táskák, hevederek ---------- */
  const belt = new Layer(leather([54, 38, 28]), onHips).plate(
    coat,
    0.34,
    (p) => Math.max(span(p[1], 21.1, 22.3), Math.abs(p[2]) - 4.8),
    0.1,
  );
  const straps = new Layer(leather([58, 42, 30]), onChest);
  for (const s of SIDES)
    straps.plate(coat, 0.26, (p) => Math.max(Math.abs(p[2] - s * 2.35) - 0.42, p[0] - 0.9, span(p[1], 24, 34.6)), 0.08);
  const buckle = new Layer(metal([100, 84, 50], [160, 140, 92]), onHips)
    .add(block([3.05, 21.7, 0], [0.22, 0.72, 0.95], 0.12))
    .cut(ball([3.3, 21.7, 0], [0.2, 0.36, 0.5]), 0.04);
  const pouches = new Layer(leather([82, 62, 42], [156, 122, 82]), onHips).add(
    both((s) =>
      [
        [1.75, 20.5, 5],
        [-0.2, 20.5, 6],
      ].map((at) => pouch(coat, s, at, [0.78, 1.05, 0.55])),
    ),
  );

  /* ---------- hátipalackok ---------- */
  const tanks = new Layer(armour([105, 75, 45]), onChest).add(
    both((s) => [
      limb([-3.7, 26, s * 1.25], [-3.7, 31.6, s * 1.25], 1.12, 1.12, { k: 0 }),
      ring([-3.7, 27, s * 1.25], 1.1, 0.13, 1, { k: 0.04 }),
      ring([-3.7, 30.6, s * 1.25], 1.1, 0.13, 1, { k: 0.04 }),
    ]),
  );
  const valves = new Layer(metal([84, 77, 64]), onChest)
    .add(
      both((s) => [
        rod([-3.7, 32.4, s * 1.25], [-3.7, 33.5, s * 1.25], 0.34, { k: 0 }),
        rod([-3.7, 33.2, s * 0.75], [-3.7, 33.2, s * 1.75], 0.26, { k: 0 }),
      ]),
    )
    .add(limb([-3.7, 33.2, -1.2], [-3.7, 33.2, 1.2], 0.2), 0)
    .add([block([-3.1, 28.8, 0], [0.7, 2.6, 0.5], 0.15, { k: 0 })]);

  /* ---------- fej: gallér, álarc, sisak ---------- */
  const collar = new Layer(fabric([62, 58, 44], { worn: [116, 108, 82], low: -9 }), {
    weigh: (p) => weighBody(p, [2, 3]),
  })
    .add([
      ring([-0.1, 33.4, 0], 1.95, 0.95, 1),
      ring([0.1, 34.5, 0], 1.75, 0.75, 1, { k: 0.3 }),
      ring([-0.2, 32.7, 0], 2.6, 0.7, 1, { k: 0.4 }),
    ])
    .bend((d, p) => {
      if (d > 1.2) return d;
      const a = Math.atan2(p[2], p[0]);
      return d - 0.2 * Math.sin(p[1] * 4.2 + Math.sin(a * 3) * 1.4) * (0.6 + 0.4 * Math.sin(a * 5 + 1));
    });
  const skull = headShapes({ jaw: 1.05, ears: false });
  const H = { frame: HEAD };
  const mask = new Layer(leather([40, 38, 38], [104, 98, 92], 0.6), onHead)
    .add(skull.shapes.map((shape) => ({ ...shape, distance: (p) => shape.distance(p) - 0.12 })))
    .add([
      ball([1.95, 1.35, 0], [1.05, 0.95, 1.05], { ...H, k: 0.35 }),
      limb([2.1, 1.3, 0], [2.95, 0.85, 0], 0.72, 0.72, { ...H, k: 0.3 }),
      ...both((s) => [
        ball([1.85, 2.5, s * 0.78], [0.62, 0.78, 0.7], { ...H, k: 0.2 }),
        rod(
          [1.6, 1.05, s * 0.9].map((v, i) => v + HEAD[12 + i]),
          [1.75, 1.0, s * 1.75].map((v, i) => v + HEAD[12 + i]),
          0.42,
          { k: 0.06 },
        ),
      ]),
    ])
    .bend((d, p) => {
      if (d > 1) return d;
      const q = local(4, p);
      // redők az álarc gumiján, pántok hátrafelé
      const ribs = 0.06 * Math.sin(q[1] * 9 + q[0] * 3) * smooth(0.6, 1.4, Math.abs(q[2])) * smooth(2.2, 1.2, q[1]);
      return d - ribs - 0.1 * smooth(0.3, 0.2, Math.abs(q[1] - 2.35 - q[0] * 0.1)) * smooth(0.6, 0.2, q[0]);
    });
  const at = ([x, y, z]) => [HEAD[12] + x, HEAD[13] + y, z];
  const filter = new Layer(armour([100, 99, 85]), onHead)
    .add([
      rod(at([2.85, 0.92, 0]), at([4.15, 0.25, 0]), 0.86, { round: 0.14 }),
      rod(at([3.05, 0.82, 0]), at([3.3, 0.69, 0]), 0.98, { round: 0.08, k: 0 }),
      rod(at([3.85, 0.4, 0]), at([4.1, 0.27, 0]), 0.96, { round: 0.08, k: 0 }),
    ])
    // rácsos eleje
    .cut(
      [0.25, 0.55].map((r) => rod(at([3.95, 0.35, 0]), at([4.4, 0.12, 0]), r + 0.09, { hollow: 0.16, round: 0.04 })),
      0.02,
    );
  const frames = new Layer(metal([78, 70, 56], [140, 128, 102]), onHead);
  const lenses = new Layer(glow([255, 128, 26]), onHead);
  for (const s of SIDES) {
    const a = [2.2, 2.55, s * 0.86],
      out = [0.86, 0.02, s * 0.5];
    const go = (t) => at(a.map((v, i) => v + out[i] * t));
    frames.add(rod(go(0), go(0.42), 0.68, { hollow: 0.2, round: 0.06, k: 0 }));
    lenses.add(rod(go(0), go(0.38), 0.52, { round: 0.12, k: 0 }));
    frames.add(rod(at([1.72, 1.0, s * 1.7]), at([1.75, 1.0, s * 1.95]), 0.34, { k: 0 }));
  }
  const hose = tube(
    [at([2.7, 0.55, 0.5]), at([2.9, -0.7, 1.2]), [2.9, 33, 2], [1.6, 32, 3], [-1, 32.6, 3.1], [-3.4, 33.2, 1.9]],
    0.34,
    0.34,
    { k: 0.02 },
    5,
  );
  const pipe = new Layer(leather([44, 42, 42], [120, 112, 104], 0.7), {
    weigh: (p) => [4, 2, smooth(32.6, 35.2, p[1]) * smooth(0.8, 2.4, p[0])],
  })
    .add(hose)
    .bend((d, p) => (d > 1 ? d : d - 0.07 * Math.sin((p[0] + p[1] * 1.2) * 8)));
  const helmetPaint = armour([90, 96, 67], {
    wear: 0.95,
    mark: (p) => {
      const q = local(4, p);
      // fehér sáv körben
      return Math.abs(q[1] - 4.05 - 0.1 * q[0]) < 0.17 ? [128, 120, 100] : undefined;
    },
  });
  const helmet = new Layer(helmetPaint, onHead)
    .add([
      ball([-0.3, 3.95, 0], [2.72, 2.35, 2.3], H),
      ball([-0.35, 3.1, 0], [3.1, 0.75, 2.75], { ...H, k: 0.9 }),
      ball([-1.3, 2.4, 0], [2.0, 1.5, 2.55], { ...H, k: 0.7 }),
    ])
    .cut(
      [block([2.6, 1.2, 0], [2.2, 1.95, 4], 0.3, { ...H, tilt: -0.1 }), ball([-0.3, 2.2, 0], [2.35, 2.6, 1.95], H)],
      0.1,
    )
    .bend((d, p) => {
      if (d > 1) return d;
      const q = local(4, p);
      if (q[1] < 1.5) return Math.max(d, 1.5 - q[1]);
      return (
        d -
        0.1 * (clouds(q[0] * 0.8, q[1] * 0.8, q[2] * 0.8 + 4) - 0.5) -
        0.1 * Math.exp(-(((q[2] - 0) / 0.22) ** 2)) * smooth(4.6, 5.4, q[1])
      );
    })
    .add(both((s) => rod(at([-0.4, 4.2, s * 2.0]), at([-0.4, 4.25, s * 2.55]), 0.3, { k: 0.08 })));
  const chinStrap = new Layer(leather([56, 42, 32]), onHead).add(
    both((s) =>
      tube(
        [
          [0.1, 2.4, s * 2.0],
          [0.4, 1, s * 1.75],
          [0.9, -0.3, s * 0.9],
          [1.0, -0.55, 0],
        ],
        0.17,
        0.17,
        { ...H, k: 0 },
        3,
      ),
    ),
  );

  const inHead = (p, m = 0) => p[1] > 34.6 + m || (p[1] > 33 + m && p[0] > 2.4 + m);
  return sculpt({
    layers: [
      trunk,
      coat,
      lapels,
      trousers,
      boots,
      soles,
      caps,
      base,
      shin,
      kneeStraps,
      cuirass,
      rivets,
      shoulders,
      vambraces,
      cuffs,
      gloves,
      belt,
      straps,
      buckle,
      pouches,
      tanks,
      valves,
      collar,
      mask,
      filter,
      frames,
      lenses,
      pipe,
      helmet,
      chinStrap,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-5.4, -0.4, -12.8],
          [5.4, 36, 12.8],
        ],
        cell: 0.165,
        owns: (p) => !inHead(p, 0.14),
      },
      {
        box: [
          [-4.2, 32.6, -3.4],
          [5.4, 41.6, 3.4],
        ],
        cell: 0.11,
        owns: inHead,
      },
    ],
  });
}
