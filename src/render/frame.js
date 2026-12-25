// Egy képkocka kirajzolása: összegyűjtjük, mi látszik, aztán lefuttatjuk a meneteket.
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { drawOverlay } from './overlay.js';
import { renderPasses } from './passes.js';
import { fitCanvas } from './quality.js';
import { getRoom } from './room/index.js';
import { addCharacters } from './scene/characters.js';
import { resetScene } from './scene/collector.js';
import { addEffects } from './scene/effects.js';
import { addEnvironment } from './scene/environment.js';
import { addObjects } from './scene/objects.js';
import { view } from './view.js';

export function draw() {
  if (!view.ready) return;
  fitCanvas();
  const room = getRoom(game.cam.rx, game.cam.ry);
  shakeCamera();

  view.spriteCount = 0;
  view.dynamicBatch.reset();
  resetScene();
  addEnvironment(room);
  addObjects();
  addCharacters();
  addEffects();
  view.dynamicBatch.up();

  renderPasses(room);
  drawOverlay();
}

function shakeCamera() {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  view.shakeX = game.shake > 0 && !calm ? rnd(-1, 1) * game.shake * 7 : 0;
  view.shakeY = game.shake > 0 && !calm ? rnd(-1, 1) * game.shake * 5 : 0;
}
