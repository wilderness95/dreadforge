// Pálya betöltése a sorszáma szerint.
import { game } from '../core/state.js';
import { hud } from '../ui/hud.js';
import { buildWorld } from './build.js';
import { setCam } from './camera.js';
import { LEVELS } from './levels.js';

export function loadLevel(i) {
  game.levelIndex = i;
  game.endless = null;
  buildWorld(LEVELS[i]);
  game.cam = { rx: -1, ry: -1 };
  game.fade = 1;
  setCam();
  hud();
}
