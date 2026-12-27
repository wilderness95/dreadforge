// Egy képkocka kirajzolása.
import { rnd } from '../core/math.js';
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { drawOverlay } from './overlay.js';
import { loadWanted } from './level-models.js';
import { fitCanvas } from './quality.js';
import { getRoom, prepareAhead } from './room/index.js';
import { renderScene } from './scene/index.js';
import { isCalm } from './slide.js';
import { view } from './view.js';

export function draw() {
  if (!view.ready) return;
  fitCanvas();
  const room = getRoom(game.cam.rx, game.cam.ry);
  view.retro = settings.retro; // a pályaszerkesztő képeire nem vonatkozik
  shakeCamera();
  renderScene(room);
  drawOverlay();
  if (view.wanted.size) loadWanted();
  else if (game.mode === 'play' && !game.slide) prepareAhead();
}

function shakeCamera() {
  const calm = isCalm();
  view.shakeX = game.shake > 0 && !calm ? rnd(-1, 1) * game.shake * 7 : 0;
  view.shakeY = game.shake > 0 && !calm ? rnd(-1, 1) * game.shake * 5 : 0;
}
