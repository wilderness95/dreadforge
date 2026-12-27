// Egy szereplő előkészítése és kirajzolása: test, fegyver, szövet.
import { figureMatrix, pose3d } from '../animation/pose3d.js';
import { meshOf } from '../../content/characters/survivors.js';
import { CHARACTERS } from '../core/characters.js';
import { hex, lerp } from '../core/math.js';
import { IDENTITY, basis, mulMat, transform } from '../core/matrix.js';
import { game } from '../core/state.js';
import { rope } from './cloth-physics.js';
import { NO_BONES, drawModel } from './mesh.js';
import { cloth } from './soft-geometry.js';
import { view } from './view.js';
import { addWhip } from './whip.js';

const HANDS = { grip: 'handGrip', trigger: 'handTrigger', relaxed: 'handRelaxed' };

/* mátrixok és szövet; a tényleges rajzolás az árnyék- és a színmenetben is ugyanez */
export function prepareFigure(k, e, x, y, o = {}) {
  const { model } = CHARACTERS[k];
  const s = (o.s || 1) * model.scale,
    P3 = pose3d(e, k),
    W0 = figureMatrix(e, x, y, s, k, o.yaw ?? lerp(model.yaw, Math.PI / 2, e.out?.cv || 0)),
    dir = (e.fs ?? e.dir) < 0 ? -1 : 1,
    wp = (q) => transform(W0, q),
    l = [{ m: k === 'N' ? meshOf(e) : k, W: W0, b: P3.B }];
  W0[14] += o.z || 0;
  if (e.show) W0[14] += 24; // A nagyított figura hátsó karja is a díszlet elé kerüljön.
  const G = P3.gun && mulMat(W0, P3.gun);
  if (k === 'hero' && (G || P3.sling)) {
    const b = new Float32Array(NO_BONES);
    const q = new Float32Array(IDENTITY);
    q[12] = e.out?.pu || 0;
    b.set(q, 16);
    l.push({ m: e.mesh ?? e.weapon ?? 'shotgun', W: G || mulMat(W0, P3.sling), b, held: true });
  }
  if (P3.hands) {
    for (const { model, frame } of P3.hands) l.push({ m: HANDS[model], W: mulMat(W0, frame) });
  } else if (k === 'G') l.push({ m: 'rifle', W: G });
  else if (k === 'H') {
    const b = new Float32Array(NO_BONES),
      r = game.time * (e.st === 'fire' || e.rc > 0 ? 46 : 2),
      q = basis([0, 0.6, 0], [1, 0, 0], [0, Math.cos(r), Math.sin(r)], [0, -Math.sin(r), Math.cos(r)]);
    b.set(mulMat(q, basis([0, -0.6, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1])), 16);
    l.push({ m: 'cannon', W: G, b });
  } else if (k === 'O') {
    l.push({ m: 'magnum', W: G });
    if (!e.bare) l.push({ m: 'shield', W: mulMat(W0, P3.sh) });
  } else if (k === '5') l.push({ m: 'shotgun', W: G });
  else if (k === 'M' && o.tool) l.push({ m: o.tool, W: G });
  else if (k === 'J') {
    l.push({ m: 'whip', W: G });
    addWhip(e, transform(G, [4.4, -0.8, 0]), dir, y - 0.6, e.an === 'lash' ? e.at : null);
  }
  const { points, segment, color } = model.cloth[0] ?? {};
  if (k === 'O' && points) {
    const q = wp(P3.back);
    cloth(
      view.dynamicBatch,
      rope(e, 'c', q[0], q[1], points, segment * s, dir, { wind: 120, g: 330, off: 1, floor: y - 1 }),
      -3.5,
      3.6 * s,
      8 * s,
      hex(color),
      { sd: 5, fold: 11, amp: 1.25, tear: 4.2, floor: y },
    );
  }
  if (k === 'G' && points) {
    const q = wp(P3.hipb);
    cloth(
      view.dynamicBatch,
      rope(e, 'c', q[0], q[1], points, segment * s, dir, { wind: 80, g: 330, off: 0.4, floor: y - 1 }),
      -2.5,
      2.2 * s,
      3.4 * s,
      hex(color),
      { sd: 4, fold: 6, floor: y },
    );
  }
  return { l, o, W: W0, wp, P3, s };
}

export function drawFigure(f) {
  for (const q of f.l)
    drawModel(q.m, q.W, {
      b: q.b || NO_BONES,
      t: q.held ? null : f.o.tint,
      e: q.held && f.o.cover ? [0.035, 0.042, 0.065] : f.o.glow,
      f: f.o.rim ?? 1,
      fade: f.o.alpha ?? 1,
      sd: f.o.sd || 0,
    });
}
