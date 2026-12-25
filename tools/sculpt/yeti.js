// A Hórém: hatalmas, lompos bundájú hegyi vadállat csavart kosszarvakkal; a nyakán és a csuklóján még ott a Vaskorona
// vasa. king: a Jégszarvú, a hó ura: palakék bunda, jégből nőtt agancs és páncél, jegesedő szakáll.
import { random } from './folds.js';
import { armBones, both, links, onChest, onHead, rigidOn, wrapped } from './gear.js';
import {
  HAND_POSES,
  HEAD,
  SIDES,
  arm,
  handShapes,
  leg,
  local,
  mix,
  shade,
  side,
  smooth,
  torso,
  weighBody,
} from './human.js';
import { range } from './kit.js';
import { rusty } from './paint.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, clouds, limb, noise, ring, tube } from './shapes.js';

const FUR = 5,
  SHELL = 14,
  SKIN = 15,
  ICE = 19,
  GLOW = 4;
const H = { frame: HEAD };
const onHand = rigidOn((p) => (p[2] > 0 ? 6 : 8));
const onFeet = rigidOn((p) => (p[2] > 0 ? 11 : 14));

// fésült bunda: a szálak a test hosszában, a karon a kar mentén futnak
const strands = (p, coarse = 1) => {
  const s = p[2] > 0 ? 1 : -1;
  const onArm = smooth(5.6, 7.4, Math.abs(p[2])) * smooth(12, 16, p[1]);
  const q = onArm > 0.5 ? local(s > 0 ? 5 : 7, p) : [p[0], -p[1], p[2]];
  const wave = 0.7 * noise(q[0] * 0.5, q[1] * 0.22, q[2] * 0.5);
  const lock = noise((q[0] + wave) * 1.05, q[1] * 0.17, (q[2] - wave) * 1.05),
    hair = noise(q[0] * 2.5 + wave, q[1] * 0.3, q[2] * 2.5);
  return coarse * (0.9 * lock + 0.5 * hair);
};

