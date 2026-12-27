// A 2D pózból 3D csontváz: karok és lábak inverz kinematikával.
import { BASE_POSE } from '../../content/animations/base-pose.js';
import { holdOf } from '../../content/models/weapons/holds.js';
import { REST_INVERSE } from './skeleton.js';
import { cheat } from '../core/cheats.js';
import { CHARACTERS, isHuge } from '../core/characters.js';
import { TAU, clamp, lerp, lerp3 } from '../core/math.js';
import {
  IDENTITY,
  basis,
  basisAlongY,
  mulMat,
  transform,
  vAdd,
  vCross,
  vDot,
  vNorm,
  vScale,
  vSub,
} from '../core/matrix.js';
import { game } from '../core/state.js';

const BIG_HEAD = basis([0, 0, 0], [2.3, 0, 0], [0, 2.3, 0], [0, 0, 2.3]); // a „nagyfej” kód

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

// Korom keze külön modell. A kéz terében x a hüvelykujj, y az ujjak, z a kézhát felé néz; a marok közepe itt van:
const PALM = [0, 1.5, -1.06];

const handBasis = (o, x, y, back) => {
  y = vNorm(y);
  x = vNorm(vSub(x, vScale(y, vDot(x, y))));
  return basis(o, x, y, vScale(vCross(x, y), back));
};
// hova kerüljön a csukló, hogy a marok a megadott pontra essen
const wristFor = (grip, x, y, back) => {
  const m = handBasis([0, 0, 0], x, y, back);
  return vSub(grip, transform(m, PALM));
};

// A csukló legfeljebb ennyire hajolhat el az alkar vonalától; a fegyver ennél nagyobb elfordulását a kéz nem követi.
const WRIST_LIMIT = 0.85;

// A fegyvert fogó kéz állása: a marok a megadott ponton marad, a csukló nem csavarodik ki.
function holdWith(grip, [x, y], back, shoulder, pole) {
  y = vNorm(y);
  for (let i = 0; i < 3; i++) {
    const [elbow, wrist] = solveIk(shoulder, wristFor(grip, x, y, back), 7, 6.8, pole);
    const forearm = vNorm(vSub(wrist, elbow)),
      bend = Math.acos(clamp(vDot(forearm, y), -1, 1));
    if (bend <= WRIST_LIMIT) break;
    const across = vNorm(vSub(y, vScale(forearm, vDot(forearm, y))));
    y = vAdd(vScale(forearm, Math.cos(WRIST_LIMIT)), vScale(across, Math.sin(WRIST_LIMIT)));
  }
  return { axes: [x, y], wrist: wristFor(grip, x, y, back) };
}

