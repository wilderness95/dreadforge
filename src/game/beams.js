// Sugárhidak, sugárkapuk és a kapcsolóik. Hogy melyik sugár ég: src/world/beam-state.js
import { BEAMS, BEAM_TIME } from '../../content/levels/beams.js';
import { SFX } from '../../content/sounds/effects.js';
import { tone } from '../audio/synth.js';
import { isFoe } from '../core/characters.js';
import { TILE } from '../core/constants.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { hitEnemy } from './combat.js';
import { light, spark } from './particles.js';
import { say } from '../ui/hud.js';
import { applyBeams, isBeam } from '../world/beam-state.js';
import { inRoom } from '../world/grid.js';

const hexOf = ([r, g, b]) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

export const COLORS = Object.fromEntries(Object.entries(BEAMS).map(([color, { light }]) => [color, hexOf(light)]));

export function flipSwitch(e) {
  const { color } = e;
  game.beams[color] = !game.beams[color];
  applyBeams();
  const beams = game.entities.filter((q) => isBeam(q) && q.color === color);
  beams.some((q) => q.closed) ? SFX.beamOn() : SFX.beamOff();
  spark(e.x, e.y - 34, 9, COLORS[color], 60);
  light(e.x, e.y - 34, 40, 0.12);
  for (const q of beams) if (q.k === 'barrier' && q.closed) burn(q);
  if (!beams.some(inRoom)) say(`Valahol messze ${BEAMS[color].name} sugár zúg fel.`, 3);
}

/* ---------- időzár ---------- */

// Elindítja, vagy ha már jár, újra felhúzza.
export function startTimer(e) {
  const isRunning = e.left > 0;
  e.left = BEAM_TIME;
  if (isRunning) return SFX.clang();
  flipSwitch(e);
  say(`Jár az időzár: ${BEAM_TIME} másodperc.`, 2.5);
}

const isInGate = (color) =>
  game.entities.some(
    (q) =>
      q.k === 'barrier' &&
      q.color === color &&
      !q.closed &&
      Math.abs(q.x - game.player.x) < TILE / 2 + 7 &&
      Math.abs(q.y - game.player.y) < TILE * 2,
  );

export function updateTimer(e, dt) {
  const to = e.left > 0 ? 1 : 0;
  e.v += Math.max(-dt * 6, Math.min(dt * 6, to - e.v));
  if (!(e.left > 0)) return;
  const before = Math.ceil(e.left);
  e.left -= dt;
  // ketyeg, a végén magasabban
  if (Math.ceil(e.left) < before && e.left > 0) tone('square', before <= 4 ? 1500 : 900, 0, 0.05, 0.08);
  if (e.left > 0) return;
  // ami épp a kapuban áll, azt nem csukja rá: megvárja, amíg kilép
  if (isInGate(e.color)) e.left = 0.01;
  else {
    e.left = 0;
    flipSwitch(e);
  }
}

/* ---------- kapcsolókristály ---------- */

// Igaz, ha a golyó kristályt talált. from: ahonnan ebben a lépésben indult
export function shootEye(b, from = b.x) {
  const left = Math.min(from, b.x),
    right = Math.max(from, b.x),
    e = game.entities.find(
      (q) =>
        q.k === 'eye' &&
        inRoom(q) &&
        b.y > q.y - 38 &&
        b.y < q.y - 6 &&
        right >= q.x - 6 &&
        left <= q.x + 6 &&
        (q.x - from) * Math.sign(b.vx) >= 0,
    );
  if (!e) return false;
  e.hit = 1;
  // a sörét egyszerre több szemcséje se billentse vissza
  if (!(e.cd > 0)) {
    e.cd = 0.35;
    SFX.clang();
    flipSwitch(e);
  }
  return true;
}

export function updateEye(e, dt) {
  e.cd = Math.max(0, (e.cd || 0) - dt);
  e.hit = Math.max(0, (e.hit || 0) - dt * 4);
}

// Aki épp ott áll, ahol a kapu kigyullad, azt elégeti. Korom ilyenkor a kapcsolónál van.
function burn(gate) {
  for (const e of game.entities)
    if (isFoe(e.k) && e.st !== 'dead' && Math.abs(e.x - gate.x) < TILE * 0.7 && Math.abs(e.y - gate.y) < 20)
      hitEnemy(e, Infinity, Math.sign(e.x - gate.x) || 1, 'bomb', { feat: 'beam' });
}

// képkockánként: a sugár kigyullad vagy kialszik
export function updateBeam(e, dt) {
  e.v = e.closed ? Math.min(1, e.v + dt * 3) : Math.max(0, e.v - dt * 5);
  e.zap = Math.max(0, (e.zap || 0) - dt);
}

export function updateSwitch(e, dt) {
  const to = game.beams[e.color] ? 1 : 0;
  e.v += Math.max(-dt * 6, Math.min(dt * 6, to - e.v));
}

// Korom nekiment egy égő kapunak
export function touchBarrier(e) {
  const p = game.player;
  if (e.zap > 0) return;
  e.zap = 0.6;
  p.hurtT = 0.22;
  SFX.zap();
  for (let i = 0; i < 3; i++) spark((e.x + p.x) / 2, p.y - rnd(8, 40), 4, COLORS[e.color], 80);
  light(p.x, p.y - 24, 46, 0.1);
  if (!e.met) say(`Sugárkapu. A ${BEAMS[e.color].name} kapcsoló oltja ki.`, 3);
  e.met = 1;
}

// Az első találkozáskor elmondja, mire való a két fej a szakadék szélén.
export function noticeBridge(e) {
  const p = game.player;
  if (e.met || e.closed || p.y !== e.y) return;
  if (Math.abs(p.x - e.x) > (e.w * TILE) / 2 + 20) return;
  e.met = 1;
  say(`Kihunyt sugárhíd. A ${BEAMS[e.color].name} kapcsoló gyújtja meg.`, 3.5);
}

export const barrierAt = (x, y) =>
  game.entities.find((e) => e.k === 'barrier' && e.closed && Math.abs(x - e.x) < 12.1 && Math.abs(y - e.y) < 6);
