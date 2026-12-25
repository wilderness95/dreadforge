// A Kohómester: hamuszürke tűzálló ruha, bőrkötény, vödör formájú vassisak, a hasán kohóajtó, a hátán izzó tégely.
import { ball, block, chain, clouds, limb, noise, ring, rod, tube } from './shapes.js';
import { creases, stack } from './folds.js';
import {
  addBoots,
  addFists,
  armBones,
  both,
  greaves,
  lame,
  legFolds,
  onChest,
  onHead,
  onHips,
  onLowerArm,
  onShin,
  onUpperArm,
  puff,
  sleeveFolds,
  sleeves,
  span,
  trouserLegs,
  wrapped,
} from './gear.js';
import { BONES, CANVAS, HEAD, SIDES, arm, leg, mix, shade, side, smooth, torso, weighBody } from './human.js';
import { around, range } from './kit.js';
import { armour, bump, fabric, leather, metal, rusty } from './paint.js';
import { Layer, sculpt } from './sculpt.js';

const SOOT = [58, 55, 54];
const H = { frame: HEAD };
const at = ([x, y, z]) => [HEAD[12] + x, HEAD[13] + y, z];

// olvadt fém: a közepe sárga, a széle vörös
const molten = (p) => {
  const heat = clouds(p[0] * 0.9, p[1] * 0.9 + 4, p[2] * 0.9);
  return { color: mix([255, 78, 14], [255, 214, 96], smooth(0.4, 0.68, heat)), material: 4 };
};