export function pose3d(e, k) {
  const p = e.out || BASE_POSE,
    o = {},
    a1 = p.tl,
    a2 = p.tl + p.tb,
    big = isHuge(k),
    slim = k === 'M' || k === 'N';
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
    sw = slim ? 3.9 : 4.45,
    S1 = vAdd(sb, vScale(Z2, sw)),
    S2 = vAdd(sb, vScale(Z2, -sw));
  const gy = k === 'H' ? -4.2 : k === 'O' ? -1.6 : 0,
    G = [
      ch[0] + p.gx,
      ch[1] + p.gh + gy * (Math.abs(p.ga) < 0.5 && p.gh > -6 ? 1 : 0.35),
      big ? 3.4 : p.gz + 1.5 * p.cv,
    ],
    gd = [Math.cos(p.ga) * Math.cos(p.gy), Math.sin(p.ga) * Math.cos(p.gy), Math.sin(p.gy)],
    bk = p.ga > 2.9 ? -1 : 1,
    gu = [-Math.sin(p.ga) * bk, Math.cos(p.ga) * bk, 0],
    gz = vCross(gd, gu);
  if (k === 'hero') {
    const [forward, up] = holdOf(e).reach,
      level = clamp(1 - Math.abs(p.ga) / 0.4, 0, 1) * (1 - p.cv) * (p.gh > -6 ? 1 : 0);
    G[0] += forward * level;
    G[1] += up * level;
  }
  // A két karcsont, az ököl és a markolat távolsága a válltól.
  if (p.rear) {
    const grip = vAdd(S1, [-(7 + 6.8 + 1.3 + 1), 0.7, 0]);
    for (let i = 0; i < 3; i++) G[i] = lerp(G[i], grip[i], p.rear);
  }
  const fz = (x) => (x > 4 ? 2.4 : k === 'hero' && e.an === 'idle' ? 5.55 : 4.4) + p.wide;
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
  // Fedezékben az egyik könyök lent marad, a másik alkar keresztezi a mellkast.
  const pole1 = [-0.35, -1, 0.62],
    pole2 = lerp3([-0.35, -1, -0.62], [1, -0.1, -0.45], p.cv);
  // Korom keze a fegyverhez igazodik: a jobb a markolatot fogja, a bal alulról tartja, vagy a jobbra kulcsolódik
  const hands = k === 'hero' && heroHands(e, p, { G, gd, gu, gz, ch, fz, S1, S2, pole1, pole2 });
  if (hands) [h1, h2] = [hands.near.wrist, hands.far.wrist];
  const [E1, W1, x1] = solveIk(S1, h1, 7, 6.8, pole1),
    [E2, W2, x2] = solveIk(S2, h2, 7, 6.8, pole2);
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
  if (cheat.heads) F[4] = mulMat(F[4], BIG_HEAD);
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
    k === 'hero' && !gun && ['climb', 'act', 'pilot'].includes(e.an)
      ? holdOf(e).holster
        ? mulMat(F[9], basis([0.3, 1.6, -2.6], vNorm([-0.12, 1, 0]), [1, 0.12, 0], [0, 0, -1]))
        : mulMat(
            F[2],
            basis([-4.0, -1.5, 1.2], vNorm([-0.05, 0.86, -0.5]), vNorm([-1, -0.05, 0]), vNorm([0, 0.5, 0.86])),
          )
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
    hands: hands && [
      { ...hands.near, frame: placeHand(hands.near, F[6], W1, -1) },
      { ...hands.far, frame: placeHand(hands.far, F[8], W2, 1) },
    ],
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

const FREE_GRIP = { climb: 'grip', drink: 'grip', pilot: 'grip', act: 'grip' };

function heroHands(e, p, { G, gd, gu, gz, ch, fz, S1, S2, pole1, pole2 }) {
  const hold = holdOf(e),
    onGun = ([x, y]) => vAdd(G, vAdd(vScale(gd, x), vScale(gu, y)));
  // Tusütésnél a cső oldalra fordul (gy): ilyenkor ököllel fogja a tus nyakát, a hüvelykujja a cső felé áll.
  const fist = clamp(-p.gy / 0.4, 0, 1);
  const nearAxes = [
      lerp3(vAdd(gu, vScale(gd, -0.25)), gd, fist),
      lerp3(vAdd(gd, vScale(gu, -0.12)), [1, 0.1, 0.15], fist),
    ],
    farAxes = hold.cup
      ? [vAdd(gu, vScale(gd, 0.35)), vAdd(gd, vAdd(vScale(gz, 0.35), vScale(gu, -0.2)))]
      : [gd, vAdd(vScale(gu, 0.5), vAdd(vScale(gz, 0.8), vScale(gd, 0.12)))];
  const pump = hold.cup ? 0 : p.pu;
  const free = FREE_GRIP[e.an] || 'relaxed';
  const near = holdWith(onGun(hold.near), nearAxes, -1, S1, pole1),
    far = holdWith(onGun([hold.far[0] + pump, hold.far[1]]), farAxes, 1, S2, pole2);
  return {
    near: {
      model: p.nw <= 0.5 ? free : fist > 0.4 ? 'grip' : 'trigger',
      axes: near.axes,
      held: p.nw,
      wrist: lerp3([ch[0] + p.nx, ch[1] + p.nh, fz(p.nx)], near.wrist, p.nw),
    },
    far: {
      model: p.ow > 0.5 ? 'grip' : free,
      axes: far.axes,
      held: p.ow,
      wrist: lerp3([ch[0] + p.ox, ch[1] + p.oh, -fz(p.ox)], far.wrist, p.ow),
    },
  };
}

// A szabad kéz az alkar folytatása, a fegyvert fogó kéz a fegyverhez áll; a kettő között átfordul.
function placeHand({ axes: [x, y], held }, forearm, wrist, back) {
  const X = [forearm[0], forearm[1], forearm[2]],
    Y = [forearm[4], forearm[5], forearm[6]];
  return handBasis(wrist, lerp3(X, vNorm(x), held), lerp3(Y, vNorm(y), held), back);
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
    d = yawX ?? CHARACTERS[k].model.yaw,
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