export function buildYeti({ king = false } = {}) {
  const rand = random(king ? 90 : 37);
  const warm = king ? [78, 92, 116] : [138, 132, 122],
    cold = king ? [30, 38, 54] : [78, 74, 70];
  const fur = (p, n, light) => {
    const deep = smooth(0.3, 0.95, light);
    let c = mix(cold, warm, 0.2 + 0.8 * smooth(0.45, 0.95, strands(p)));
    c = mix(shade(cold, 0.8), c, deep);
    // a hasa és a térde piszkos, a háta havas
    c = mix(
      c,
      [92, 74, 58],
      0.35 * smooth(0.5, 0.75, clouds(p[0] * 0.3, p[1] * 0.25, p[2] * 0.3)) * smooth(28, 12, p[1]),
    );
    c = mix(c, [204, 214, 226], 0.7 * smooth(0.5, 0.95, n[1]) * smooth(27, 33, p[1]));
    return { color: shade(c, 0.62 + 0.46 * light), material: FUR };
  };
  const hide = (p, n, light, layer, edge) => {
    let c = mix([54, 62, 78], [98, 108, 124], smooth(0.4, 0.7, clouds(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8)));
    c = mix(c, [150, 158, 170], 0.45 * smooth(0.08, 0.3, edge));
    return { color: shade(mix(shade(c, 0.35), c, smooth(0.2, 0.95, light)), 0.45 + 0.62 * light), material: SKIN };
  };

  /* ---------- test ---------- */
  const trunk = new Layer(null, { hidden: true }).add(torso(1.5)).add([
    ball([0.4, 24.4, 0], [4, 4.6, 4.3], { k: 1.4 }),
    ball([-0.9, 30.2, 0], [4.4, 4.4, 5.6], { k: 1.4 }), // púp
    ball([1.6, 29.2, 0], [3.4, 3.6, 4.8], { k: 1.2 }),
    ball([0, 20.6, 0], [3.4, 2.6, 4.3], { k: 1 }),
    limb([-1.6, 32.6, 0], [-0.6, 35, 0], 3.6, 2.6, { k: 1.2 }),
  ]);
  // a kar bundája külön réteg: így nem nő össze a derekáéval
  const onTrunk = { weigh: (p) => weighBody(p, [0, 1, 2, 3, 9, 10, 11, 12, 13, 14], 1.1) },
    onArms = { weigh: (p) => weighBody(p, [2, 5, 6, 7, 8], 1.1) };
  const coat = new Layer(fur, onTrunk).over(trunk),
    sleeves = new Layer(fur, onArms);
  for (const s of SIDES) {
    const { upper, lower } = arm(s),
      l = leg(s),
      u = { frame: upper };
    sleeves.add([
      ball(side(s, [0, 0.8, 0.5]), [3.5, 3.6, 3.1], { ...u, k: 1.4 }),
      limb([0, 0, 0], [0, 7, 0], 2.7, 2.25, { ...u, k: 1 }),
      ball(side(s, [-0.4, 6.2, 0.2]), [2.6, 2.2, 2.4], { ...u, k: 0.8 }),
      limb([0, 0, 0], [0, 5.4, 0], 2.3, 2.35, { frame: lower, k: 0.8 }),
      ball(side(s, [-0.2, 3.6, 0.3]), [2.6, 3, 2.5], { frame: lower, k: 0.8 }),
    ]);
    coat.add([
      ball([-0.4, 19, s * 2], [3, 3, 2.7], { k: 1.2 }),
      limb([0, 0.6, 0], [0, 9.4, 0], 3, 2.3, { frame: l.upper, k: 1 }),
      limb([0, 0, 0], [0, 7.4, 0], 2.35, 2.2, { frame: l.lower, k: 0.8 }),
      ball([-0.4, 5.6, 0], [2.7, 2.7, 2.5], { frame: l.lower, k: 0.8 }), // boka fölötti gallér
    ]);
  }
  for (const layer of [coat, sleeves]) layer.bend((d, p) => (d > 2.6 ? d : d + 0.5 - strands(p, 0.85)));
  // hosszan lelógó tincsek: alkar, könyök, hát, ágyék, comb, boka
  const locks = new Layer(fur, onTrunk);
  for (const s of SIDES) {
    const { upper, lower } = arm(s),
      l = leg(s);
    for (let i = 0; i < 16; i++) {
      const y = 0.6 + i * 0.32,
        x = -1.3 - rand() * 0.9,
        out = (rand() - 0.5) * 3;
      sleeves.add(
        limb(side(s, [x, y, out]), side(s, [x - 1.3 - rand(), y + 3.2 + rand() * 1.4, out * 1.15]), 0.6, 0.05, {
          frame: lower,
          k: 0.45,
        }),
      );
    }
    // vállról a felkarra omló sörény
    for (let i = 0; i < 13; i++) {
      const a = -1.5 + i * 0.25;
      sleeves.add(
        limb(
          side(s, [Math.sin(a) * 2.2, 0.4 + rand() * 1.6, 0.6 + Math.cos(a) * 1.5]),
          side(s, [Math.sin(a) * 3.2, 5 + rand() * 1.8, 0.7 + Math.cos(a) * 2.5]),
          0.75,
          0.06,
          { frame: upper, k: 0.5 },
        ),
      );
    }
    for (let i = 0; i < 12; i++) {
      const a = -1.6 + i * 0.52;
      locks.add([
        limb(
          [Math.cos(a) * 1.9, 4.6, Math.sin(a) * 1.9],
          [Math.cos(a) * 2.7, 8.2 + rand() * 0.9, Math.sin(a) * 2.7],
          0.7,
          0.06,
          { frame: l.lower, k: 0.5 },
        ),
        limb(
          [Math.cos(a) * 2.4, 4.4, Math.sin(a) * 2.2],
          [Math.cos(a) * 2.9, 9.4 + rand(), Math.sin(a) * 2.7],
          0.75,
          0.06,
          { frame: l.upper, k: 0.5 },
        ),
      ]);
    }
    for (let i = 0; i < 12; i++) {
      const x = -3.6 + i * 0.66;
      locks.add(
        limb(
          [x, 20.6, s * (4.2 - Math.abs(x) * 0.25)],
          [x * 1.1, 14.2 + rand() * 2, s * (4.7 - Math.abs(x) * 0.2)],
          0.85,
          0.07,
          { k: 0.6 },
        ),
      );
    }
  }
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 8; i++) {
      const z = -4.7 + i * 1.34 + (row % 2) * 0.6 + rand() * 0.3,
        y = 34.2 - row * 2.6 + rand() * 1.2,
        x = -3.5 - Math.sin((row + 1) * 0.7) * 1.2 + Math.abs(z) * 0.16;
      // a töve a testben indul, hogy ne látsszék perem
      locks.add(
        limb([x + 1.5, y, z * 0.92], [x - 0.9 - rand() * 0.7, y - 4.6 - rand(), z * 1.08], 0.85, 0.06, { k: 0.7 }),
      );
    }
  // a mellén kétfelé fésült, lelógó szőr
  for (let i = 0; i < 14; i++) {
    const z = -3.9 + i * 0.6;
    locks.add(
      limb(
        [3.5 - Math.abs(z) * 0.16, 30.4 - Math.abs(z) * 0.2, z],
        [4.6 - Math.abs(z) * 0.2, 24.6 + rand() * 1.6, z * 0.9],
        0.75,
        0.06,
        { k: 0.55 },
      ),
    );
  }

  /* ---------- kéz, láb, karom ---------- */
  const paws = new Layer(hide, { weigh: (p) => (p[1] > 6 ? onHand.weigh(p) : onFeet.weigh(p)) });
  const nails = new Layer(
    (p, n, light, layer, edge) => ({
      color: shade(mix([34, 36, 44], [150, 158, 170], smooth(0.05, 0.3, edge)), 0.45 + 0.7 * light),
      material: SHELL,
    }),
    { weigh: (p) => (p[1] > 6 ? onHand.weigh(p) : onFeet.weigh(p)) },
  );
  for (const s of SIDES) {
    const { lower } = arm(s),
      wrist = (i) => lower[4 + i] * 6.4 + lower[12 + i],
      frame = { ...lower, 12: wrist(0), 13: wrist(1), 14: wrist(2) };
    const hand = handShapes(HAND_POSES.relaxed, frame, -s, 1.85);
    paws.add(hand.palm);
    for (const digit of hand.digits) {
      for (const [i, shape] of digit.entries()) paws.add(shape, i ? shape.k : 0.3);
      // karom az utolsó ujjperc folytatásában
      const last = [...digit].reverse().find((shape) => shape.along);
      const mid = [0, 1, 2].map((a) => (last.box[0][a] + last.box[1][a]) / 2),
        base = [0, 1, 2].map((a) => wrist(a)),
        u = mid.map((v, a) => v - base[a]),
        len = Math.hypot(...u),
        go = (t, down) => mid.map((v, a) => v + (u[a] / len) * t - (a === 1 ? down : 0));
      nails.add(limb(go(0.4, 0), go(2.3, 0.5), 0.42, 0.05, { k: 0 }), 0);
    }
    const foot = { frame: leg(s).foot };
    paws.add([
      ball([0.2, -0.5, 0], [2.3, 1.5, 1.9], { ...foot, k: 0.4 }),
      ball([2.2, -0.95, 0], [2.6, 1.05, 2.1], { ...foot, k: 0.6 }),
      [-1.35, -0.45, 0.45, 1.35].map((z) =>
        ball([4.5 - Math.abs(z) * 0.3, -1.1, z], [1.1, 0.82, 0.58], { ...foot, k: 0.2 }),
      ),
    ]);
    nails.add(
      [-1.35, -0.45, 0.45, 1.35].map((z) =>
        limb([5.2 - Math.abs(z) * 0.3, -1, z], [6.7 - Math.abs(z) * 0.3, -1.75, z * 1.06], 0.4, 0.05, {
          ...foot,
          k: 0,
        }),
      ),
      0,
    );
  }

  /* ---------- fej: nagy, lehajtott, előreugró; a mértéke és a helye a BIG és a LOW ---------- */
  const BIG = 1.24,
    LOW = [1.9, -0.5, 0];
  const at = (q) => q.map((v, i) => v * BIG + LOW[i]);
  const hBall = (c, r, o) => ball(at(c), typeof r === 'number' ? r * BIG : r.map((v) => v * BIG), { ...H, ...o });
  const hLimb = (a, b, r0, r1, o) => limb(at(a), at(b), r0 * BIG, r1 * BIG, { ...H, ...o });
  const hTube = (points, r0, r1, o, n) => tube(points.map(at), r0 * BIG, r1 * BIG, { ...H, ...o }, n);
  const face = new Layer(hide, onHead)
    .add([
      hBall([-0.1, 2.7, 0], [2.4, 2.4, 2.2]),
      hBall([1.7, 1.2, 0], [1.75, 1.45, 1.75], { k: 0.6 }), // pofa
      hBall([2.7, 0.75, 0], [1.25, 1.05, 1.4], { k: 0.5 }),
      // dühösen összevont homlokeresz
      ...both((s) => hLimb([2.75, 2.75, s * 0.2], [1.6, 3.55, s * 1.75], 0.62, 0.5, { k: 0.3 })),
      hLimb([2.4, 2.6, 0], [3.35, 1.95, 0], 0.5, 0.42, { k: 0.3 }), // orrnyereg
      hBall([3.45, 1.75, 0], [0.5, 0.42, 0.78], { k: 0.2 }),
      both((s) => hBall([1.7, 1.9, s * 1.5], [0.95, 0.6, 0.5], { k: 0.35 })),
    ])
    .cut([
      both((s) => [
        hBall([2.65, 2.35, s * 0.95], [0.6, 0.34, 0.5], { k: 0.15 }),
        hBall([3.85, 1.65, s * 0.34], [0.25, 0.17, 0.18], { k: 0.08 }),
        // felhúzott ajak ráncai
        ...[0, 1, 2].map((i) =>
          hLimb(
            [3.1 - i * 0.35, 1.75 + i * 0.1, s * (0.85 + i * 0.22)],
            [3.3 - i * 0.45, 1.1, s * (1.1 + i * 0.25)],
            0.09,
            0.09,
            {
              k: 0.2,
            },
          ),
        ),
      ]),
      hBall([3.3, 0.55, 0], [1.45, 0.48, 1.3], { k: 0.2 }), // nyitott száj
    ]);
  const mouth = new Layer(
    (p, n, light) => ({ color: shade([92, 18, 24], 0.35 + 0.6 * light), material: SHELL }),
    onHead,
  ).add(hBall([2.3, 0.55, 0], [1.35, 0.55, 1.2]));
  const fangs = new Layer((p, n, light, layer, edge) => {
    const c = mix([126, 102, 70], [206, 192, 160], smooth(0.02, 0.2, edge));
    return { color: shade(c, 0.4 + 0.65 * light), material: SHELL };
  }, onHead).add([
    both((s) => [
      hLimb([3.3, 0, s * 1.12], [3.85, 1.95, s * 1.4], 0.4, 0.04), // alsó agyar
      hLimb([3.9, 1.05, s * 0.72], [4.05, 0.05, s * 0.74], 0.24, 0.04),
      hLimb([4.1, 1.05, s * 0.26], [4.2, 0.5, s * 0.26], 0.17, 0.05),
      hLimb([3.95, 0, s * 0.62], [4.05, 0.62, s * 0.62], 0.18, 0.05),
      hLimb([4.05, 0, s * 0.2], [4.15, 0.5, s * 0.2], 0.16, 0.05),
    ]),
  ]);
  const eyes = new Layer(() => ({ color: king ? [130, 226, 255] : [104, 196, 255], material: GLOW }), onHead).add(
    both((s) => hLimb([2.72, 2.2, s * 0.72], [2.45, 2.44, s * 1.12], 0.2, 0.15)),
  );
  const mane = new Layer(fur, { weigh: (p) => (p[1] > 34 ? [4, 4, 1] : weighBody(p, [2, 3, 4])) })
    .add([hBall([-0.8, 3.2, 0], [2.7, 2.5, 2.6]), hBall([-1.3, 1.2, 0], [2.7, 2.6, 3], { k: 0.8 })])
    .bend((d, p) =>
      d > 2
        ? d
        : Math.max(d + 0.5 - strands(p), local(4, p)[0] - LOW[0] - 1.6 + 0.6 * noise(p[1] * 1.4, p[2] * 1.4, 1)),
    )
    .add(
      both((s) =>
        range(14, (i) => {
          const a = 0.2 + i * 0.2,
            x = 1.1 - i * 0.24,
            y = 4.6 - i * 0.36;
          return hLimb(
            [x, y, s * (1.2 + Math.sin(a) * 1.1)],
            [x - 1.8 - rand() * 0.5, y - 2.8 - rand() * 1.2, s * (2.5 + Math.sin(a) * 1.1 + rand() * 0.4)],
            0.58,
            0.05,
            { k: 0.35 },
          );
        }),
      ),
    );
  // az álláról előrelógó szakáll a fejjel mozog
  const beard = new Layer(fur, onHead).add(
    range(king ? 17 : 11, (i) => {
      const n = king ? 16 : 10,
        z = -1.9 + (3.8 * i) / n,
        long = (king ? 3.9 : 1.5) * (1 - Math.abs(z) * 0.26) + rand() * 0.8;
      return hLimb([3.3 - Math.abs(z) * 0.5, 0, z], [4.9 - Math.abs(z) * 0.4, -0.3 - long, z * 0.8], 0.46, 0.05, {
        k: 0.3,
      });
    }),
  );
  // bordás kosszarv: vastagon indul, hátra, majd előre csavarodik
  const spiral = range(9, (i) => {
    const a = 0.5 + i * 0.62,
      r = 2.5 - i * 0.1;
    return [-0.9 - Math.cos(a) * -r * 0.95, 3.3 + Math.sin(a) * r, 1.7 + i * 0.36];
  });
  const horn = (p, n, light, layer, edge) => {
    const q = local(4, p),
      a = Math.atan2((q[1] - LOW[1]) / BIG - 3.3, (q[0] - LOW[0]) / BIG + 0.9);
    const rib = 0.72 + 0.28 * Math.sin(a * 17);
    const c = mix(
      king ? [30, 34, 44] : [46, 40, 36],
      king ? [104, 122, 142] : [140, 124, 100],
      smooth(0.04, 0.3, edge),
    );
    return { color: shade(c, rib * (0.45 + 0.7 * light)), material: SHELL };
  };
  const horns = new Layer(horn, onHead)
    .add(
      both((s) =>
        hTube(
          spiral.map(([x, y, z]) => [x, y, s * z]),
          1.15,
          0.12,
          { k: 0.08 },
          6,
        ),
      ),
    )
    .bend((d, p) => {
      if (d > 1) return d;
      const q = local(4, p),
        a = Math.atan2((q[1] - LOW[1]) / BIG - 3.3, (q[0] - LOW[0]) / BIG + 0.9);
      return d - 0.1 * Math.sin(a * 17);
    });

  /* ---------- a fogság nyoma: bilincs, elszakadt lánc ---------- */
  const iron = new Layer(rusty([96, 88, 82], 0.7), { weigh: (p) => onHand.weigh(p) });
  for (const s of SIDES) {
    const [, lower] = armBones(s);
    iron.plate(sleeves, 0.42, wrapped(lower, s, { from: 5.1, to: 6.3, reach: 4.2 }), 0.12);
    const l = { frame: arm(s).lower };
    if (s > 0)
      iron.add(
        range(5, (i) => ring(side(s, [0.2, 6 + i * 0.85, 2.5 + 0.1 * i]), 0.52, 0.17, i % 2 ? 0 : 2, { ...l, k: 0 })),
        0,
      );
  }

  // vas nyakörv a letépett lánccal
  const collar = new Layer(rusty([70, 64, 60], 0.7), onChest)
    .add([ring([0.3, 31.5, 0], 4.5, 0.62, 1), ring([0.3, 32.3, 0], 4.3, 0.34, 1, { k: 0.2 })])
    .add(
      range(9, (i) => {
        const a = -1.5 + i * 0.375;
        return limb(
          [0.3 + Math.cos(a) * 4.7, 31.5, Math.sin(a) * 4.7],
          [0.3 + Math.cos(a) * 6, 31, Math.sin(a) * 6],
          0.42,
          0.05,
          { k: 0.05 },
        );
      }),
      0,
    )
    .add(
      links(
        [
          [4.8, 31.2, 1.6],
          [5.7, 29, 1.8],
          [5.6, 26, 1.5],
          [5.7, 23.6, 1.9],
        ],
        0.8,
        0.22,
      ),
      0,
    );

  /* ---------- jég ---------- */
  const ice = (p, n, light, layer, edge) => ({
    color: shade(
      mix(
        [44, 96, 140],
        [170, 212, 234],
        smooth(0.02, 0.26, edge) * 0.7 + 0.3 * smooth(0.4, 0.7, clouds(p[0], p[1], p[2])),
      ),
      0.62 + 0.42 * light,
    ),
    material: ICE,
  });
  const icicles = new Layer(ice, { weigh: (p) => weighBody(p, undefined, 1.1) });
  for (const s of SIDES) {
    const { upper, lower } = arm(s);
    for (let i = 0; i < 6; i++) {
      const y = 1.8 + i * 0.7;
      icicles.add(
        limb(side(s, [-2.4, y, 0.6 - i * 0.2]), side(s, [-4 - rand(), y + 2 + rand(), 0.6 - i * 0.2]), 0.42, 0.05, {
          frame: lower,
          k: 0.05,
        }),
      );
    }
    for (let i = 0; i < (king ? 7 : 4); i++) {
      const a = -1.2 + (i / (king ? 6 : 3)) * 2.4,
        h = king ? 4.2 + rand() * 2.4 : 2 + rand() * 1.2;
      icicles.add(
        limb(
          side(s, [Math.sin(a) * 2.6, -1.4, 1 + Math.cos(a) * 1.2]),
          side(s, [Math.sin(a) * 4.6, -1.6 - h, 1.8 + Math.cos(a) * 2]),
          king ? 1.05 : 0.6,
          0.06,
          {
            frame: upper,
            k: 0.1,
          },
        ),
      );
    }
  }
  const extras = [];
  if (king) {
    // jégagancs: a szarvak fölött két ágas-bogas korona
    extras.push(
      new Layer(ice, onHead).add(
        both((s) => {
          const limb = hLimb,
            tube = hTube;
          const main = [
            [-0.4, 5, s * 1.1],
            [-1.2, 7.6, s * 2.6],
            [-1.0, 10.6, s * 4.3],
            [0.4, 13.4, s * 4.9],
          ];
          return [
            tube(main, 0.85, 0.1, { ...H, k: 0.1 }, 5),
            limb([-1.1, 7.2, s * 2.4], [1.6, 9.8, s * 2.4], 0.55, 0.06, { ...H, k: 0.12 }),
            limb([-1, 9, s * 3.5], [-3.4, 12, s * 4.6], 0.55, 0.06, { ...H, k: 0.12 }),
            limb([-0.9, 10.2, s * 4.2], [2.2, 12.2, s * 5.4], 0.45, 0.06, { ...H, k: 0.12 }),
            limb([0.8, 5.2, s * 0.5], [1.4, 8, s * 0.7], 0.5, 0.05, { ...H, k: 0.1 }),
          ];
        }),
      ),
      // a mellét legyezőszerűen szétálló jégszilánkok fedik, a közepükön hideg fény
      new Layer(ice, onChest)
        .plate(coat, 0.8, (p) => Math.max(1.6 - p[0], Math.abs(p[2]) * 0.8 + Math.abs(p[1] - 27) * 0.7 - 2.9), 0.2)
        .add(
          both((s) =>
            range(5, (i) =>
              limb(
                [4.3, 25 + i * 0.95, s * 0.7],
                [5.7 - i * 0.25 + rand() * 0.5, 24.4 + i * 1.75 + rand() * 0.5, s * (3 + Math.sin(i * 0.8) * 1.7)],
                0.95,
                0.05,
                { k: 0.08 },
              ),
            ),
          ),
        )
        .cut(ball([6.2, 27.6, 0], [1.5, 1, 0.85]), 0.15),
      new Layer(() => ({ color: [150, 232, 255], material: GLOW }), onChest).add(ball([5, 27.6, 0], [0.6, 0.7, 0.55])),
    );
  }
  const isHead = (p, m = 0) => p[1] > 33.4 + m && p[0] > -3.8 + m && Math.abs(p[2]) < (p[1] > 41 ? 9 : 7.4) - m;
  return sculpt({
    layers: [
      trunk,
      coat,
      sleeves,
      locks,
      paws,
      nails,
      iron,
      ...(king ? [] : [collar]),
      icicles,
      mouth,
      face,
      eyes,
      fangs,
      mane,
      beard,
      horns,
      ...extras,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-9, -0.6, -15],
          [8.4, king ? 41 : 37.4, 15],
        ],
        cell: 0.2,
        owns: (p) => !isHead(p, 0.14),
      },
      {
        box: [
          [-6, 32.6, -8],
          [8.4, king ? 54 : 44.6, 8],
        ],
        cell: 0.14,
        owns: isHead,
      },
    ],
  });
}
