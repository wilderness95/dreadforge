// Hol tart a pályán belül. A lámpásnál lefényképezi, mi változott a pálya kezdete óta, és a Folytatás ebből építi újra.
import { LOAD } from '../../content/levels/breakables.js';
import { anim } from '../animation/animator.js';
import { isFoe } from '../core/characters.js';
import { TILE } from '../core/constants.js';
import { game } from '../core/state.js';
import { settleRevolts } from './revolt.js';
import { hangLoad } from '../world/loads.js';
import { mapSum } from '../world/map-sum.js';
import { newPlayer } from '../world/spawn.js';
import { applyBeams, isBeam, restoreBeams, saveBeams } from '../world/beam-state.js';

// Amit egy szereplőről, tárgyról meg kell jegyezni, ha már nem olyan, mint a pálya kezdetén.
const KEPT = ['done', 'free', 'dead', 'closed', 'met', 'gift', 'gave', 'greeted', 'found', 'hinted', 'seen', 'i', 'rung', 'cut', 'vigil'];
const LONG_AGO = 99; // másodperc: ami meghalt vagy elszaladt, az rég történt

// Ugyanaz a pálya-e még: ha a térképet közben átírták, a régi fénykép nem illik rá.
// A térkép ellenőrző összege, meg az, hány dolog áll rajta.
const signature = () => `${mapSum(game.level)}/${game.placed}`;

const keptOf = (e) => {
  const kept = Object.fromEntries(KEPT.filter((key) => e[key] !== undefined).map((key) => [key, e[key]]));
  if (isFoe(e.k) && e.st === 'dead') kept.fell = [Math.round(e.x), Math.round(e.y)];
  return kept;
};

export function takeProgress() {
  const { x, y } = game.checkpoint;
  return {
    sign: signature(),
    at: [x, y],
    beams: saveBeams(),
    keys: { ...game.keys },
    seen: [...game.seen],
    list: game.entities.slice(0, game.placed).map(keptOf),
    // amit egy főnök elejtett, vagy ládából került elő, de Korom még nem vette fel
    drops: game.entities
      .filter((e) => (e.dropped || e.loot) && !e.done)
      .map(({ k, x, y, loot }) => ({ k, x, y, loot })),
  };
}

// A frissen felépített pályára teszi vissza. Hamis, ha a fénykép nem ehhez a pályához való.
export function applyProgress(progress) {
  if (progress?.sign !== signature()) return false;
  progress.list.forEach(({ fell, ...kept }, n) => {
    const e = game.entities[n];
    Object.assign(e, kept);
    if (e.free || e.dead) e.t = LONG_AGO;
    if (e.k === 'E') e.y = e.stops[e.i] * TILE;
    if (e.closed === false && !isBeam(e)) e.open = 1;
    // aki régen esett el, azt a játék már nem rajzolja ki
    if (fell) Object.assign(e, { x: fell[0], y: fell[1], st: 'dead', hp: 0, t: LONG_AGO });
  });
  for (const { k, x, y, loot } of progress.drops)
    game.entities.push({ k, x, y, t: 0, ph: 0, x0: 0, ...(loot ? { loot } : { dropped: true }) });
  game.entities.filter((e) => e.k === LOAD).forEach(hangLoad); // ami leszakadt, az lent hever
  settleRevolts();
  Object.assign(game.keys, progress.keys);
  game.seen = new Set(progress.seen);
  restoreBeams(progress.beams);
  applyBeams();
  for (const e of game.entities) if (isBeam(e)) e.v = e.closed ? 1 : 0;
  const [x, y] = progress.at;
  game.player = newPlayer(x, y);
  anim(game.player, 'idle', 0);
  game.checkpoint = { x, y, beams: saveBeams() };
  return true;
}
