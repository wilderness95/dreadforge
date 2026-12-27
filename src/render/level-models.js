// Melyik modell kell az éppen betöltött pályához. Csak ezek töltődnek le előre, a többi pálya a sajátjait kéri majd.
import { meshOf } from '../../content/characters/survivors.js';
import { BOX, DRUM, LOAD } from '../../content/levels/breakables.js';
import { PROPS } from '../../content/levels/props.js';
import { THEMES } from '../../content/themes/index.js';
import { MODEL_FILES } from '../../content/models/index.js';
import { CHARACTERS, codeOf } from '../core/characters.js';
import { game } from '../core/state.js';
import { MODELS } from './mesh.js';
import { loadModels } from './model-loader.js';
import { planRoom } from './room/index.js';
import { setScale } from './targets.js';
import { view } from './view.js';

const CAVE = ['rock0', 'rock1', 'rock2', 'crystal', 'link']; // a titkos kamrák szája és kristályai, és a kampó lánca

// modell -> melyik jelű szereplőé vagy tárgyé
const OWNERS = {
  O: 'O',
  5: '5',
  magnum: 'O',
  shield: 'O',
  J: 'J',
  whip: 'J',
  N: 'N',
  N2: 'N',
  hound: 'Y',
  lurker: 'b',
  lurkerMother: '7',
  scorpion: 'q',
  scorpionQueen: '8',
  h: 'h',
  9: '9',
  wraith: 'F',
  lair: 'F',
  drum: DRUM,
  scrap: DRUM,
  box: BOX,
  splinter: BOX,
  ration: BOX,
  load: LOAD,
  gong: 'Q',
  gongStand: 'Q',
};

// ő maga az, vagy a főnök, aki segítségül hívja
const bringsAlong = (e, owner) => {
  const { ai, boss } = CHARACTERS[e.k] ?? {},
    helpers = [ai?.enrage, ...(boss?.stages ?? [])].map((stage) => stage?.summon);
  return e.k === owner || helpers.some((helper) => helper && codeOf(helper) === owner);
};

const modelsOf = (prop) => prop?.models ?? [prop?.model];

export function missingModels() {
  const optional = new Set(Object.values(PROPS).flatMap(modelsOf)),
    used = new Set(CAVE);
  for (let ry = 0; ry < game.rows / 9; ry++)
    for (let rx = 0; rx < game.cols / 16; rx++)
      for (const { prop } of planRoom(rx, ry).props) modelsOf(PROPS[prop]).forEach((name) => used.add(name));
  const { front } = THEMES[game.level.theme]; // az előtér (scene/foreground.js)
  for (const { prop } of [...(front?.low ?? []), ...(front?.high ?? [])]) used.add(PROPS[prop].model);
  const isNeeded = (name) => {
    // egy szereplő vagy tárgy modelljei csak akkor kellenek, ha rajta van a pályán
    const owner = OWNERS[name];
    if (owner) return game.entities.some((e) => bringsAlong(e, owner) && (e.k !== 'N' || meshOf(e) === name));
    const folder = MODEL_FILES[name].split('/')[0];
    return !['props', 'scenery'].includes(folder) || used.has(name) || !optional.has(name);
  };
  return Object.keys(MODEL_FILES).filter((name) => !MODELS[name] && isNeeded(name));
}

// Biztosíték: ha rajzolás közben derül ki, hogy valami mégis hiányzik, utólag betölti, és újraszámolja a termeket.
export function loadWanted() {
  const names = [...view.wanted];
  view.wanted.clear();
  loadModels(names).then(() => setScale(view.scale), console.error);
}
