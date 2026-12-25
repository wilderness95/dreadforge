// A Hajcsár: csuklyás, csupasz karú felügyelő bőrkötényben. A korbácsa nyele külön modell, a szíját a játék rajzolja.
import { ball, block, chain, clouds, inflate, limb, noise, ring, rod } from './shapes.js';
import { creases, stack } from './folds.js';
import {
  addBoots,
  addFists,
  armBones,
  both,
  legFolds,
  onChest,
  onHead,
  onHips,
  onLowerArm,
  onUpperArm,
  puff,
  span,
  trouserLegs,
  wrapped,
} from './gear.js';
import {
  BONES,
  CANVAS,
  HEAD,
  HIDE,
  SIDES,
  arm,
  armShapes,
  headShapes,
  leg,
  local,
  mix,
  paintSkin,
  shade,
  smooth,
  torso,
  weighBody,
} from './human.js';
import { finish } from './kit.js';
import { armour, bump, fabric, glow, leather, metal, rusty } from './paint.js';
import { Layer, sculpt } from './sculpt.js';

const H = { frame: HEAD };
const at = ([x, y, z]) => [HEAD[12] + x, HEAD[13] + y, z];

export function buildDriver() {
  const trunk = new Layer(null, { hidden: true }).add(torso(1.28)).add([
    ball([0.9, 24, 0], [3.2, 3.9, 3.9], { k: 1.1 }), // has
    ball([-0.4, 29.4, 0], [3, 3.7, 4.4], { k: 1 }),
    ball([0, 20.8, 0], [2.7, 2.2, 3.7], { k: 0.8 }),
  ]);
  const tone = paintSkin({ base: [170, 114, 90], dark: [70, 36, 30], dirt: 0.75 });
  // régi ostornyomok a karján
  const scars = (p) => {
    const s = p[2] > 0 ? 1 : -1,
      q = local(s > 0 ? 5 : 7, p);
    return q[1] > 1 && q[1] < 6.5
      ? smooth(0.09, 0.02, Math.abs(((q[1] * 0.9 + q[0] * 0.8 + 10) % 1.7) - 0.85)) *
          smooth(0.5, 0.6, noise(q[1], q[0], 3))
      : 0;
  };
  const skin = new Layer((p, n, light, layer, edge) => {
    const out = tone(p, n, light, layer, edge);
    return { ...out, color: mix(out.color, [206, 146, 126], 0.6 * scars(p)) };
  })
    .over(trunk)
    .add(armShapes(1.3), 0.35);

  /* ---------- kötény, hevederek ---------- */
  const folds = creases(
    BONES[1],
    1,
    stack({ from: -1, to: 4, count: 6, height: 0.2, width: 0.4, seed: 12, spread: 1 }),
    9,
  );
  const under = legFolds(17, 0.3);
  const trousers = new Layer(fabric([62, 52, 48], { worn: [108, 92, 82], dust: [80, 62, 46], low: 0 }))
    .add(trouserLegs(1.12, 6.2))
    .bend((d, p) => (d > 2 ? d : d - puff(under, p)));
  const hull = new Layer(null, { hidden: true })
    .over(trunk)
    .add(both((s) => [limb([0.5, 0, 0], [0.8, 9.6, 0], 2.7, 2.5, { frame: leg(s).upper, k: 1.2 })]));
  const hem = (p) => 10.6 + (noise(p[2] * 1.5, 4, 0) - 0.4) * 1.8 + 0.1 * p[2] * p[2];
  const apronShape = (p) =>
    Math.max(
      Math.abs(p[2]) - (p[1] > 25 ? 2.5 - (p[1] - 25) * 0.1 : 2.5 + (25 - p[1]) * 0.12),
      span(p[1], hem(p), 31.4),
      0.4 - p[0],
    );
  const apronPaint = leather([88, 50, 32], [168, 112, 70], 0.95);
  const apron = new Layer((p, n, light, layer, edge) => {
    const out = apronPaint(p, n, light, layer, edge),
      rim = -apronShape(p);
    // varrás a szélén, sötét, régi foltok lejjebb
    const stitch = bump(rim, 0.42, 0.07) * (0.5 + 0.5 * Math.sin(p[1] * 7 + p[2] * 7));
    const stain = smooth(0.52, 0.7, clouds(p[1] * 0.35, p[2] * 0.4, 6)) * smooth(26, 16, p[1]);
    return {
      ...out,
      color: mix(mix(out.color, shade([44, 16, 12], 0.5 + 0.5 * light), 0.75 * stain), [176, 146, 104], 0.55 * stitch),
    };
  })
    .plate(hull, 0.34, apronShape, 0.12)
    .bend((d, p) => (d > 1 ? d : d - 0.6 * folds(p)));
  const straps = new Layer(leather([48, 32, 24], [136, 98, 64]), onChest);
  for (const s of SIDES)
    straps
      .plate(
        skin,
        0.3,
        (p) => Math.max(Math.abs(p[2] - s * (1.6 + (34 - p[1]) * 0.12)) - 0.55, 1.2 - p[0], span(p[1], 30, 35)),
        0.1,
      )
      // hátul kereszt
      .plate(
        skin,
        0.3,
        (p) => Math.max(Math.abs(p[2] - s * (30.6 - p[1]) * 0.55) * 0.88 - 0.55, p[0] + 0.2, span(p[1], 22, 35)),
        0.1,
      );
  const studs = new Layer(metal([128, 104, 62], [196, 168, 110]), onChest);
  for (const s of SIDES)
    for (const y of [30.6, 32, 33.2]) studs.add(ball(straps.snap([4, y, s * (1.6 + (34 - y) * 0.12)]), 0.22, { k: 0 }));

  /* ---------- öv: kulcskarika, lánc ---------- */
  const belt = new Layer(leather([44, 30, 24]), onHips).plate(hull, 0.62, (p) => span(p[1], 20.4, 22.2), 0.14);
  const buckle = new Layer(metal([120, 98, 56], [190, 164, 104]), onHips)
    .add(block([4.3, 21.3, 0], [0.4, 1.15, 1.35], 0.2))
    .cut(block([4.8, 21.3, 0], [0.3, 0.6, 0.8], 0.1), 0.05)
    .add(ball([4.45, 21.3, 0], [0.24, 0.42, 0.42]), 0.03);
  const keys = new Layer(metal([106, 98, 88], [186, 176, 158]), onHips).add([
    ring([1.6, 18.9, 4.7], 1.15, 0.16, 2),
    ...[-0.5, 0, 0.55].map((x, i) =>
      [
        limb([1.6 + x, 17.8, 4.8 + i * 0.14], [1.6 + x * 1.7, 15.6 - (i % 2) * 0.5, 4.9 + i * 0.14], 0.17, 0.17, {
          k: 0.03,
        }),
        block([1.85 + x * 1.7, 15.9 - (i % 2) * 0.5, 4.9 + i * 0.14], [0.34, 0.3, 0.1], 0.05, { k: 0.02 }),
        ring([1.6 + x * 0.9, 17.9, 4.8 + i * 0.14], 0.32, 0.12, 2, { k: 0.02 }),
      ].flat(),
    ),
  ]);
  const chainLoop = new Layer(rusty([92, 86, 82]), onHips).add(
    Array.from({ length: 12 }, (_, i) => {
      const t = i / 11,
        x = 2.8 - t * 5.6,
        y = 20.2 - Math.sin(t * Math.PI) * 3.4;
      return ring([x, y, -4.6 - 0.5 * Math.sin(t * Math.PI)], 0.42, 0.15, i % 2 ? 2 : 0, { k: 0 });
    }),
  );

  /* ---------- vállvas, karvédő, kesztyű, bakancs ---------- */
  const iron = new Layer(armour([92, 66, 52]), onUpperArm);
  const [near] = armBones(-1);
  for (const [i, [from, to]] of [
    [-2.2, 1.3],
    [0.9, 2.7],
    [2.3, 4.1],
  ].entries())
    iron.plate(skin, 0.7 - i * 0.12, wrapped(near, -1, { from, to, spread: 1.9 - i * 0.15, reach: 4 }), 0.14);
  const spikes = new Layer(metal([112, 106, 98], [196, 188, 172]), onUpperArm).add(
    [
      [-0.9, -0.6, 1.9],
      [0, -1.2, 1.7],
      [0.9, -0.5, 1.9],
    ].map(([x, y, out]) =>
      limb([x, y + 0.7, out - 0.4], [x * 1.9, y - 1.7, out + 1.6], 0.46, 0.05, { frame: arm(-1).upper, k: 0 }),
    ),
  );
  const bracers = new Layer(leather([58, 38, 27], [148, 106, 70], 0.9), onLowerArm);
  const bands = new Layer(armour([84, 74, 68]), onLowerArm);
  for (const s of SIDES) {
    const [, lower] = armBones(s);
    bracers.plate(skin, 0.34, wrapped(lower, s, { from: 2.4, to: 6.3 }), 0.12);
    for (const y of [2.6, 4.2, 5.7]) bands.plate(skin, 0.5, wrapped(lower, s, { from: y, to: y + 0.55 }), 0.1);
  }
  const gloves = addFists(new Layer(leather([42, 30, 25], [124, 92, 66])), 1.26);
  const boots = new Layer(leather([46, 34, 28], [128, 96, 68], 0.9));
  const soles = new Layer((p, n, light) => ({ color: shade([30, 26, 25], 0.5 + 0.6 * light), material: CANVAS }));
  const caps = new Layer(rusty([88, 82, 78], 0.6));
  addBoots({ boots, soles, caps }, 1.2, 5);
  const cuffsIron = new Layer(rusty([84, 78, 74]), {}).add(
    both((s) => ring([0, 5.2, 0], 1.75, 0.3, 1, { frame: leg(s).lower })),
  );

  /* ---------- csuklya, vasszájkosár, szemüveg ---------- */
  const skull = headShapes({ jaw: 1.25, ears: false, brow: 1.3 });
  const hood = new Layer(leather([58, 36, 28], [142, 98, 66], 0.85), { weigh: (p) => weighBody(p, [2, 3, 4]) })
    .add(skull.shapes.map((shape) => inflate(shape, 0.24)))
    .add([
      ball([-0.5, 3.4, 0], [2.55, 2.35, 2.25], { ...H, k: 0.3 }),
      limb([-0.4, 33.2, 0], [-0.3, 36, 0], 3, 2.2, { k: 0.8 }),
      ...both((s) => ball([-0.3, 32.3, s * 2.4], [2.3, 1, 2], { k: 0.8 })),
    ])
    .bend((d, p) => {
      if (d > 1) return d;
      const q = local(4, p);
      // középvarrás, ráncok a nyakon
      const seam = 0.1 * bump(q[2], 0, 0.09) * smooth(2.8, 3.6, q[1]);
      const wrinkles = 0.14 * Math.sin(p[1] * 4 + Math.sin(Math.atan2(p[2], p[0]) * 3) * 1.5) * smooth(36, 34, p[1]);
      return Math.max(d - seam - wrinkles, 31.6 + 0.5 * noise(p[0], 1, p[2]) - p[1]);
    });
  const laces = new Layer(leather([32, 24, 20]), onHead).add(
    Array.from({ length: 5 }, (_, i) =>
      limb([-0.2 - i * 0.55, 5.72 - i * i * 0.075, -0.32], [-0.45 - i * 0.55, 5.72 - i * i * 0.075, 0.32], 0.09, 0.09, {
        ...H,
        k: 0,
      }),
    ),
  );
  const muzzle = new Layer(rusty([96, 88, 82], 0.7), onHead)
    .add([ball([1.5, 0.9, 0], [1.75, 1.25, 1.75], H)])
    .cut([ball([1.1, 1.0, 0], [1.5, 1.05, 1.5], H), block([1.8, 2.45, 0], [3, 0.65, 3], 0.1, H)], 0.06)
    // függőleges rések
    .cut(
      [-0.95, -0.48, 0, 0.48, 0.95].map((z) => block([2.9, 0.75, z], [1, 0.62, 0.11], 0.05, H)),
      0.04,
    )
    .add(
      both((s) => ball([0.4, 1.6, s * 1.92], 0.3, { ...H, k: 0.02 })),
      0.02,
    );
  const muzzleStraps = new Layer(leather([36, 26, 22]), onHead).plate(
    hood,
    0.2,
    (p) => {
      const q = local(4, p);
      return Math.max(Math.abs(q[1] - 1.7) - 0.3, q[0] - 1);
    },
    0.06,
  );
  const frames = new Layer(metal([112, 90, 56], [182, 156, 104]), onHead);
  const lenses = new Layer(glow([255, 62, 20]), onHead);
  for (const s of SIDES) {
    const a = [2.0, 2.55, s * 0.84],
      go = (t) => at(a.map((v, i) => v + [0.86, 0, s * 0.46][i] * t));
    frames.add(rod(go(0), go(0.62), 0.72, { hollow: 0.2, round: 0.07, k: 0 }));
    lenses.add(rod(go(0), go(0.5), 0.55, { round: 0.2, k: 0 }));
  }
  frames.add(limb(at([2.4, 2.6, -0.3]), at([2.4, 2.6, 0.3]), 0.16));
  const goggles = new Layer(leather([40, 30, 25]), onHead).plate(
    hood,
    0.18,
    (p) => {
      const q = local(4, p);
      return Math.max(Math.abs(q[1] - 2.6) - 0.34, q[0] - 2.1);
    },
    0.06,
  );
  const collar = new Layer(rusty([92, 84, 78], 0.65), { weigh: () => [3, 2, 0.5] })
    .add([ring([0, 33.9, 0], 2.7, 0.42, 1), ring([0, 33.2, 0], 2.85, 0.42, 1, { k: 0.2 })])
    .add(
      both((s) => [
        limb([1.9, 33.6, s * 2], [2.7, 34, s * 2.9], 0.36, 0.05, { k: 0 }),
        limb([-1.6, 33.6, s * 2.3], [-2.4, 34, s * 3.3], 0.36, 0.05, { k: 0 }),
      ]),
      0,
    );

  const headPart = (p, m = 0) => p[1] > 34.4 + m;
  return sculpt({
    layers: [
      trunk,
      skin,
      trousers,
      hull,
      apron,
      straps,
      studs,
      belt,
      buckle,
      keys,
      chainLoop,
      iron,
      spikes,
      bracers,
      bands,
      gloves,
      boots,
      soles,
      caps,
      cuffsIron,
      hood,
      laces,
      muzzle,
      muzzleStraps,
      goggles,
      frames,
      lenses,
      collar,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-5.6, -0.4, -13.4],
          [6, 35.6, 13.4],
        ],
        cell: 0.17,
        owns: (p) => !headPart(p, 0.14),
      },
      {
        box: [
          [-4.4, 33.6, -3.9],
          [4.6, 42, 3.9],
        ],
        cell: 0.11,
        owns: headPart,
      },
    ],
  });
}

