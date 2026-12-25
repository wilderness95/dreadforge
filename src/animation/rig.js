// A bestiák csontváza: a forgásokból csontmátrixok (content/animations/rigs.js a csontok helyével).
import { RIGS } from '../../content/animations/rigs.js';
import { basis, mulMat, transform } from '../core/matrix.js';

const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];

// előbb x, aztán y, végül z körül fordul
function rotation([rz, ry = 0, rx = 0]) {
  const turn = (a, b, angle) => {
    const m = [X, Y, Z].map((v) => [...v]),
      c = Math.cos(angle),
      s = Math.sin(angle);
    m[a][a] = m[b][b] = c;
    m[a][b] = s;
    m[b][a] = -s;
    return basis([0, 0, 0], ...m);
  };
  let m = turn(0, 1, rz);
  if (ry) m = mulMat(m, turn(2, 0, ry));
  if (rx) m = mulMat(m, turn(1, 2, rx));
  return m;
}

const shift = (v) => basis(v, X, Y, Z);
const minus = (v) => v.map((x) => -x);

// pose: csont neve -> szög (z körül) vagy [z, y, x]; root: az egész test eltolása
export function pack(rig, pose) {
  const world = {},
    out = new Float32Array(16 * 16);
  Object.entries(RIGS[rig]).forEach(([name, { on, at }], i) => {
    const angle = pose[name] ?? 0,
      parent = on ? world[on] : shift(pose.root ?? [0, 0, 0]);
    world[name] = mulMat(
      parent,
      mulMat(shift(at), mulMat(rotation(Array.isArray(angle) ? angle : [angle]), shift(minus(at)))),
    );
    out.set(world[name], i * 16);
  });
  for (let i = Object.keys(RIGS[rig]).length; i < 16; i++) out.set(shift([0, 0, 0]), i * 16);
  return { bones: out, at: (name, point = RIGS[rig][name].at) => transform(world[name], point) };
}

// két póz között; ami csak az egyikben szerepel, az nulláról indul
export function blendRig(a, b, t) {
  const out = {};
  for (const name of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p = [a[name] ?? 0].flat(),
      q = [b[name] ?? 0].flat();
    out[name] = [0, 1, 2].map((i) => (p[i] ?? 0) + ((q[i] ?? 0) - (p[i] ?? 0)) * t);
  }
  return out;
}

// Ha egy talp a padló alá kerülne, annyival följebb emeli az egész testet. feet: [csont, a talp helye a modellben]
export function plant(rig, feet) {
  const low = Math.min(0, ...feet.map(([name, point]) => rig.at(name, point)[1]));
  if (low < 0) for (let i = 0; i < 16; i++) rig.bones[i * 16 + 13] -= low;
  const { at } = rig;
  return { ...rig, at: (...args) => at(...args).map((v, k) => (k === 1 ? v - low : v)) };
}
