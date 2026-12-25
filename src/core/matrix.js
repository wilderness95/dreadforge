// 3D vektorok és 4×4-es mátrixok (oszlopfolytonos).

export const mulMat = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};

export const basis = (o, X, Y, Z) =>
  new Float32Array([X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, o[0], o[1], o[2], 1]);

export const IDENTITY = basis([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);

export const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

export const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const vNorm = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export const vCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const basisAlongY = (o, Y, X) => {
  Y = vNorm(Y);
  X = vNorm(vSub(X, vScale(Y, vDot(X, Y))));
  return basis(o, X, Y, vCross(X, Y));
};

export const rigidInverse = (m) => {
  const o = new Float32Array(16);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 4 + j] = m[j * 4 + i];
  for (let j = 0; j < 3; j++) o[12 + j] = -(m[12] * m[j * 4] + m[13] * m[j * 4 + 1] + m[14] * m[j * 4 + 2]);
  o[15] = 1;
  return o;
};

export const transform = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
];

// modell (y felfelé) -> pálya (y lefelé)
export const placeModel = (x, y, z, { s = 1, yaw = 0, roll = 0, sx = 1, sy = 1, sz = 1, pitch = 0 } = {}) => {
  const c = Math.cos(yaw),
    n = Math.sin(yaw),
    a = Math.cos(roll),
    b = Math.sin(roll),
    e = Math.cos(pitch),
    f = Math.sin(pitch);
  const Ry = basis([0, 0, 0], [c, 0, n], [0, 1, 0], [-n, 0, c]),
    Rz = basis([0, 0, 0], [a, b, 0], [-b, a, 0], [0, 0, 1]),
    Rx = basis([0, 0, 0], [1, 0, 0], [0, e, f], [0, -f, e]);
  let m = mulMat(Rz, mulMat(Ry, Rx));
  m = mulMat(m, basis([0, 0, 0], [sx * s, 0, 0], [0, sy * s, 0], [0, 0, sz * s]));
  for (const i of [1, 5, 9]) m[i] = -m[i];
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
};
