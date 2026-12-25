// A csontváz: ízületek alaphelyzete és a csontok nyugalmi mátrixa.
import { basis, basisAlongY, rigidInverse, vAdd, vScale, vSub } from '../core/matrix.js';

const ARM_DIR = [0, -0.883, 0.469];

const mirrorZ = (v) => [v[0], v[1], -v[2]];

const JOINTS = {
  hip: [0, 20.7, 0],
  m: [0, 26.7, 0],
  ch: [0, 32.7, 0],
  hd: [0.2, 35.2, 0],
  S: [0, 31.8, 4.45],
  HP: [0, 20.7, 1.95],
  K: [0.05, 11.2, 3.1],
  A: [0, 1.9, 4.1],
};

JOINTS.E = vAdd(JOINTS.S, vScale(ARM_DIR, 7));
JOINTS.W = vAdd(JOINTS.E, vScale(ARM_DIR, 6.8));

export const REST_INVERSE = (() => {
  const X = [1, 0, 0],
    Y = [0, 1, 0],
    r = [
      basis(JOINTS.hip, X, Y, [0, 0, 1]),
      basis(JOINTS.hip, X, Y, [0, 0, 1]),
      basis(JOINTS.m, X, Y, [0, 0, 1]),
      basis(JOINTS.ch, X, Y, [0, 0, 1]),
      basis(JOINTS.hd, X, Y, [0, 0, 1]),
      basisAlongY(JOINTS.S, ARM_DIR, X),
      basisAlongY(JOINTS.E, ARM_DIR, X),
      basisAlongY(mirrorZ(JOINTS.S), mirrorZ(ARM_DIR), X),
      basisAlongY(mirrorZ(JOINTS.E), mirrorZ(ARM_DIR), X),
    ];
  for (const f of [(v) => v, mirrorZ])
    r.push(
      basisAlongY(f(JOINTS.HP), f(vSub(JOINTS.K, JOINTS.HP)), X),
      basisAlongY(f(JOINTS.K), f(vSub(JOINTS.A, JOINTS.K)), X),
      basis(f(JOINTS.A), X, Y, [0, 0, 1]),
    );
  return r.map(rigidInverse);
})();
