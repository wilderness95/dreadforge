// A rajzoló elindítása, és a pályák modelljeinek betöltése. Közben a betöltőcsík látszik.
import { MODEL_FILES } from '../../content/models/index.js';
import { $ } from '../core/dom.js';
import { game } from '../core/state.js';
import { failLoading, hideLoading, setLoading, showLoading } from '../ui/loading.js';
import { canvas, gl } from './gl.js';
import { missingModels } from './level-models.js';
import { loadModels } from './model-loader.js';
import { measureQuality } from './quality.js';
import { nextPaint, setupRenderer } from './setup.js';
import { view } from './view.js';

const SETUP = 0.85; // a csík ekkora része a letöltésé, a többi az első képé

const FAILED = 'Nem sikerült betölteni a játékot. Frissítsd az oldalt!';

export async function boot() {
  if (!gl)
    return failLoading('Ehhez a játékhoz WebGL2-t támogató böngésző kell (friss Chrome, Edge, Firefox vagy Safari).');
  await whileLoading(async () => {
    await setupRenderer({
      models: window.__test ? Object.keys(MODEL_FILES) : missingModels(),
      theme: game.level.theme,
      onProgress: (share) => setLoading(share * SETUP),
    });
    await measureQuality((share) => {
      setLoading(SETUP + share * (1 - SETUP));
      return nextPaint();
    });
  });
}

// Pályaváltás után: ami az új pályához még hiányzik.
export async function prepareLevel() {
  const names = missingModels();
  if (!names.length) return;
  await whileLoading(() => loadModels(names, { onProgress: setLoading }));
  $('go').focus();
}

async function whileLoading(work) {
  showLoading();
  view.loading = true;
  try {
    await work();
    view.loading = false;
    hideLoading();
  } catch (error) {
    console.error(error);
    failLoading(FAILED);
  }
}

canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  view.ready = false;
});
canvas.addEventListener('webglcontextrestored', () => location.reload());
