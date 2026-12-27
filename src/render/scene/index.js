// Egy terem teljes képe: összegyűjti, mi látszik, és lefuttatja a meneteket. A játék és az editor is ezt hívja.
import { renderPasses } from '../passes.js';
import { view } from '../view.js';
import { addAtmosphere } from './atmosphere.js';
import { addCharacters } from './characters.js';
import { resetScene } from './collector.js';
import { addEffects } from './effects.js';
import { addEnvironment } from './environment.js';
import { addForeground } from './foreground.js';
import { addObjects } from './objects.js';

export function renderScene(room, options) {
  collectScene(room, options);
  renderPasses(room);
}

export function collectScene(room, { effects = true } = {}) {
  view.spriteCount = 0;
  view.dynamicBatch.reset();
  resetScene();
  addEnvironment(room);
  addObjects();
  addCharacters();
  if (effects) {
    addEffects();
    addAtmosphere(room);
    addForeground(room);
  }
  view.dynamicBatch.up();
}
