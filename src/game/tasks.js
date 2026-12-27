// A pálya feladatai: amíg egy is hiányzik, a kijárat zárva. A pecsét és az áramfejlesztő attól feladat, hogy a
// térképen van; a rabok kiszabadítása csak akkor, ha a pályafájlban rescue: true áll.
import { GENERATOR, SEAL } from '../../content/levels/breakables.js';
import { game } from '../core/state.js';

const task = (name, list, isDone) => ({ name, total: list.length, done: list.filter(isDone).length });

export function tasks() {
  const of = (k) => game.entities.filter((e) => e.k === k);
  return [
    task('Pecsét', of(SEAL), (e) => e.done),
    task('Áramfejlesztő', of(GENERATOR), (e) => e.done),
    // aki meghalt, azt már nem lehet kiszabadítani, ezért nem hiányzik
    task('Rab', game.level.rescue ? of('M') : [], (e) => e.free || e.dead),
  ].filter(({ total }) => total);
}

export const openTasks = () => tasks().filter(({ done, total }) => done < total);

export const missingText = () =>
  openTasks()
    .map(({ name, done, total }) => `${total - done} ${name.toLowerCase()}`)
    .join(', ');
