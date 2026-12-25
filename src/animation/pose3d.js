// A 2D pózból 3D csontváz: karok és lábak inverz kinematikával.
import { BASE_POSE } from '../../content/animations/base-pose.js';
import { FIGURE_YAW } from '../../content/models/figure-settings.js';
import { REST_INVERSE } from './skeleton.js';
import { TAU, clamp, lerp, lerp3 } from '../core/math.js';
import { IDENTITY, basis, basisAlongY, mulMat, vAdd, vCross, vDot, vNorm, vScale, vSub } from '../core/matrix.js';
import { game } from '../core/state.js';

const solveIk = (A, B, a, b, pole) => {
  let d = vSub(B, A),
    l = Math.hypot(...d) || 0.01;
  const mx = a + b - 0.04;
  if (l > mx) {
    d = vScale(d, mx / l);
    l = mx;
    B = vAdd(A, d);
  }
  const u = vScale(d, 1 / l),
    x = (a * a - b * b + l * l) / (2 * l),
    h = Math.sqrt(Math.max(0.0004, a * a - x * x));
  const e = vNorm(vSub(pole, vScale(u, vDot(pole, u))));
  return [vAdd(vAdd(A, vScale(u, x)), vScale(e, h)), B, e];
};

const rotateZ = (v, a) => [v[0] * Math.cos(a) + v[1] * Math.sin(a), -v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];

