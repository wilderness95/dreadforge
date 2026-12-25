// A Páncélos: vörösre festett bányagép-páncél, hegesztőmaszk két szarvval, mellén izzó reaktor, hátán motor.
import { ball, block, clouds, limb, ring, rod, tube } from './shapes.js';
import { creases, stack } from './folds.js';
import {
  addBoots,
  addFists,
  armBones,
  both,
  greaves,
  lame,
  legBones,
  legFolds,
  onChest,
  onHead,
  onHips,
  onLowerArm,
  onShin,
  onThigh,
  onUpperArm,
  pouch,
  puff,
  sleeveFolds,
  sleeves,
  span,
  trouserLegs,
  wrapped,
} from './gear.js';
import { BONES, CANVAS, HEAD, SIDES, arm, shade, side, torso, weighBody } from './human.js';
import { armour, fabric, glow, leather, metal } from './paint.js';
import { Layer, sculpt } from './sculpt.js';

const RED = [112, 25, 18];
const IRON = [91, 88, 83];

export function buildHeavy() {
  const trunk = new Layer(null, { hidden: true })
    .add(torso(1.2))
    .add([ball([0, 24.6, 0], [3, 4, 3.8], { k: 1 }), ball([0, 21, 0], [2.9, 2.2, 3.8], { k: 0.8 })]);

  /* ---------- steppelt overall ---------- */
  const folds = [
    ...sleeveFolds(6, 0.36),
    ...legFolds(9, 0.34),
    creases(BONES[1], 1, stack({ from: 1, to: 4.6, count: 7, height: 0.28, width: 0.4, seed: 12, spread: 1.1 }), 9),
  ];
  const suit = new Layer(fabric([86, 79, 74], { worn: [116, 106, 96], dust: [92, 74, 56], low: 2 }))
    .over(trunk)
    .add(sleeves(1.34, 5.4))
    .add(trouserLegs(1.34, 6.4), 0.6)
    .bend((d, p) => (d > 2 ? d : d - 0.1 - puff(folds, p)));

  /* ---------- bakancs, lábszárvédő, combvért ---------- */
  const boots = new Layer(leather([44, 38, 34], [116, 94, 74]));
  const soles = new Layer((p, n, light) => ({ color: shade([32, 29, 28], 0.5 + 0.6 * light), material: CANVAS }));
  const caps = new Layer(metal([58, 55, 51], [112, 106, 96]));
  addBoots({ boots, soles, caps }, 1.36, 5);
  const shinBase = new Layer(null, { hidden: true }).over(boots).add(trouserLegs(1.3, 6.4));
  const iron = armour(IRON, { rust: [118, 62, 34] });
  const shins = new Layer(iron, onShin),
    shinTrim = new Layer(armour(RED), onShin),
    shinStraps = new Layer(leather([48, 36, 30]), onShin);
  greaves(shins, shinTrim, shinStraps, shinBase, { size: 1.3, thick: 0.44, spread: 1.3 });
  const tassets = new Layer(armour(RED), onThigh),
    tassetTrim = new Layer(iron, onThigh);
  for (const s of SIDES) {
    const [thigh] = legBones(s);
    lame(tassets, tassetTrim, suit, thigh, s, 0.55, { from: 0.9, to: 4.2, spread: 1.05, turn: -0.6, reach: 4 });
    lame(tassets, tassetTrim, suit, thigh, s, 0.42, { from: 3.7, to: 6.6, spread: 0.95, turn: -0.6, reach: 4 });
  }

  /* ---------- mellvért ---------- */
  // sárga-fekete csíkozás a mellvért alján
  const hazard = (p) => {
    if (p[1] > 26.35 || p[1] < 25.35 || p[0] < 2.4) return undefined;
    return (((p[2] * 1.25 + p[1] * 1.1) % 1.6) + 1.6) % 1.6 < 0.8 ? [146, 104, 22] : [30, 26, 24];
  };
  const cuirass = new Layer(armour(RED, { mark: hazard }), onChest)
    .add([block([0.35, 29, 0], [3.35, 3.7, 4.1], 0.95), block([1.7, 29.5, 0], [2.45, 2.55, 3.1], 0.6, { k: 0.25 })])
    .cut([ball([-0.2, 34.6, 0], [3, 2.6, 2.8]), ...both((s) => [ball([-0.2, 29.8, s * 5.3], [2.3, 2.6, 1.7])])], 0.25)
    // osztás a lemezek között
    .cut(
      [
        ...both((s) => [
          limb([4.6, 26.6, s * 3.35], [4.4, 32.4, s * 3.0], 0.12),
          limb([4.7, 26.6, s * 3.35], [4.7, 26.6, 0], 0.12),
        ]),
        // szellőzőrések a reaktor két oldalán
        ...both((s) => [0, 1, 2].map((i) => block([4.4, 28.2 + i * 0.62, s * 2.35], [0.45, 0.17, 0.52], 0.08))),
      ],
      0.06,
    );
  const fittings = new Layer(metal(IRON, [126, 120, 108]), onChest)
    .add([ring([4.1, 29.4, 0], 1.18, 0.3, 0, { k: 0 }), ring([4.3, 29.4, 0], 1.18, 0.16, 0, { k: 0.05 })])
    .add(
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return ball([4.42, 29.4 + Math.sin(a) * 1.2, Math.cos(a) * 1.2], 0.15, { k: 0 });
      }),
    );
  const core = new Layer(glow([255, 120, 22]), onChest).add(ball([3.95, 29.4, 0], [0.42, 0.95, 0.95]));
  const grille = new Layer(metal([60, 56, 52]), onChest).add(
    [-0.45, 0, 0.45].map((z) => limb([4.4, 28.4, z], [4.4, 30.4, z], 0.09)),
    0,
  );
  const rivets = new Layer(metal([86, 80, 71]), onChest);
  for (const [y, z] of [
    [31.6, 2.6],
    [31.7, 1.1],
    [27.2, 2.9],
    [27.2, 1.4],
    [25.9, 3.6],
    [30.4, 3.8],
    [28.2, 3.8],
  ])
    for (const s of SIDES) rivets.add(ball(cuirass.snap([5.4, y, s * z]), 0.2, { k: 0 }));
  const belly = new Layer(iron, { weigh: (p) => weighBody(p, [0, 1, 2]) });
  for (const [i, y] of [24.6, 23.5, 22.4].entries())
    belly.plate(
      suit,
      0.42 - i * 0.05,
      (p) => Math.max(span(p[1], y - 0.62, y + 0.55), Math.abs(p[2]) - 3 + i * 0.25, 0.4 - p[0]),
      0.12,
    );
  const belt = new Layer(leather([58, 42, 32]), onHips).plate(
    suit,
    0.42,
    (p) => Math.max(span(p[1], 20.9, 22.2), Math.abs(p[2]) - 5.4),
    0.1,
  );
  const buckle = new Layer(metal([96, 78, 44], [156, 136, 90]), onHips).add([
    block([3.65, 21.5, 0], [0.3, 0.95, 1.35], 0.18),
    block([3.95, 21.5, 0], [0.16, 0.5, 0.85], 0.1, { k: 0.04 }),
  ]);
  const pouches = new Layer(leather([80, 60, 42], [150, 116, 80]), onHips).add(
    both((s) =>
      [
        [-1.5, 20.4, 6],
        [0.7, 20.4, 6],
      ].map((at) => pouch(suit, s, at, [0.9, 1.15, 0.62])),
    ),
  );

  /* ---------- vállvas, alkarvédő, kesztyű ---------- */
  // a vállvas teteje csupasz vas, az oldala vörös
  const pauldrons = new Layer(armour(RED), onUpperArm),
    crests = new Layer(iron, onUpperArm),
    spikes = new Layer(metal([92, 87, 78], [164, 157, 140]), onUpperArm);
  const vambraces = new Layer(armour(RED), onLowerArm),
    cuffTrim = new Layer(iron, onLowerArm),
    cuffs = new Layer(leather([46, 38, 34]), onLowerArm);
  for (const s of SIDES) {
    const [upper, lower] = armBones(s),
      u = { frame: arm(s).upper };
    pauldrons
      .add(block(side(s, [0, 0.7, 0.75]), [2.75, 2.35, 2.05], 0.95, u))
      .cut(
        [
          limb(side(s, [0, 0.6, -0.4]), side(s, [0, 4, -0.2]), 1.95, 1.95, u),
          block(side(s, [0, 0.6, -3.1]), [4, 4, 1.7], 0.2, u),
        ],
        0.12,
      );
    crests
      .add(block(side(s, [0, -1.15, 0.8]), [2.95, 0.62, 2.2], 0.45, { ...u, k: 0 }))
      .add(block(side(s, [0, 2.75, 0.85]), [2.92, 0.32, 2.2], 0.25, { ...u, k: 0 }))
      .cut(
        [
          limb(side(s, [0, 0.6, -0.4]), side(s, [0, 4, -0.2]), 1.95, 1.95, u),
          block(side(s, [0, 0.6, -3.1]), [4, 5, 1.7], 0.2, u),
        ],
        0.12,
      );
    for (const x of [-1.75, 0, 1.75])
      spikes.add(limb(side(s, [x, -1.4, 1.0]), side(s, [x * 1.12, -3.7, 1.75]), 0.55, 0.06, u), 0);
    for (const x of [-2.1, -0.7, 0.7, 2.1]) spikes.add(ball(side(s, [x, 1.9, 2.85]), 0.22, { ...u, k: 0 }), 0);
    lame(pauldrons, crests, suit, upper, s, 0.5, { from: 3.2, to: 4.9, spread: 1.7 });
    lame(vambraces, cuffTrim, suit, lower, s, 0.46, { from: 1.1, to: 5, spread: 1.75 });
    cuffTrim.plate(suit, 0.58, wrapped(lower, s, { from: 1.0, to: 1.5, spread: 1.8 }), 0.1);
    cuffs.add(limb([0, 4.8, 0], [0, 6.8, 0], 1.42, 1.16, { frame: arm(s).lower, k: 0 }));
    cuffs.add(ring([0, 5.3, 0], 1.4, 0.18, 1, { frame: arm(s).lower, k: 0.06 }));
  }
  const gloves = addFists(new Layer(leather([44, 37, 33], [112, 90, 70])), 1.42);

  /* ---------- motor a háton ---------- */
  const engine = new Layer(armour([86, 82, 74], { rust: [116, 60, 32] }), onChest)
    .add([block([-4.55, 28.7, 0], [1.45, 3.4, 2.5], 0.45), block([-3.1, 29, 0], [0.8, 2.6, 1.8], 0.3, { k: 0.1 })])
    // hűtőbordák
    .cut(
      [0, 1, 2, 3, 4, 5].map((i) => block([-6.1, 26.5 + i * 0.85, 0], [0.55, 0.2, 1.9], 0.08)),
      0.05,
    )
    .cut(
      both((s) => [0, 1, 2, 3].map((i) => block([-5.2 + i * 0.62, 28.6, s * 2.6], [0.16, 2.2, 0.3], 0.07))),
      0.05,
    );
  const pipes = new Layer(metal([58, 52, 46], [116, 106, 92], 0.6), onChest)
    .add(
      both((s) => [
        rod([-5, 31.8, s * 1.5], [-5.2, 36.4, s * 1.7], 0.5, { hollow: 0.16 }),
        rod([-5.15, 35.4, s * 1.66], [-5.2, 36.6, s * 1.71], 0.66, { hollow: 0.2 }),
      ]),
      0.02,
    )
    .add([ring([-5, 32.2, 1.5], 0.55, 0.16, 1), ring([-5, 32.2, -1.5], 0.55, 0.16, 1)], 0.04);
  const hoses = new Layer(leather([40, 37, 36], [104, 96, 88], 0.6), { weigh: () => [2, 2, 1] })
    .add(
      both((s) =>
        tube(
          [
            [-4.6, 26.2, s * 2.2],
            [-2.6, 25.2, s * 4.1],
            [0.6, 25, s * 4.5],
            [3, 25.6, s * 3.6],
            [3.7, 26.7, s * 2.9],
          ],
          0.4,
          0.4,
          { k: 0.02 },
          5,
        ),
      ),
    )
    .bend((d, p) => (d > 1 ? d : d - 0.07 * Math.sin((p[0] + p[1] * 0.6) * 7)));

  /* ---------- fej ---------- */
  const at = ([x, y, z]) => [HEAD[12] + x, HEAD[13] + y, z],
    H = { frame: HEAD };
  const gorget = new Layer(iron, onChest)
    .add([ring([0, 33.2, 0], 2.7, 0.75, 1), ring([0.1, 34.2, 0], 2.45, 0.5, 1, { k: 0.3 })])
    .cut(limb([0, 31, 0], [0, 38, 0], 1.75, 2.1), 0.15);
  const neck = new Layer(fabric([44, 42, 44], { low: -9 }), { weigh: (p) => weighBody(p, [2, 3, 4]) }).add(
    limb([0, 32, 0], at([0, 1.2, 0]), 1.9, 1.8),
  );
  const soot = (p) => (p[0] > HEAD[12] + 1 && clouds(p[0], p[1] * 0.4, p[2] * 1.2) > 0.62 ? [70, 66, 62] : undefined);
  const helmet = new Layer(armour([101, 98, 90], { rust: [120, 64, 36], mark: soot }), onHead)
    .add([
      block([0.05, 3.2, 0], [2.45, 2.25, 2.1], 0.6, H),
      // előrenyúló homloklemez és állvédő
      block([1.7, 4.2, 0], [1.05, 0.95, 1.85], 0.3, { ...H, k: 0.12, tilt: -0.14 }),
      block([1.35, 1.35, 0], [1.4, 1.35, 1.75], 0.35, { ...H, k: 0.15, tilt: 0.12 }),
      block([1.75, 0.35, 0], [1.25, 0.7, 1.45], 0.3, { ...H, k: 0.12, tilt: 0.16 }),
      limb([-2.2, 5.15, 0], [2.4, 5.35, 0], 0.3, 0.3, { ...H, k: 0.15 }),
      limb([2.72, 4.9, 0], [2.8, 3.6, 0], 0.26, 0.2, { ...H, k: 0.12 }),
    ])
    // szemrés: elöl végig, oldalt a halántékig
    .cut([block([1.8, 3.02, 0], [2.4, 0.3, 2.6], 0.08, H), block([0, 0.6, 0], [1.2, 2.2, 1.5], 0.2, H)], 0.05)
    .cut(
      [-0.95, -0.48, 0, 0.48, 0.95].map((z) => block([3.0, 1.25, z], [0.6, 0.62, 0.12], 0.06, H)),
      0.04,
    );
  const visor = new Layer(glow([255, 186, 40]), onHead).add(block([1.25, 3.02, 0], [1.25, 0.34, 1.72], 0.1, H));
  const socket = new Layer((p, n, light) => ({ color: shade([26, 22, 20], light), material: CANVAS }), onHead).add(
    block([-0.1, 3, 0], [1.6, 0.5, 1.9], 0.1, H),
  );
  const bolts = new Layer(metal([72, 68, 61], [128, 122, 108]), onHead).add(
    both((s) => [
      rod(at([-0.7, 2.1, s * 1.9]), at([-0.7, 2.1, s * 2.4]), 0.72, { round: 0.1, k: 0 }),
      rod(at([-0.7, 2.1, s * 2.3]), at([-0.7, 2.1, s * 2.58]), 0.3, { round: 0.05, k: 0 }),
      ...[
        [-1.7, 4.4],
        [0, 4.5],
        [1.5, 4.3],
        [1.5, 1.7],
        [1.6, 0.5],
      ].map(([x, y]) => ball([x, y, s * (y > 4 ? 2.02 : x > 1.55 ? 1.4 : 1.78)], 0.19, { ...H, k: 0 })),
    ]),
    0,
  );
  const horns = new Layer((p, n, light, layer, edge) => {
    const t = Math.min(1, Math.max(0, (p[1] - HEAD[13] - 4.4) / 3.2));
    const c = metal([58 + 60 * t, 50 + 56 * t, 42 + 44 * t], [164, 150, 122])(p, n, light, layer, edge);
    return { ...c, color: shade(c.color, 0.86 + 0.14 * Math.sin(p[1] * 9)) };
  }, onHead).add(
    both((s) => [
      tube(
        [
          [-0.4, 4.7, s * 1.3],
          [-0.65, 5.7, s * 2.0],
          [-0.35, 6.7, s * 2.35],
          [0.3, 7.6, s * 2.2],
        ],
        0.56,
        0.05,
        { ...H, k: 0.03 },
        5,
      ),
      ring([-0.45, 5.05, s * 1.5], 0.55, 0.18, 1, { ...H, k: 0 }),
    ]),
  );

  const inHead = (p, m = 0) => p[1] > 34.9 + m && p[0] > -4 + m;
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
      tassets,
      tassetTrim,
      cuirass,
      fittings,
      core,
      grille,
      rivets,
      belly,
      belt,
      buckle,
      pouches,
      pauldrons,
      crests,
      spikes,
      vambraces,
      cuffTrim,
      cuffs,
      gloves,
      engine,
      pipes,
      hoses,
      gorget,
      neck,
      helmet,
      visor,
      socket,
      bolts,
      horns,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-6.9, -0.4, -13],
          [6, 37.4, 13],
        ],
        cell: 0.175,
        owns: (p) => !inHead(p, 0.14),
      },
      {
        box: [
          [-4.2, 34.4, -3.6],
          [4.6, 43, 3.6],
        ],
        cell: 0.11,
        owns: inHead,
      },
    ],
  });
}
