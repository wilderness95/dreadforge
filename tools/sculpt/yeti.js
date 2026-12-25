// A Hórém: hatalmas, fehér bundás hegyi vadállat csavart szarvval; a csuklóján még ott a Vaskorona elszakadt lánca.
// king: a Jégszarvú, a hó ura: jégből nőtt agancs, jégpáncél, jegesedő szakáll.
import { random } from './folds.js';
import { armBones, both, onChest, onHead, rigidOn, wrapped } from './gear.js';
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

// szőrcsomók: lefelé futó, egymást takaró tincsek
const tufts = (p, coarse = 1) => {
  const a = Math.atan2(p[2], p[0]) * 5,
    y = p[1] * 0.42;
  const lock = noise(p[0] * 0.95 + a * 0.2, y + noise(p[0], 1, p[2]) * 0.8, p[2] * 0.95),
    fine = noise(p[0] * 2.6, p[1] * 0.75, p[2] * 2.6);
  const step = 1 - ((((p[1] * 0.36 + noise(p[0] * 0.8, 7, p[2] * 0.8) * 1.6) % 1) + 1) % 1);
  return coarse * (0.72 * lock + 0.32 * fine + 0.42 * step * step);
};

export function buildYeti({ king = false } = {}) {
  const rand = random(king ? 90 : 37);
  const warm = king ? [138, 154, 178] : [188, 182, 168],
    cold = king ? [36, 50, 74] : [66, 71, 80];
  const fur = (p, n, light) => {
    const deep = smooth(0.3, 0.95, light);
    let c = mix(cold, warm, 0.25 + 0.75 * smooth(0.25, 0.75, tufts(p) / 1.3));
    c = mix(shade(cold, 0.6), c, deep);
    // a hasa és a térde piszkos, a háta havas
    c = mix(
      c,
      [92, 74, 58],
      0.35 * smooth(0.5, 0.75, clouds(p[0] * 0.3, p[1] * 0.25, p[2] * 0.3)) * smooth(28, 12, p[1]),
    );
    c = mix(c, [212, 222, 234], 0.65 * smooth(0.45, 0.9, n[1]) * smooth(24, 31, p[1]));
    return { color: shade(c, 0.5 + 0.58 * light), material: FUR };
  };
  const hide = (p, n, light, layer, edge) => {
    let c = mix([54, 62, 78], [98, 108, 124], smooth(0.4, 0.7, clouds(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8)));
    c = mix(c, [150, 158, 170], 0.45 * smooth(0.08, 0.3, edge));
    return { color: shade(mix(shade(c, 0.35), c, smooth(0.2, 0.95, light)), 0.45 + 0.62 * light), material: SKIN };
  };

  /* ---------- test ---------- */
  const trunk = new Layer(null, { hidden: true }).add(torso(1.5)).add([
    ball([0.4, 24.4, 0], [4, 4.6, 5], { k: 1.4 }),
    ball([-0.9, 30.2, 0], [4.4, 4.4, 5.6], { k: 1.4 }), // púp
    ball([1.6, 29.2, 0], [3.4, 3.6, 4.8], { k: 1.2 }),
    ball([0, 20.6, 0], [3.4, 2.6, 4.3], { k: 1 }),
    limb([-1.6, 32.6, 0], [-0.6, 35, 0], 3.6, 2.6, { k: 1.2 }),
  ]);
  const coat = new Layer(fur, { weigh: (p) => weighBody(p, undefined, 1.1) }).over(trunk);
  for (const s of SIDES) {
    const { upper, lower } = arm(s),
      l = leg(s),
      u = { frame: upper };
    coat.add([
      ball(side(s, [0, 0.8, 0.5]), [3.5, 3.6, 3.1], { ...u, k: 1.4 }),
      limb([0, 0, 0], [0, 7, 0], 2.7, 2.25, { ...u, k: 1 }),
      ball(side(s, [-0.4, 6.2, 0.2]), [2.6, 2.2, 2.4], { ...u, k: 0.8 }),
      limb([0, 0, 0], [0, 5.4, 0], 2.3, 2.35, { frame: lower, k: 0.8 }),
      ball(side(s, [-0.2, 3.6, 0.3]), [2.6, 3, 2.5], { frame: lower, k: 0.8 }),
      ball([-0.4, 19, s * 2], [3, 3, 2.7], { k: 1.2 }),
      limb([0, 0.6, 0], [0, 9.4, 0], 3, 2.3, { frame: l.upper, k: 1 }),
      limb([0, 0, 0], [0, 7.4, 0], 2.35, 2.2, { frame: l.lower, k: 0.8 }),
      ball([-0.4, 5.6, 0], [2.7, 2.7, 2.5], { frame: l.lower, k: 0.8 }), // boka fölötti gallér
    ]);
  }
  coat.bend((d, p) => (d > 2.6 ? d : d + 0.55 - tufts(p)));
  // csüngő tincsek: alkar, hát, ágyék, térd
  const locks = new Layer(fur, { weigh: (p) => weighBody(p, undefined, 1.1) });
  for (const s of SIDES) {
    const { lower } = arm(s),
      l = leg(s).lower;
    for (let i = 0; i < 11; i++) {
      const y = 1.4 + i * 0.44,
        x = -1.6 - rand() * 0.8,
        out = (rand() - 0.5) * 2.6;
      locks.add(
        limb(side(s, [x, y, out]), side(s, [x - 1.4 - rand(), y + 2.4 + rand(), out * 1.1]), 0.62, 0.06, {
          frame: lower,
          k: 0.35,
        }),
      );
    }
    for (let i = 0; i < 9; i++) {
      const a = -1.5 + i * 0.6;
      locks.add(
        limb(
          [Math.cos(a) * 2.1, 5.6, Math.sin(a) * 2.1],
          [Math.cos(a) * 2.9, 8.4 + rand() * 0.8, Math.sin(a) * 2.9],
          0.66,
          0.08,
          {
            frame: l,
            k: 0.4,
          },
        ),
      );
    }
    for (let i = 0; i < 8; i++) {
      const x = -3 + i * 0.95;
      locks.add(
        limb(
          [x, 19.6, s * (3.8 - Math.abs(x) * 0.25)],
          [x * 1.1, 14.6 + rand() * 1.4, s * (4.4 - Math.abs(x) * 0.2)],
          0.95,
          0.1,
          { k: 0.5 },
        ),
      );
    }
  }
  for (let i = 0; i < 15; i++) {
    const z = -4.6 + (i % 5) * 2.3 + rand() * 0.5,
      y = 34 - Math.floor(i / 5) * 2.8;
    locks.add(
      limb([-3.2 - Math.floor(i / 5) * 0.35, y, z], [-5.4 - rand() * 0.6, y - 3.4, z * 1.12], 0.9, 0.08, { k: 0.45 }),
    );
  }
  // csupasz, sötét mellkas
  const chest = new Layer(hide, onChest)
    .add(
      both((s) => [
        ball([4.1, 29.8, s * 1.75], [1.3, 1.9, 1.95], { k: 0.4 }),
        ...range(3, (i) => ball([4.2 - i * 0.05, 26.8 - i * 1.5, s * 0.95], [0.85, 0.9, 1], { k: 0.3 })),
      ]),
    )
    .bend((d, p) => (d > 1 ? d : d - 0.12 * (noise(p[0] * 2, p[1] * 2, p[2] * 2) - 0.5)));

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

  /* ---------- fej ---------- */
  const face = new Layer(hide, onHead)
    .add([
      ball([-0.1, 2.7, 0], [2.4, 2.5, 2.2], H),
      ball([1.5, 1.4, 0], [1.6, 1.55, 1.75], { ...H, k: 0.6 }), // pofa
      ball([2.2, 0.9, 0], [1.2, 1.05, 1.35], { ...H, k: 0.5 }),
      limb([1.9, 3.2, -1.3], [1.9, 3.2, 1.3], 0.62, 0.62, { ...H, k: 0.35 }), // homlokeresz
      ball([2.75, 2, 0], [0.55, 0.5, 0.72], { ...H, k: 0.25 }), // orr
      both((s) => ball([1.6, 2.2, s * 1.35], [0.9, 0.6, 0.55], { ...H, k: 0.35 })),
    ])
    .cut([
      both((s) => [
        ball([2.45, 2.62, s * 0.86], [0.62, 0.36, 0.5], { ...H, k: 0.2 }),
        ball([3.2, 1.95, s * 0.3], [0.25, 0.18, 0.17], { ...H, k: 0.08 }),
        ...[0, 1, 2].map((i) =>
          limb(
            [2.5 - i * 0.35, 1.9 + i * 0.12, s * (0.8 + i * 0.2)],
            [2.9 - i * 0.5, 1.35, s * (0.9 + i * 0.3)],
            0.09,
            0.09,
            { ...H, k: 0.2 },
          ),
        ),
      ]),
      ball([2.8, 0.75, 0], [1.3, 0.42, 1.25], { ...H, k: 0.2 }), // nyitott száj
    ]);
  const mouth = new Layer(
    (p, n, light) => ({ color: shade([116, 26, 34], 0.4 + 0.6 * light), material: SHELL }),
    onHead,
  ).add(ball([1.9, 0.75, 0], [1.2, 0.5, 1.15], H));
  const fangs = new Layer(
    (p, n, light) => ({ color: shade([228, 218, 190], 0.45 + 0.65 * light), material: SHELL }),
    onHead,
  ).add([
    both((s) => [
      limb([3.0, 0.2, s * 0.95], [3.3, 1.9, s * 1.12], 0.32, 0.05, { ...H, k: 0 }), // alsó agyar
      limb([3.2, 1.2, s * 0.62], [3.25, 0.35, s * 0.62], 0.2, 0.05, { ...H, k: 0 }),
      limb([3.3, 1.2, s * 0.22], [3.3, 0.65, s * 0.22], 0.16, 0.06, { ...H, k: 0 }),
      limb([3.1, 0.3, s * 0.45], [3.15, 0.95, s * 0.45], 0.17, 0.05, { ...H, k: 0 }),
    ]),
  ]);
  const eyes = new Layer(() => ({ color: king ? [130, 226, 255] : [104, 196, 255], material: GLOW }), onHead).add(
    both((s) => ball([2.2, 2.6, s * 0.86], [0.32, 0.24, 0.34], H)),
  );
  const mane = new Layer(fur, { weigh: (p) => (p[1] > 35 ? [4, 4, 1] : weighBody(p, [2, 3, 4])) })
    .add([ball([-0.7, 3.5, 0], [2.7, 2.6, 2.6], H), ball([-1.2, 1.4, 0], [2.6, 2.6, 2.9], { ...H, k: 0.8 })])
    .bend((d, p) =>
      d > 2 ? d : Math.max(d + 0.4 - tufts(p, 0.8), local(4, p)[0] - 1.45 + 0.5 * noise(p[1] * 2, p[2] * 2, 1)),
    )
    .add(
      both((s) =>
        range(9, (i) => {
          const a = 0.25 + i * 0.3;
          const x = 0.9 - i * 0.32,
            y = 4.9 - i * 0.62;
          return limb(
            [x, y, s * (1.4 + Math.sin(a) * 0.9)],
            [x - 1.6, y - 1.6 - rand(), s * (2.8 + Math.sin(a) * 0.9 + rand() * 0.4)],
            0.62,
            0.07,
            {
              ...H,
              k: 0.3,
            },
          );
        }),
      ),
    )
    // szakáll
    .add(
      range(king ? 13 : 9, (i) => {
        const n = king ? 12 : 8,
          z = -1.7 + (3.4 * i) / n,
          long = (king ? 4.4 : 2.4) * (1 - Math.abs(z) * 0.28) + rand() * 0.7;
        return limb([2.1 - Math.abs(z) * 0.5, -0.1, z], [2.6 - Math.abs(z) * 0.4, -0.2 - long, z * 0.8], 0.5, 0.06, {
          ...H,
          k: 0.3,
        });
      }),
    );
  const horn = (p, n, light, layer, edge) => {
    const rings = 0.8 + 0.2 * Math.sin(Math.hypot(p[0] + 1, p[1] - 41) * 5 + p[2] * 2);
    return {
      color: shade(mix([62, 56, 54], [156, 142, 122], smooth(0.04, 0.3, edge)), rings * (0.45 + 0.7 * light)),
      material: SHELL,
    };
  };
  const horns = new Layer(horn, onHead).add(
    both((s) =>
      tube(
        [
          [0.4, 4.3, s * 1.5],
          [-0.4, 5.6, s * 3.2],
          [-1.6, 4.9, s * 4.5],
          [-1.4, 2.9, s * 4.7],
          [0.5, 1.9, s * 4.6],
          [2.2, 2.9, s * 4.7],
        ],
        1.05,
        0.1,
        { ...H, k: 0.1 },
        6,
      ),
    ),
  );

  /* ---------- a fogság nyoma: bilincs, elszakadt lánc ---------- */
  const iron = new Layer(rusty([96, 88, 82], 0.7), { weigh: (p) => onHand.weigh(p) });
  for (const s of SIDES) {
    const [, lower] = armBones(s);
    iron.plate(coat, 0.42, wrapped(lower, s, { from: 5.1, to: 6.3, reach: 4.2 }), 0.12);
    const l = { frame: arm(s).lower };
    if (s > 0)
      iron.add(
        range(5, (i) => ring(side(s, [0.2, 6 + i * 0.85, 2.5 + 0.1 * i]), 0.52, 0.17, i % 2 ? 0 : 2, { ...l, k: 0 })),
        0,
      );
  }

  /* ---------- jég ---------- */
  const ice = (p, n, light, layer, edge) => ({
    color: shade(
      mix(
        [74, 128, 170],
        [176, 214, 234],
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
          const main = [
            [-0.4, 5, s * 1.1],
            [-1.2, 7.6, s * 2.6],
            [-0.6, 10.4, s * 3.6],
            [0.6, 13, s * 3.8],
          ];
          return [
            tube(main, 0.85, 0.1, { ...H, k: 0.1 }, 5),
            limb([-1.1, 7.2, s * 2.4], [1.6, 9.8, s * 2.4], 0.55, 0.06, { ...H, k: 0.12 }),
            limb([-0.9, 8.6, s * 3], [-3, 11.4, s * 3.9], 0.55, 0.06, { ...H, k: 0.12 }),
            limb([-0.6, 10, s * 3.5], [1.7, 12, s * 4.7], 0.45, 0.06, { ...H, k: 0.12 }),
            limb([0.8, 5.2, s * 0.5], [1.4, 8, s * 0.7], 0.5, 0.05, { ...H, k: 0.1 }),
          ];
        }),
      ),
      // jéglemez a mellén, belül kék fénnyel
      new Layer(ice, onChest)
        .plate(coat, 1, (p) => Math.max(2.4 - p[0], Math.abs(p[2]) + Math.abs(p[1] - 29) * 0.62 - 3.4), 0.2)
        .cut(ball([6.4, 29, 0], [1.4, 1.5, 1.3]), 0.2),
      new Layer(() => ({ color: [150, 232, 255], material: GLOW }), onChest).add(
        ball([5.1, 29, 0], [0.75, 1.15, 0.95]),
      ),
    );
  }
  const isHead = (p, m = 0) => p[1] > 34.6 + m && p[0] > -3.6 + m;
  return sculpt({
    layers: [trunk, coat, locks, chest, paws, nails, iron, icicles, mouth, face, eyes, fangs, mane, horns, ...extras],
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
          [-5.6, 31, -6.6],
          [5.6, king ? 52 : 44.6, 6.6],
        ],
        cell: 0.14,
        owns: isHead,
      },
    ],
  });
}