export function pose3d(e, k) {
  const p = e.out || BASE_POSE,
    o = {},
    a1 = p.tl,
    a2 = p.tl + p.tb,
    big = k === 'H' || k === 'O',
    M = k === 'M';
  const base = (an, yw) => {
    const c = Math.cos(yw),
      s = Math.sin(yw);
    return [rotateZ([c, 0, s], an), rotateZ([0, 1, 0], an), rotateZ([-s, 0, c], an)];
  };
  const gunny = p.nw > 0.5 && p.ow > 0.5 ? 1 : 0,
    twY = clamp(-p.tw * 0.16, -0.5, 0.5),
    fc = lerp(0.14 + twY + gunny * 0.2 + (p.ga > 2.9 ? -0.45 : 0), 1.19, p.rear),
    fp = lerp(0.05 - twY * 0.45, 0.64, p.rear);
  const hip = [p.hx, p.hh + 0.4, 0],
    [X0, Y0, Z0] = base(a1 * 0.45, fp),
    [X1, Y1, Z1] = base(a1, (fp + fc) / 2),
    [X2, Y2, Z2] = base(a2, fc),
    m = vAdd(hip, vScale(Y1, 6)),
    ch = vAdd(m, vScale(Y2, 6)),
    aN = a2 * 0.75,
    [Xn, Yn, Zn] = base(aN + p.hr * 0.35, fc * 0.4),
    nk = ch,
    hd = vAdd(nk, vAdd(vScale(Yn, 2.5), vScale(Xn, 0.2))),
    [Xh, Yh, Zh] = base(
      p.hr + a2 * 0.3,
      p.look + (e.show ? 0.3 : -0.05) + Math.sin(game.time * 0.5 + (e.x0 || 0)) * 0.06,
    );
  const F = [
      basis(hip, X0, Y0, Z0),
      basis(hip, X1, Y1, Z1),
      basis(m, X2, Y2, Z2),
      basis(nk, Xn, Yn, Zn),
      basis(hd, Xh, Yh, Zh),
    ],
    sb = vAdd(m, vScale(Y2, 5.1)),
    sw = M ? 3.9 : 4.45,
    S1 = vAdd(sb, vScale(Z2, sw)),
    S2 = vAdd(sb, vScale(Z2, -sw));
  const gy = k === 'H' ? -4.2 : k === 'O' ? -1.6 : 0,
    G = [
      ch[0] + p.gx,
      ch[1] + p.gh + gy * (Math.abs(p.ga) < 0.5 && p.gh > -6 ? 1 : 0.35),
      big ? 3.4 : p.gz + 1.5 * p.cv,
    ],
    gd = [Math.cos(p.ga), Math.sin(p.ga), 0],
    bk = p.ga > 2.9 ? -1 : 1,
    gu = [-Math.sin(p.ga) * bk, Math.cos(p.ga) * bk, 0],
    gz = vCross(gd, gu);
  // A két karcsont, az ököl és a markolat távolsága a válltól.
  if (p.rear) {
    const grip = vAdd(S1, [-(7 + 6.8 + 0.62 + 1), 0.7, 0]);
    for (let i = 0; i < 3; i++) G[i] = lerp(G[i], grip[i], p.rear);
  }
  const fz = (x) => (x > 4 ? 2.4 : k === 'hero' && e.an === 'idle' ? 5.55 : 4.4);
  let h1 = lerp3([ch[0] + p.nx, ch[1] + p.nh, fz(p.nx)], vAdd(G, vAdd(vScale(gd, -1), vScale(gu, -0.7))), p.nw),
    h2 = lerp3(
      [ch[0] + p.ox, ch[1] + p.oh, -fz(p.ox)],
      vAdd(
        G,
        vAdd(vScale(gd, (k === 'H' ? 6 : 6.7) + p.pu), vScale(gu, k === 'H' ? -1.6 : k === 'hero' ? -0.05 : -0.75)),
      ),
      p.ow,
    );
  if (k === 'O') {
    const q = e.shw ?? 1;
    if (!(p.ow < 0.5 && q < 0.3)) h2 = lerp3([ch[0] - 4.5, ch[1] - 10.5, -7], [ch[0] + 7.6, ch[1] - 6.5, -0.5], q);
  }
  if ((o.grab = e.grab)) {
    h1 = [e.grab[0] - 0.4, e.grab[1], 5.4];
    h2 = [e.grab[0] + 0.4, e.grab[1] + 0.5, -5.4];
  }
  // markoláskor az ujjak hajlata kerül a fegyverre, nem a csukló
  const rch = (S, h, pl, gr) => {
      let r = solveIk(S, h, 7, 6.8, pl);
      if (gr > 0.05) r = solveIk(S, vSub(h, vScale(vNorm(vSub(r[1], r[0])), 0.62 * gr)), 7, 6.8, pl);
      return r;
    },
    gH = k === 'hero' ? 1 : 0;
  // Fedezékben az egyik könyök lent marad, a másik alkar keresztezi a mellkast.
  const [E1, W1, x1] = rch(S1, h1, [-0.35, -1, 0.62], p.nw * gH),
    [E2, W2, x2] = rch(S2, h2, lerp3([-0.35, -1, -0.62], [1, -0.1, -0.45], p.cv), p.ow * gH);
  F.push(
    basisAlongY(S1, vSub(E1, S1), vScale(x1, -1)),
    basisAlongY(E1, vSub(W1, E1), vScale(x1, -1)),
    basisAlongY(S2, vSub(E2, S2), vScale(x2, -1)),
    basisAlongY(E2, vSub(W2, E2), vScale(x2, -1)),
  );
  for (const [z, fx, fh, fq] of [
    [1, p.fx, p.fh, p.fr],
    [-1, p.bx, p.bh, p.br],
  ]) {
    const H = vAdd(hip, vScale(Z0, 1.95 * z)),
      A = [fx, fh + 1.9, (2.3 + 4.6 * p.cv) * z],
      [Kn, Ft, x] = solveIk(H, A, 9.5, 9.3, [1, 0.05, (0.16 + 0.35 * p.cv) * z]);
    const sp2 = fh < 0.5 && Math.abs(fq) < 0.3 ? (0.16 + 0.65 * p.cv) * z : 0.05 * z;
    const fX = rotateZ([Math.cos(sp2), 0, Math.sin(sp2)], -fq),
      fYy = rotateZ([0, 1, 0], -fq);
    F.push(basisAlongY(H, vSub(Kn, H), x), basisAlongY(Kn, vSub(Ft, Kn), x), basis(Ft, fX, fYy, vCross(fX, fYy)));
  }
  const B = new Float32Array(16 * 16);
  F.forEach((f, i) => B.set(mulMat(f, REST_INVERSE[i]), i * 16));
  B.set(IDENTITY, 240);
  if (k === 'hero') {
    const speed = e.hairSpeed || 0,
      swing = -0.12 - speed * 0.86 + 0.09 * Math.sin(game.time * 2.6) + speed * 0.13 * Math.sin(e.ph * TAU * 2);
    const pivot = [-1.9, 1.5, 0],
      c = Math.cos(swing),
      s = Math.sin(swing),
      lag = 1.6 * ((e.hairLook ?? p.look) - p.look) - 0.28 * Math.sin(game.time * 1.65);
    const rot = basis(pivot, [c, s, 0], [-s, c, 0], [0, 0, 1]);
    B.set(
      mulMat(mulMat(mulMat(F[4], rot), basis([1.9, -1.5, lag], [1, 0, 0], [0, 1, 0], [0, 0, 1])), REST_INVERSE[4]),
      240,
    );
  }
  const tiltGun = p.cv * 1.35,
    gunUp = vAdd(vScale(gu, Math.cos(tiltGun)), vScale(gz, Math.sin(tiltGun)));
  const gun = k !== 'hero' || p.nw > 0.5 ? basis(G, gd, gunUp, vCross(gd, gunUp)) : null;
  const sling =
    k === 'hero' && !gun && (e.an === 'climb' || e.an === 'act')
      ? mulMat(F[2], basis([-4.0, -1.5, 1.2], vNorm([-0.05, 0.86, -0.5]), vNorm([-1, -0.05, 0]), vNorm([0, 0.5, 0.86])))
      : null;
  return {
    B,
    F,
    gun,
    sling,
    neck: vAdd(nk, vAdd(vScale(X2, -1.8), [0, 0.6, 0])),
    back: vAdd(m, vAdd(vScale(X2, -3.2), vScale(Y2, 6))),
    hipb: vAdd(hip, vScale(X0, -2.6)),
    hand: W1,
    hand2: W2,
    sh: basis(
      vAdd(W2, [1.6, 0, 0]),
      vNorm([Math.cos(0.15), 0, Math.sin(0.15)]),
      [0, 1, 0],
      vNorm([-Math.sin(0.15), 0, Math.cos(0.15)]),
    ),
    hd,
    ch,
  };
}

