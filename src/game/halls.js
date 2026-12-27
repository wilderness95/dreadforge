// A nagy termek: helyszínenként egy, amelyet nem lehet elfelejteni. Mi áll bennük: content/levels/props.js (hall), a
// rajzuk: render/scene/halls.js. Itt az első belépés pillanata van: a hátuk lassan kivilágosodik, és megjelenik a nevük.
import { PROPS } from '../../content/levels/props.js';
import { SFX } from '../../content/sounds/effects.js';
import { $ } from '../core/dom.js';
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { clamp, smooth } from '../core/math.js';
import { game } from '../core/state.js';

const RISE = 3.2; // ennyi idő alatt világosodik ki
const NAMED = 5; // ennyi ideig látszik a neve

let level = null, // amelyik pályán az alábbiak érvényesek
  here = '',
  found = new Set(),
  t = RISE;

const hallIn = ({ rx, ry }) =>
  game.level.props?.find(
    (p) => PROPS[p.prop]?.hall && Math.floor(p.x / ROOM_W) === rx && Math.floor(p.y / ROOM_H) === ry,
  );

export function tickHalls(dt) {
  const key = `${game.cam.rx},${game.cam.ry}`;
  if (level !== game.level) [level, found, here] = [game.level, new Set(), ''];
  t += dt;
  if (t > NAMED) $('place').classList.remove('show');
  if (key === here) return;
  here = key;
  $('place').classList.remove('show');
  const hall = hallIn(game.cam);
  if (!hall || found.has(key)) return;
  found.add(key);
  t = 0;
  $('place').textContent = PROPS[hall.prop].hall;
  $('place').classList.add('show');
  SFX.hall();
}

// 0–1: mennyire világosodott ki a terem hátulja
export const hallRise = () => smooth(clamp(t / RISE, 0, 1));
