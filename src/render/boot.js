// A rajzoló elindítása, és a pályák modelljeinek betöltése. Közben a betöltőcsík látszik.
import { MODEL_FILES } from '../../content/models/index.js';
import { game } from '../core/state.js';
import { failLoading, hideLoading, setLoading, showLoading } from '../ui/loading.js';
import { canvas, gl, isReady } from './gl.js';
import { missingModels } from './level-models.js';
import { firstImage, firstRoom } from './quality.js';
import { rockOf } from './room/bake.js';
import { compileRest, loadAll, setupRenderer } from './setup.js';
import { view } from './view.js';

// a csík ekkora része a letöltésé, a többi a videokártya munkája: az első kép, illetve az új pálya első terme
const BOOT = 0.45,
  LEVEL = 0.8;

const FAILED = 'Nem sikerült betölteni a játékot. Frissítsd az oldalt!';

export async function boot() {
  if (!gl)
    return failLoading('Ehhez a játékhoz WebGL2-t támogató böngésző kell (friss Chrome, Edge, Firefox vagy Safari).');
  await whileLoading(async () => {
    await setupRenderer({
      models: window.__test ? Object.keys(MODEL_FILES) : missingModels(),
      theme: game.level.theme,
      onProgress: (share) => setLoading(share * BOOT),
    });
    await firstImage((share) => setLoading(BOOT + share * (1 - BOOT)));
  });
  if (!window.__test) compileRest();
}

// Pályaváltás után: ami az új pályához még hiányzik.
export async function prepareLevel() {
  const names = missingModels(),
    rock = rockOf(game.level.theme);
  if (!names.length && isReady(rock)) return;
  await whileLoading(async () => {
    await loadAll(names, [rock], { onProgress: (share) => setLoading(share * LEVEL) });
    await firstRoom((share) => setLoading(LEVEL + share * (1 - LEVEL)));
  });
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