// A korbács nyele: az x tengely mentén, a vége felől indul a szíj.
export function buildWhip() {
  const wrap = new Layer((p, n, light, layer, edge) => ({
    color: shade(
      mix([64, 40, 28], [150, 104, 66], smooth(0.05, 0.3, edge)),
      (0.4 + 0.65 * light) * (0.8 + 0.2 * Math.sin(p[0] * 9 + Math.atan2(p[2], p[1] + 0.7) * 2)),
    ),
    material: HIDE,
  }))
    .add(limb([-3.4, -0.7, 0], [2.6, -0.7, 0], 0.5, 0.4))
    .bend((d, p) => (d > 0.6 ? d : d - 0.06 * Math.sin(p[0] * 9 + Math.atan2(p[2], p[1] + 0.7) * 2)));
  const ends = new Layer(metal([122, 98, 56], [196, 168, 108])).add([
    ball([-3.7, -0.7, 0], [0.62, 0.7, 0.7]),
    ring([-3, -0.7, 0], 0.5, 0.16, 0),
    ring([2.5, -0.7, 0], 0.42, 0.16, 0),
  ]);
  const knot = new Layer(leather([52, 34, 25])).add(
    chain(
      [
        [2.6, -0.7, 0],
        [3.4, -0.72, 0],
        [4.4, -0.8, 0],
      ],
      [0.36, 0.44, 0.24],
    ),
  );
  return finish(
    [wrap, ends, knot],
    [
      [-4.6, -1.8, -1.1],
      [4.8, 0.4, 1.1],
    ],
    0.1,
  );
}
