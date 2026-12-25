// Mit kezdenek az ellenfelek az olajoshordóval: nem lőnek abba, amelyik mellettük áll, és az égő elől elszaladnak.
import { BREAKABLES, DRUM } from '../../../content/levels/breakables.js';
import { CHARACTERS, isBoss } from '../../core/characters.js';
import { game } from '../../core/state.js';
import { speak } from '../speech.js';
import { inRoom } from '../../world/grid.js';
import { canGo } from './senses.js';

const SAFE = BREAKABLES[DRUM].attack.radius + 8,
  REACTION = 0.3, // ennyi idő, míg fölfogja, hogy ég
  PATIENCE = 2.6, // ennyi ideig keres jobb helyet; aztán lő, lesz, ami lesz
  HURRY = 2; // ennyiszer gyorsabban szalad, mint ahogy járőrözik

const drumsNear = (e) =>
  game.entities.filter(
    (q) => q.k === DRUM && !q.done && Math.abs(q.y - e.y) < 20 && Math.abs(q.x - e.x) < SAFE && inRoom(q),
  );

// Merre és milyen gyorsan szaladjon az égő hordó elől; 0, ha nincs mi elől, vagy még nem kapott észbe.
export function fleeSpeed(e, dt) {
  const drum = !isBoss(e.k) && drumsNear(e).find((q) => q.burn > 0);
  if (!drum) {
    e.scare = 0;
    return 0;
  }
  if (!e.scare) speak(e, 'drum', 0.8);
  e.scare = (e.scare || 0) + dt;
  const away = Math.sign(e.x - drum.x) || -e.dir;
  if (e.scare < REACTION || !canGo(e, away, 14)) return 0;
  return away * CHARACTERS[e.k].movement.walk * HURRY;
}

// Hordó áll közte és Korom között, olyan közel, hogy őt is elérné a robbanás.
export function holdsFire(e, dt) {
  const inWay = drumsNear(e).some(
    (q) => Math.sign(q.x - e.x) === e.dir && Math.abs(q.x - e.x) < Math.abs(game.player.x - e.x),
  );
  e.wary = inWay ? (e.wary || 0) + dt : 0;
  return inWay && e.wary < PATIENCE;
}
