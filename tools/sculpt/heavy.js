// A Páncélos: gőzhajtású rohampáncél. Hordómell izzó kohóajtóval, hátán kazán és két kémény, a sisakja mélyen ül a
// gallérban, a vállán a Vaskorona szeme.
import { ball, block, clouds, limb, ring, rod, tube } from './shapes.js';
import { creases, stack } from './folds.js';
import {
  addBoots,
  addFists,
  armBones,
  both,
  greaves,
  lame,
  lames,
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
  studs,
  trouserLegs,
  wrapped,
} from './gear.js';
import { BONES, CANVAS, HEAD, SIDES, arm, local, shade, side, torso, weighBody } from './human.js';
import { armour, eyeSign, fabric, glow, leather, metal, rusty } from './paint.js';
import { Layer, sculpt } from './sculpt.js';

const RED = [98, 23, 16];
const IRON = [74, 72, 70];
const COAL = [46, 44, 43];

export function buildHeavy() {
  const trunk = new Layer(null, { hidden: true })
    .add(torso(1.3))
    .add([ball([0, 24.6, 0], [3.4, 4, 4.1], { k: 1 }), ball([0, 21, 0], [3.1, 2.3, 4], { k: 0.8 })]);
  const iron = armour(IRON, { rust: [104, 54, 30] }),
    coal = armour(COAL, { rust: [92, 48, 28] });

  /* ---------- olajos vászon overall ---------- */
  const folds = [
    ...sleeveFolds(6, 0.36),
    ...legFolds(9, 0.36),
    creases(BONES[1], 1, stack({ from: 1, to: 4.6, count: 7, height: 0.28, width: 0.4, seed: 12, spread: 1.1 }), 9),
  ];
  const suit = new Layer(fabric([56, 50, 46], { worn: [92, 82, 72], dust: [88, 70, 52], low: 2 }))
    .over(trunk)
    .add(sleeves(1.4, 5.4))
    .add(trouserLegs(1.42, 6.4), 0.6)
    .bend((d, p) => (d > 2 ? d : d - 0.1 - puff(folds, p)));

  /* ---------- lábak ---------- */
  const boots = new Layer(leather([38, 33, 30], [108, 88, 68])),
    soles = new Layer((p, n, light) => ({ color: shade([30, 27, 26], 0.5 + 0.6 * light), material: CANVAS })),
    caps = new Layer(metal([54, 51, 48], [120, 112, 100]));
  addBoots({ boots, soles, caps }, 1.48, 5);
  const shinBase = new Layer(null, { hidden: true }).over(boots).add(trouserLegs(1.38, 6.4)),
    shins = new Layer(iron, onShin),
    shinTrim = new Layer(coal, onShin),
    shinStraps = new Layer(leather([44, 33, 27]), onShin);
  greaves(shins, shinTrim, shinStraps, shinBase, { size: 1.42, thick: 0.5, spread: 1.4 });
  const thighs = new Layer(coal, onThigh),
    thighTrim = new Layer(iron, onThigh);
  for (const s of SIDES) {
    const [thigh] = legBones(s);
    for (const [from, to, thick, spread] of [
      [0.2, 2.9, 0.86, 1.25],
      [2.4, 5, 0.68, 1.15],
      [4.5, 7, 0.5, 1.05],
    ])
      lame(thighs, thighTrim, suit, thigh, s, thick, { from, to, spread, turn: -0.5, reach: 4.6 }, 0.26);
  }

  /* ---------- mellvért ---------- */
  const isStripe = (p) => p[1] > 30.1 && p[1] < 31.4 && p[0] > 0.6;
  const cuirass = new Layer(
    armour(IRON, { rust: [104, 54, 30], mark: (p) => (isStripe(p) ? RED : undefined) }),
    onChest,
  )
    .add([
      ball([0.25, 29.6, 0], [4.1, 4.3, 4.9]),
      block([0.75, 28.2, 0], [3.35, 3.1, 4.05], 1.3, { k: 0.7 }),
      ...both((s) => ball([2.2, 30.5, s * 2.3], [1.9, 1.7, 2.1], { k: 0.5 })),
      limb([4.15, 32.2, 0], [4.75, 26, 0], 0.5, 0.3, { k: 0.45 }), // élben futó mellgerinc
    ])
    .bend((d, p) => (d > 1.5 ? d : d - lames(25.2, 27.9, 3, 0.26)(p)))
    .cut(
      [
        ball([-0.1, 35.2, 0], [3.4, 2.7, 3.2]),
        ...both((s) => ball([-0.3, 30, s * 6.1], [2.6, 3, 1.9])),
        // osztás a lemezek között
        ...both((s) => limb([4.6, 28.3, s * 2.9], [2.6, 33, s * 3.1], 0.13)),
        ...both((s) => limb([4.9, 28.2, s * 0.4], [2.4, 28.1, s * 4.6], 0.12)),
      ],
      0.1,
    );
  const port = [4.55, 29.5, 0];
  const fittings = new Layer(metal([62, 58, 54], [132, 124, 110]), onChest)
    .add([ring(port, 1.42, 0.36, 0, { k: 0 }), ring([4.85, 29.5, 0], 1.38, 0.2, 0, { k: 0.05 })])
    .add(
      Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        return ball([4.98, 29.5 + Math.sin(a) * 1.45, Math.cos(a) * 1.45], 0.17, { k: 0 });
      }),
    );
  const core = new Layer(glow([255, 112, 20]), onChest).add(ball([4.35, 29.5, 0], [0.45, 1.15, 1.15]));
  const grille = new Layer(metal([44, 40, 38]), onChest).add(
    [-0.7, -0.23, 0.23, 0.7].map((z) => limb([4.88, 28.3, z], [4.88, 30.7, z], 0.1)),
    0,
  );
  const rivets = new Layer(metal([92, 86, 78], [160, 150, 134]), onChest).add(
    both((s) =>
      studs(
        cuirass,
        [
          [5, 32.3, s * 1.2],
          [4.4, 32, s * 2.5],
          [4.6, 28.8, s * 2.4],
          [4.2, 28.8, s * 3.6],
          [2.2, 28.7, s * 5],
          [0.4, 28.7, s * 5.2],
          [2.6, 32, s * 4],
        ],
        0.2,
      ),
    ),
  );
  const belly = new Layer(coal, { weigh: (p) => weighBody(p, [0, 1, 2]) });
  belly.plate(suit, 0.5, (p) => Math.max(span(p[1], 21.6, 25.4), 0.2 - p[0], Math.abs(p[2]) - 3.6), 0.14);
  belly.bend((d, p) => (d > 1 ? d : d - lames(21.6, 25.4, 4, 0.22)(p)));

  /* ---------- öv, lelógó lemezek, táskák ---------- */
  const belt = new Layer(leather([52, 37, 28], [148, 108, 72]), onHips).plate(
    suit,
    0.5,
    (p) => Math.max(span(p[1], 20.4, 22), Math.abs(p[2]) - 6),
    0.12,
  );
  const buckle = new Layer(metal([86, 74, 52], [156, 138, 102]), onHips)
    .add([block([4.1, 21.2, 0], [0.4, 1.2, 1.5], 0.25), ring([4.45, 21.2, 0], 0.78, 0.17, 0, { k: 0.04 })])
    .add(ball([4.4, 21.2, 0], [0.24, 0.42, 0.42], { k: 0.04 }));
  const plaque = new Layer(iron, onHips)
    .add([block([3.75, 18.4, 0], [0.3, 1.9, 1.35], 0.2), block([3.6, 15.9, 0], [0.28, 1.1, 1.15], 0.2, { k: 0 })])
    .cut(
      both((s) => limb([4.2, 14.4, s * 1.7], [4.2, 15.2, s * 0.4], 0.32)),
      0.08,
    );
  const pouches = new Layer(leather([68, 50, 36], [150, 116, 80]), onHips).add(
    both((s) =>
      [
        [-1.9, 19.9, 6.4],
        [0.9, 19.9, 6.4],
      ].map((at) => pouch(suit, s, at, [1, 1.3, 0.72])),
    ),
  );

  /* ---------- karok ---------- */
  // festett, kupolás vállvas; kifelé néző oldalán a koronás szem
  const shoulderSign = (p) => {
    const q = local(p[2] > 0 ? 5 : 7, p);
    return (p[2] > 0 ? -q[2] : q[2]) > 1.4 ? eyeSign(q[0] / 1.75, (0.55 - q[1]) / 1.75) : undefined;
  };
  const pauldrons = new Layer(armour(RED, { mark: shoulderSign }), onUpperArm),
    rims = new Layer(iron, onUpperArm),
    spikes = new Layer(metal([84, 78, 70], [172, 164, 146]), onUpperArm),
    shoulderStuds = new Layer(metal([92, 86, 78], [160, 150, 134]), onUpperArm);
  const vambraces = new Layer(iron, onLowerArm),
    cuffTrim = new Layer(coal, onLowerArm),
    cuffs = new Layer(leather([42, 34, 30]), onLowerArm),
    pistons = new Layer(metal([120, 116, 108], [196, 190, 176], 0.2), onLowerArm);
  for (const s of SIDES) {
    const [upper, lower] = armBones(s),
      u = { frame: arm(s).upper },
      f = { frame: arm(s).lower };
    const hollow = [
      limb(side(s, [0, 0.8, -0.6]), side(s, [0, 5, -0.2]), 2.2, 2.3, u),
      block(side(s, [0, 0.6, -3.7]), [5, 5, 1.8], 0.3, u),
    ];
    pauldrons
      .add(ball(side(s, [0, 0.9, 0.35]), [3.55, 3.1, 3.05], u))
      .cut([block(side(s, [0, 5, 0.4]), [5, 2, 5], 0.2, u), ...hollow], 0.12);
    rims
      .add(ball(side(s, [0, 2.9, 0.4]), [3.62, 0.62, 3.2], { ...u, k: 0 }))
      .add(ball(side(s, [0, 3.7, 0.3]), [3.2, 0.95, 2.85], { ...u, k: 0 }))
      .add(ball(side(s, [0, 4.75, 0.2]), [2.9, 0.95, 2.6], { ...u, k: 0 }))
      .cut(hollow, 0.12);
    for (const [x, tall] of [
      [-1.9, 1.7],
      [-0.1, 2.3],
      [1.7, 1.7],
    ])
      spikes.add([
        limb(side(s, [x, -1.5, 1.2]), side(s, [x * 1.15, -2.2 - tall, 2 + tall * 0.35]), 0.55, 0.07, u),
        ring(side(s, [x, -1.75, 1.35]), 0.5, 0.2, 1, { ...u, k: 0.03 }),
      ]);
    for (let i = 0; i < 9; i++) {
      const a = -1.35 + (i / 8) * 2.7;
      shoulderStuds.add(ball(side(s, [Math.sin(a) * 3.62, 2.85, 0.4 + Math.cos(a) * 3.2]), 0.2, { ...u, k: 0 }));
    }
    lame(vambraces, cuffTrim, suit, lower, s, 0.6, { from: 0.7, to: 5.1, spread: 2, reach: 3.6 });
    cuffTrim.plate(suit, 0.74, wrapped(lower, s, { from: 0.6, to: 1.15, spread: 2.05, reach: 3.6 }), 0.1);
    // dugattyú az alkar külső oldalán
    pistons
      .add(limb(side(s, [0.5, 1.1, 2.35]), side(s, [0.35, 3.3, 2.25]), 0.42, 0.42, f), 0)
      .add(limb(side(s, [0.35, 3.3, 2.25]), side(s, [0.2, 5.6, 1.9]), 0.22, 0.22, f), 0)
      .add([ball(side(s, [0.5, 1, 2.35]), 0.55, f), ball(side(s, [0.2, 5.6, 1.9]), 0.42, f)], 0);
    cuffs.add(limb([0, 4.8, 0], [0, 6.8, 0], 1.55, 1.26, { ...f, k: 0 }));
    cuffs.add(ring([0, 5.4, 0], 1.55, 0.22, 1, { ...f, k: 0.06 }));
  }
  const gloves = addFists(new Layer(leather([40, 33, 30], [112, 90, 70])), 1.52);

  /* ---------- kazán és kémények a háton ---------- */
  const boiler = new Layer(rusty([70, 64, 60], 0.65), onChest)
    .add([
      limb([-6.1, 26.3, 0], [-5.9, 31.7, 0], 2.75, 2.75),
      block([-3.6, 29, 0], [1.6, 3.2, 2.6], 0.6, { k: 0.4 }),
      rod([-5.9, 33.6, 0], [-5.9, 35, 0], 1.15, { round: 0.25, k: 0.15 }),
    ])
    .cut([block([-6.6, 28.6, 3], [1.25, 1.05, 1.2], 0.35), block([-6.6, 28.6, -3], [1.25, 1.05, 1.2], 0.35)], 0.08);
  const hoops = new Layer(coal, onChest)
    .add([26.1, 30.9, 32.4].map((y) => ring([-6, y, 0], y > 32 ? 2.45 : 2.72, 0.32, 1)))
    .add(
      both((s) => [
        block([-6.6, 29.85, s * 2.72], [1.5, 0.22, 0.3], 0.1),
        block([-6.6, 27.4, s * 2.72], [1.5, 0.22, 0.3], 0.1),
        ...[-0.75, -0.25, 0.25, 0.75].map((x) => limb([-6.6 + x, 27.6, s * 2.5], [-6.6 + x, 29.7, s * 2.5], 0.11)),
      ]),
      0,
    );
  const embers = new Layer(glow([255, 104, 18]), onChest).add(
    both((s) => ball([-6.6, 28.6, s * 1.75], [1.2, 1.05, 0.42])),
  );
  const boilerStuds = new Layer(metal([96, 88, 80], [150, 140, 124]), onChest).add(
    [26.1, 30.9].flatMap((y) =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return ball([-6 + Math.cos(a) * 3.02, y, Math.sin(a) * 3.02], 0.17, { k: 0 });
      }),
    ),
  );
  const stacks = new Layer(rusty([58, 53, 50], 0.8), onChest)
    .add(
      both((s) => [
        ...tube(
          [
            [-6, 31, s * 2.1],
            [-6.7, 33.4, s * 2.7],
            [-6.9, 36.5, s * 2.8],
            [-7.2, 40.4, s * 2.9],
          ],
          0.86,
          0.8,
          { k: 0.05 },
          4,
        ),
        ring([-6.85, 35.4, s * 2.78], 0.86, 0.24, 1, { k: 0.04 }),
        ring([-7.18, 40.2, s * 2.9], 0.86, 0.3, 1, { k: 0.04 }),
      ]),
    )
    .cut(
      both((s) => limb([-7.05, 38.6, s * 2.85], [-7.3, 42, s * 2.93], 0.58, 0.62)),
      0.05,
    );
  const hoses = new Layer(leather([36, 33, 32], [104, 96, 88], 0.6), { weigh: (p) => weighBody(p, [0, 1, 2], 1.4) })
    .add(
      both((s) =>
        tube(
          [
            [-5.4, 26.4, s * 2.5],
            [-3, 24.6, s * 4.7],
            [0.4, 24.2, s * 5.2],
            [3.2, 25.2, s * 4.1],
            [4.4, 27, s * 2.6],
          ],
          0.52,
          0.48,
          { k: 0.02 },
          5,
        ),
      ),
    )
    .bend((d, p) => (d > 1 ? d : d - 0.08 * Math.sin((p[0] + p[1] * 0.6) * 6.4)));

  /* ---------- fej: mély gallérban ülő rohamsisak ---------- */
  const at = ([x, y, z]) => [HEAD[12] + x, HEAD[13] + y, z],
    H = { frame: HEAD };
  const gorget = new Layer(coal, onChest)
    .add([ring([0.1, 33.4, 0], 3.35, 0.85, 1), ring([0, 34.5, 0], 3.3, 0.5, 1, { k: 0.35 })])
    .add(limb([3.2, 33.4, 0], [3.9, 35.2, 0], 0.8, 0.4, { k: 0.4 })) // állvédő csúcs
    .cut(limb([0, 31, 0], [0, 38, 0], 2.35, 2.85), 0.15);
  const gorgetTrim = new Layer(iron, onChest).add(ring([0, 34.95, 0], 3.32, 0.2, 1));
  const neck = new Layer(fabric([34, 32, 32], { low: -9 }), { weigh: (p) => weighBody(p, [2, 3, 4]) }).add(
    limb([0, 32, 0], at([0, 1.2, 0]), 2.1, 2),
  );
  const soot = (p) => (p[0] > HEAD[12] + 1 && clouds(p[0], p[1] * 0.4, p[2] * 1.2) > 0.6 ? [44, 41, 39] : undefined);
  const helmet = new Layer(armour([80, 77, 73], { rust: [108, 56, 32], mark: soot }), onHead)
    .add([
      ball([-0.25, 3.35, 0], [2.75, 2.45, 2.42], H),
      block([1.2, 2.2, 0], [1.6, 2.1, 1.7], 0.55, { ...H, k: 0.5, tilt: -0.07 }),
      block([-1.5, 1.2, 0], [1.25, 1.3, 2.15], 0.4, { ...H, k: 0.5 }), // tarkóvas
      // dühösen előreugró homlokperem
      ...both((s) => limb([3.05, 3.62, s * 0.1], [1.1, 4.25, s * 2.25], 0.42, 0.3, { ...H, k: 0.14 })),
      ...both((s) => limb([1.1, 4.25, s * 2.25], [-1.9, 3.9, s * 1.9], 0.3, 0.2, { ...H, k: 0.14 })),
      // taraj
      limb([2.45, 4.55, 0], [0.4, 6.15, 0], 0.26, 0.3, { ...H, k: 0.2 }),
      limb([0.4, 6.15, 0], [-2.5, 4.9, 0], 0.3, 0.2, { ...H, k: 0.2 }),
    ])
    // két ferde szemrés
    .cut(
      both((s) => limb([3.1, 2.98, s * 0.34], [0.9, 3.5, s * 2.25], 0.3, 0.2, H)),
      0.05,
    )
    .cut(block([-0.2, 0, 0], [1.4, 1.9, 1.5], 0.2, H), 0.05);
  const visor = new Layer(glow([255, 148, 28]), onHead).add(
    both((s) => limb([2.35, 2.98, s * 0.4], [0.9, 3.45, s * 1.75], 0.3, 0.24, H)),
  );
  const socket = new Layer((p, n, light) => ({ color: shade([20, 17, 16], light), material: CANVAS }), onHead).add(
    ball([-0.1, 3, 0], [2.25, 1.5, 1.85], H),
  );
  // légzőmaszk két szűrővel, a gallér alá futó csövekkel
  const mask = new Layer(metal([54, 51, 48], [138, 130, 116]), onHead)
    .add([
      limb([2.2, 1.7, 0], [3.35, 1.05, 0], 1.05, 0.92, H),
      ring([3.45, 1.0, 0], 0.72, 0.22, 0, { ...H, k: 0.04 }),
      ...both((s) => rod(at([1.9, 0.95, s * 1.15]), at([2.75, 0.25, s * 2.15]), 0.72, { round: 0.16, k: 0.05 })),
    ])
    .cut(
      [-0.4, 0, 0.4].map((z) => block([3.7, 1.0, z], [0.5, 0.45, 0.1], 0.05, H)),
      0.04,
    );
  const maskHoses = new Layer(leather([32, 29, 28], [96, 88, 80], 0.5), {
    weigh: (p) => weighBody(p, [2, 4], 0.9),
  })
    .add(
      both((s) =>
        tube(
          [at([2.6, 0.3, s * 2]), at([2.7, -1.6, s * 2.9]), at([1.6, -3, s * 3.8]), [0.4, 31, s * 3.9]],
          0.4,
          0.4,
          { k: 0.02 },
          5,
        ),
      ),
    )
    .bend((d, p) => (d > 1 ? d : d - 0.06 * Math.sin((p[1] + p[0] * 0.4) * 8)));
  const bolts = new Layer(metal([96, 90, 82], [156, 148, 132]), onHead).add(
    both((s) => [
      rod(at([-0.6, 2.4, s * 2.1]), at([-0.6, 2.4, s * 2.72]), 0.72, { round: 0.12, k: 0 }),
      rod(at([-0.6, 2.4, s * 2.6]), at([-0.6, 2.4, s * 2.95]), 0.32, { round: 0.06, k: 0 }),
      ...studs(
        helmet,
        [
          [2.5, 2.2, s * 1.4],
          [1.6, 1.4, s * 1.9],
          [2, 4.9, s * 1.1],
          [0.2, 5.3, s * 1.5],
          [-1.7, 4.8, s * 1.4],
        ].map(at),
        0.18,
      ),
    ]),
    0,
  );

  const inHead = (p, m = 0) => p[1] > 35.4 + m && p[0] > -4.3 + m && Math.abs(p[2]) < 4.1 - m;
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
      thighs,
      thighTrim,
      cuirass,
      fittings,
      core,
      grille,
      rivets,
      belly,
      belt,
      buckle,
      plaque,
      pouches,
      pauldrons,
      rims,
      spikes,
      shoulderStuds,
      vambraces,
      cuffTrim,
      cuffs,
      pistons,
      gloves,
      boiler,
      hoops,
      embers,
      boilerStuds,
      stacks,
      hoses,
      gorget,
      gorgetTrim,
      neck,
      helmet,
      visor,
      socket,
      mask,
      maskHoses,
      bolts,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-9.4, -0.4, -14],
          [6, 41.4, 14],
        ],
        cell: 0.18,
        owns: (p) => !inHead(p, 0.14),
      },
      {
        box: [
          [-4.5, 34.9, -4.3],
          [4.9, 41.6, 4.3],
        ],
        cell: 0.11,
        owns: inHead,
      },
    ],
  });
}
