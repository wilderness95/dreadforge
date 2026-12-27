// Közelítés a filmszerű pillanatokban (game/film.js): a kész képet nagyítja, a kivágat a termen belül marad.
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { focusNow } from '../core/focus.js';
import { filmNow } from '../game/film.js';
import { isCalm, slideNow } from './slide.js';

const STILL = { x: 0.5, y: 0.5, zoom: 1, k: 0 };

// kitérés után egy kicsit közelebb hajol Koromhoz (game/dodge.js)
function leanIn() {
  const k = game.mode === 'play' ? focusNow() : 0,
    p = game.player;
  return k ? { k: k * 0.5, zoom: 1 + 0.07 * k, x: p.x - game.cam.x, y: p.y - 20 - game.cam.top } : null;
}

// x, y: a kivágat közepe a képernyőhöz mérve (0–1, felülről lefelé); k: mennyire tart benne (0–1)
export function zoomNow() {
  const shot = filmNow() ?? leanIn();
  if (!shot || isCalm() || slideNow()) return STILL;
  const { zoom, k } = shot,
    edge = 0.5 / zoom;
  return { zoom, k, x: clamp(shot.x / ROOM_W, edge, 1 - edge), y: clamp(shot.y / ROOM_H, edge, 1 - edge) };
}