// ferde testhelyzet guruláskor: előbb a váll ér földet
export const bodyTilt = (p) => {
  if (!p.yw && !p.sd) return IDENTITY;
  const c = Math.cos(p.yw),
    n = Math.sin(p.yw),
    a = Math.cos(p.sd),
    b = Math.sin(p.sd);
  return mulMat(
    basis([0, p.pv, 0], [1, 0, 0], [0, a, b], [0, -b, a]),
    basis([0, -p.pv, 0], [c, 0, n], [0, 1, 0], [-n, 0, c]),
  );
};

// a figura világmátrixa: valódi elfordulás a néző felé, amikor megfordul
export function figureMatrix(e, x, y, s, k, yawX) {
  const p = e.out || BASE_POSE,
    fs = e.fs ?? e.dir ?? 1,
    d = yawX ?? FIGURE_YAW[k],
    th = d + ((1 - fs) / 2) * (Math.PI - 2 * d);
  let m = basis(
    [0, p.ly + p.pv, 0],
    [Math.cos(p.rt), -Math.sin(p.rt), 0],
    [Math.sin(p.rt), Math.cos(p.rt), 0],
    [0, 0, 1],
  );
  m = mulMat(mulMat(m, basis([0, -p.pv, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1])), bodyTilt(p));
  const c = Math.cos(th),
    n = Math.sin(th);
  const W = mulMat(basis([0, 0, 0], [c, 0, n], [0, 1, 0], [-n, 0, c]), m);
  for (let i = 0; i < 12; i++) W[i] *= s;
  for (let i = 12; i < 15; i++) W[i] *= s;
  for (const i of [1, 5, 9, 13]) W[i] = -W[i];
  W[12] += x;
  W[13] += y;
  return W;
}
