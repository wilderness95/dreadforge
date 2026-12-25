// Sugárhidak, sugárkapuk és a kapcsolóik. Színenként egy állás van (game.beams), abból következik, melyik sugár ég.
import { BEAMS } from '../../content/levels/beams.js';
import { SFX } from '../../content/sounds/effects.js';
import { TILE } from '../core/constants.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { hitEnemy } from './combat.js';
import { light, spark } from './particles.js';
import { say } from '../ui/hud.js';
import { inRoom } from '../world/grid.js';

const hexOf = ([r, g, b]) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

export const COLORS = Object.fromEntries(Object.entries(BEAMS).map(([color, { light }]) => [color, hexOf(light)]));

const isBeam = (e) => e.k === 'bridge' || e.k === 'barrier';

// closed: a sugár ég, tehát szilárd (world/grid.js)
function applyBeams() {
  for (const e of game.entities) if (isBeam(e)) e.closed = (e.k === 'barrier') !== game.beams[e.color];
}

export function resetBeams() {
  game.beams = Object.fromEntries(Object.keys(BEAMS).map((color) => [color, false]));
  applyBeams();
  for (const e of game.entities) if (isBeam(e)) e.v = e.closed ? 1 : 0;
}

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

// Aki épp ott áll, ahol a kapu kigyullad, azt elégeti. Korom ilyenkor a kapcsolónál van.
function burn(gate) {
  for (const e of game.entities)
    if ('GHOC'.includes(e.k) && e.st !== 'dead' && Math.abs(e.x - gate.x) < TILE * 0.7 && Math.abs(e.y - gate.y) < 20)
      hitEnemy(e, Infinity, Math.sign(e.x - gate.x) || 1, 'bomb');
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

/* ---------- mentés a lámpásnál ---------- */

// Az újraéledő Korom ugyanazt a kapcsolóállást kapja vissza, amellyel a lámpáshoz ért: így nem rekedhet egy kapu mögé.
export const saveBeams = () => ({ ...game.beams });

export function restoreBeams(saved) {
  game.beams = { ...saved };
  applyBeams();
}
