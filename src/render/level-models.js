// Melyik modell kell az éppen betöltött pályához. Csak ezek töltődnek le előre, a többi pálya a sajátjait kéri majd.
import { PROPS } from '../../content/levels/props.js';
import { MODEL_FILES } from '../../content/models/index.js';
import { game } from '../core/state.js';
import { MODELS } from './mesh.js';
import { loadModels } from './model-loader.js';
import { planRoom } from './room/index.js';
import { setScale } from './targets.js';
import { view } from './view.js';

const CAVE = ['rock0', 'rock1', 'rock2', 'crystal']; // a titkos kamrák szája és kristályai

export function missingModels() {
  const optional = new Set(Object.values(PROPS).map((prop) => prop.model)),
    used = new Set(CAVE);
  for (let ry = 0; ry < game.rows / 9; ry++)
    for (let rx = 0; rx < game.cols / 16; rx++)
      for (const { prop } of planRoom(rx, ry).props) used.add(PROPS[prop]?.model);
  const isNeeded = (name) => {
    const folder = MODEL_FILES[name].split('/')[0];
    if (folder === 'props' || folder === 'scenery') return used.has(name) || !optional.has(name);
    // az O jelű szereplő modellje is O: ha nincs a pályán, nem kell
    if (name === 'O') return game.entities.some((e) => e.k === name);
    return true;
  };
  return Object.keys(MODEL_FILES).filter((name) => !MODELS[name] && isNeeded(name));
}

// Biztosíték: ha rajzolás közben derül ki, hogy valami mégis hiányzik, utólag betölti, és újraszámolja a termeket.
export function loadWanted() {
  const names = [...view.wanted];
  view.wanted.clear();
  loadModels(names).then(() => setScale(view.scale), console.error);
}