export function buildForgemaster() {
  const trunk = new Layer(null, { hidden: true }).add(torso(1.3)).add([
    ball([0.7, 24.6, 0], [3.7, 4.4, 4.5], { k: 1.1 }), // has
    ball([-0.3, 29.6, 0], [3.1, 3.8, 4.6], { k: 1 }),
    ball([0, 20.8, 0], [3, 2.3, 4], { k: 0.8 }),
  ]);

  /* ---------- tűzálló ruha ---------- */
  const folds = [
    ...sleeveFolds(31, 0.36),
    ...legFolds(33, 0.34),
    creases(BONES[1], 1, stack({ from: 0, to: 4.4, count: 6, height: 0.26, width: 0.42, seed: 8, spread: 1.2 }), 9),
  ];
  const suit = new Layer(fabric([126, 114, 102], { worn: [168, 156, 138], dust: [58, 44, 36], low: 3 }))
    .over(trunk)
    .add(sleeves(1.42, 5.2))
    .add(trouserLegs(1.36, 6.4), 0.6)
    .bend((d, p) => (d > 2 ? d : d - 0.1 - puff(folds, p)));

  /* ---------- bakancs, lábszárvédő ---------- */
  const boots = new Layer(leather([40, 33, 30], [116, 92, 70]));
  const soles = new Layer((p, n, light) => ({ color: shade([28, 25, 24], 0.5 + 0.6 * light), material: CANVAS }));
  const caps = new Layer(rusty([82, 77, 73], 0.6));
  addBoots({ boots, soles, caps }, 1.36, 5);
  const shinBase = new Layer(null, { hidden: true }).over(boots).add(trouserLegs(1.32, 6.4));
  const iron = armour(SOOT, { rust: [128, 58, 28] });
  const shins = new Layer(iron, onShin),
    shinTrim = new Layer(metal([112, 82, 44], [190, 152, 92]), onShin),
    shinStraps = new Layer(leather([48, 34, 27]), onShin);
  greaves(shins, shinTrim, shinStraps, shinBase, { size: 1.32, thick: 0.42, spread: 1.2 });

  /* ---------- kötény: alul égett, izzó szélű lyukakkal ---------- */
  const hull = new Layer(null, { hidden: true })
    .over(trunk)
    .add(both((s) => [limb([0.5, 0, 0], [0.8, 9.6, 0], 3, 2.7, { frame: leg(s).upper, k: 1.2 })]));
  const hem = (p) => 9.4 + (noise(p[2] * 1.7, 9, 0) - 0.4) * 2.2 + 0.08 * p[2] * p[2];
  const holes = (p) => clouds(p[1] * 0.55, p[2] * 0.62, 11) - smooth(9, 21, p[1]) * 0.4;
  const apronShape = (p) =>
    Math.max(
      Math.abs(p[2]) - (p[1] > 26 ? 2.9 - (p[1] - 26) * 0.1 : 2.9 + (26 - p[1]) * 0.12),
      span(p[1], hem(p), 31.8),
      0.4 - p[0],
      (holes(p) - 0.71) * 3,
    );
  const hide = leather([74, 44, 30], [150, 98, 60], 0.95);
  const apron = new Layer((p, n, light, layer, edge) => {
    const out = hide(p, n, light, layer, edge);
    const burnt = smooth(0.52, 0.68, holes(p)) + smooth(3, 0, p[1] - hem(p)) * 0.7;
    const stitch = bump(-apronShape(p), 0.42, 0.07) * (0.5 + 0.5 * Math.sin(p[1] * 7 + p[2] * 7));
    return {
      ...out,
      color: mix(mix(out.color, [24, 17, 14], Math.min(0.85, burnt)), [170, 138, 96], 0.45 * stitch * (1 - burnt)),
    };
  }).plate(hull, 0.36, apronShape, 0.12);

  /* ---------- kohóajtó a hasán ---------- */
  const door = new Layer(iron, onChest)
    .add(rod([3.2, 27.2, 0], [5.15, 27.2, 0], 2.95, { round: 0.35 }))
    .cut(rod([4.6, 27.2, 0], [6, 27.2, 0], 2.2), 0.08)
    .add(rod([3.2, 27.2, 0], [4.85, 27.2, 0], 1.95, { round: 0.2, k: 0 }))
    .cut(
      [-1.15, -0.38, 0.38, 1.15].map((y) => block([4.7, 27.2 + y, 0], [1.2, 0.2, 1.35], 0.1)),
      0.05,
    );
  const fire = new Layer(molten, onChest).add(rod([3.6, 27.2, 0], [4.35, 27.2, 0], 1.7, { round: 0.2 }));
  const brassBits = new Layer(metal([128, 94, 48], [216, 176, 104]), onChest)
    .add(around(8, (a) => ball([5.1, 27.2 + Math.sin(a) * 2.55, Math.cos(a) * 2.55], 0.24, { k: 0 })))
    .add([
      block([5, 27.2, -2.5], [0.4, 0.5, 0.75], 0.15, { k: 0 }), // zsanér
      limb([5.2, 26.3, 1.2], [5.6, 25.2, 1.9], 0.22, 0.2, { k: 0 }), // retesz
      ball([5.65, 25.1, 1.95], 0.36, { k: 0.1 }),
    ]);
  const harness = new Layer(leather([46, 32, 25], [134, 96, 62]), onChest);
  for (const s of SIDES)
    harness.plate(
      suit,
      0.34,
      (p) => Math.max(Math.abs(p[2] - s * (2.2 + (35 - p[1]) * 0.1)) - 0.62, span(p[1], 24, 36)),
      0.1,
    );

  /* ---------- öv, fogó, kalapács ---------- */
  const belt = new Layer(leather([50, 34, 26]), onHips).plate(hull, 0.6, (p) => span(p[1], 20.2, 22.2), 0.14);
  const buckle = new Layer(metal([128, 94, 48], [210, 170, 100]), onHips)
    .add(block([4.6, 21.2, 0], [0.4, 1.2, 1.5], 0.2))
    .cut(block([5.1, 21.2, 0], [0.35, 0.65, 0.9], 0.1), 0.05);
  const tools = new Layer(rusty([92, 86, 82], 0.5), onHips)
    .add(
      chain(
        [
          [0.6, 20.6, 5.5],
          [1.1, 17.4, 5.9],
          [0.3, 14.6, 5.8],
        ],
        [0.3, 0.32, 0.26],
      ),
    )
    .add(
      chain(
        [
          [1.7, 20.6, 5.5],
          [0.7, 17.4, 5.9],
          [1.7, 14.6, 5.8],
        ],
        [0.3, 0.32, 0.26],
      ),
      0,
    )
    .add([ball([0.9, 17.4, 5.95], 0.46, { k: 0 }), block([-2.1, 15.2, -5.8], [1.7, 0.8, 0.8], 0.2, { k: 0 })], 0.05);
  const handle = new Layer(leather([112, 72, 42], [170, 120, 76]), onHips).add(
    limb([-2.1, 21, -5.4], [-2.1, 14.6, -5.8], 0.32, 0.36),
  );

  /* ---------- vállvas, karvédő, kesztyű ---------- */
  const pauldrons = new Layer(iron, onUpperArm),
    rims = new Layer(metal([128, 94, 48], [210, 170, 100]), onUpperArm);
  const vambraces = new Layer(iron, onLowerArm),
    cuffTrim = new Layer(metal([128, 94, 48], [210, 170, 100]), onLowerArm),
    cuffs = new Layer(leather([64, 42, 30], [140, 98, 62]), onLowerArm);
  for (const s of SIDES) {
    const [upper, lower] = armBones(s),
      u = { frame: arm(s).upper },
      l = { frame: arm(s).lower };
    pauldrons
      .add(ball(side(s, [0, 1.1, 0.7]), [2.9, 2.75, 2.5], u))
      .cut(
        [
          limb(side(s, [0, 1, -0.6]), side(s, [0, 5, -0.2]), 2.05, 2.05, u),
          block(side(s, [0, 5.2, 0]), [5, 2.3, 5], 0.2, u),
          block(side(s, [0, 0.6, -3.2]), [4, 4, 1.8], 0.2, u),
        ],
        0.12,
      );
    rims.add(ring(side(s, [0, 2.6, 0.7]), 2.5, 0.3, 1, { ...u, k: 0 }));
    for (const a of [-1.2, -0.4, 0.4, 1.2])
      rims.add(ball(side(s, [Math.sin(a) * 2.7, 1.5, 0.7 + Math.cos(a) * 2.35]), 0.26, { ...u, k: 0 }), 0);
    lame(pauldrons, null, suit, upper, s, 0.44, { from: 3.4, to: 5.2, spread: 1.6 });
    lame(vambraces, cuffTrim, suit, lower, s, 0.44, { from: 0.9, to: 4.4, spread: 1.7 });
    cuffTrim.plate(suit, 0.54, wrapped(lower, s, { from: 0.8, to: 1.25, spread: 1.75 }), 0.1);
    cuffs.add([
      limb([0, 4.4, 0], [0, 6.8, 0], 1.86, 1.3, { ...l, k: 0 }),
      ring([0, 4.5, 0], 1.78, 0.24, 1, { ...l, k: 0.08 }),
    ]);
  }
  const gloves = addFists(new Layer(leather([58, 38, 28], [146, 100, 62])), 1.5);

  /* ---------- tégely a háton ---------- */
  const pot = new Layer(armour([76, 68, 64], { rust: [136, 62, 28] }), onChest)
    .add(limb([-6.1, 27, 0], [-6.3, 33.4, 0], 2.2, 2.95))
    .add([ring([-6.3, 34, 0], 2.85, 0.42, 1, { k: 0.1 }), ring([-6.15, 29.6, 0], 2.62, 0.3, 1, { k: 0.05 })])
    .cut(limb([-6.3, 33.2, 0], [-6.3, 38, 0], 2.45, 2.8), 0.15)
    // csőr, amelyből kicsordul
    .add(block([-8.9, 34.2, 0], [0.7, 0.45, 0.9], 0.25), 0.3)
    .cut(block([-9, 34.6, 0], [1.6, 0.4, 0.5], 0.2), 0.1);
  const melt = new Layer(molten, onChest).add(rod([-6.3, 32.2, 0], [-6.3, 34.05, 0], 2.55, { round: 0.3 })).add(
    chain(
      [
        [-8.4, 34.2, 0],
        [-9.5, 34, 0],
        [-9.6, 31.8, 0],
        [-9.3, 29.6, 0.1],
      ],
      [0.42, 0.42, 0.3, 0.14],
    ),
    0.2,
  );
  const frame = new Layer(metal([70, 64, 58], [150, 138, 118]), onChest)
    .add(
      both((s) => [
        limb([-3, 34, s * 2.2], [-6.2, 29.6, s * 2.75], 0.3, 0.3),
        limb([-3, 26, s * 2.4], [-6.1, 29.6, s * 2.75], 0.3, 0.3),
        tube(
          [
            [-5.6, 27.2, s * 2.1],
            [-3.4, 25.2, s * 4.6],
            [0.8, 25.4, s * 5],
            [3.6, 26.4, s * 2.9],
          ],
          0.44,
          0.44,
          { k: 0 },
          5,
        ),
      ]),
      0.04,
    )
    .bend((d, p) => (d > 1 || p[0] < -5.5 ? d : d - 0.06 * Math.sin((p[0] + p[1] * 0.5) * 7)));

  /* ---------- fej: vassisak kohóajtóval ---------- */
  const gorget = new Layer(iron, onChest)
    .add([ring([0, 33.4, 0], 2.9, 0.8, 1), ring([0.1, 34.3, 0], 2.5, 0.5, 1, { k: 0.3 })])
    .cut(limb([0, 31, 0], [0, 38, 0], 1.75, 2.1), 0.15);
  const neck = new Layer(fabric([52, 46, 42], { low: -9 }), { weigh: (p) => weighBody(p, [2, 3, 4]) }).add(
    limb([0, 32, 0], at([0, 1.2, 0]), 1.9, 1.8),
  );
  const helmet = new Layer(armour([74, 71, 69], { rust: [132, 62, 30] }), onHead)
    .add([
      rod(at([0.1, -0.1, 0]), at([0.1, 5.7, 0]), 2.55, { round: 0.5 }),
      ring([0.1, 0.1, 0], 2.6, 0.34, 1, { ...H, k: 0.1 }),
      ring([0.1, 4.9, 0], 2.55, 0.26, 1, { ...H, k: 0.05 }),
      block([2.3, 2.7, 0], [0.75, 1.75, 1.7], 0.3, { ...H, k: 0.06 }), // ajtó az arca előtt
      rod(at([-0.7, 5.4, 0]), at([-1.1, 8.2, 0]), 0.72, { k: 0.1, round: 0.12 }), // kémény
      ring([-1.08, 7.9, 0], 0.74, 0.2, 1, { ...H, k: 0.03 }),
    ])
    .cut(rod(at([-0.95, 7.2, 0]), at([-1.15, 9, 0]), 0.46), 0.05)
    .cut(
      [3.75, 3.0, 2.25, 1.5].map((y, i) => block([3, y, 0], [1.6, i ? 0.17 : 0.24, 1.25], 0.08, H)),
      0.05,
    );
  const visor = new Layer(molten, onHead).add([
    block([1.95, 2.7, 0], [0.75, 1.4, 1.3], 0.15, H),
    rod(at([-0.95, 7, 0]), at([-1.05, 7.7, 0]), 0.44, { k: 0 }),
  ]);
  const rivets = new Layer(metal([128, 94, 48], [216, 176, 104]), onHead).add([
    ...both((s) => [
      ...[1.15, 2.7, 4.2].map((y) => ball([3.02, y, s * 1.5], 0.17, { ...H, k: 0 })),
      rod(at([2.4, 1.6, s * 1.75]), at([2.4, 3.8, s * 1.75]), 0.27, { round: 0.06, k: 0 }),
    ]),
    ...range(9, (i) => {
      const a = 0.9 + (i / 8) * (Math.PI * 2 - 1.8);
      return ball([0.1 + 2.62 * Math.cos(a), 4.9, 2.62 * Math.sin(a)], 0.19, { ...H, k: 0 });
    }),
  ]);

  const inHead = (p, m = 0) => p[1] > 34.9 + m && p[0] > -3.4 + m;
  return sculpt({
    layers: [
      trunk,
      suit,
      boots,
      soles,
      caps,
      shinBase,
      shins,
      shinTrim,
      shinStraps,
      hull,
      apron,
      harness,
      door,
      fire,
      brassBits,
      belt,
      buckle,
      tools,
      handle,
      pauldrons,
      rims,
      vambraces,
      cuffTrim,
      cuffs,
      gloves,
      pot,
      melt,
      frame,
      gorget,
      neck,
      helmet,
      visor,
      rivets,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-10.4, -0.4, -13.2],
          [6.4, 36.4, 13.2],
        ],
        cell: 0.175,
        owns: (p) => !inHead(p, 0.14),
      },
      {
        box: [
          [-3.8, 34.4, -3.4],
          [4.4, 46, 3.4],
        ],
        cell: 0.11,
        owns: inHead,
      },
    ],
  });
}
