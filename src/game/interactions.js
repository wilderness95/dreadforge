// A „használat” gomb: rab, kar, ajtó, láda, kijárat.
import { ITEMS } from '../../content/items/index.js';
import { SFX } from '../../content/sounds/effects.js';
import { CHARACTERS } from '../core/characters.js';
import { maxHp, rescued } from '../core/health.js';
import { game } from '../core/state.js';
import { flipSwitch, startTimer } from './beams.js';
import { planEscape } from './escape.js';
import { addItem, busy, carryLimit } from './inventory.js';
import { takeKeyFor } from './keys.js';
import { planRevolt, wallFor } from './revolt.js';
import { light, spark } from './particles.js';
import { finish } from './session.js';
import { freedOne } from './streak.js';
import { startTalk } from './talk.js';
import { missingText, openTasks } from './tasks.js';
import { hud, say } from '../ui/hud.js';
import { livingBoss, textsOf } from '../world/bosses.js';

const NUMBERS = [, 'Egy', 'Két', 'Három', 'Négy', 'Öt', 'Hat', 'Hét', 'Nyolc', 'Kilenc', 'Tíz'];

const crackedWallHint = (wall) => {
  if (game.entities.some((q) => q.k === 'M' && !q.free && !q.dead && wallFor(q) === wall))
    return 'Repedt fal. A rab csákánya is áttörné: oldd el!';
  if (!game.items.bomb) return 'Repedt fal. Egy bomba áttörné.';
  return game.selected === 'bomb' ? 'Repedt fal. Egy bomba áttöri.' : 'Repedt fal. Vedd elő a bombát!';
};

export function use(e) {
  const p = game.player;
  if (e.x !== p.x) p.dir = Math.sign(e.x - p.x);
  const go = (time, effect) => busy('act', time, effect);
  if (e.k === 'N') startTalk(e);
  else if (e.k === 'M')
    go(CHARACTERS.M.interaction.time, () => {
      const before = maxHp();
      e.free = 1;
      e.t = 0;
      if (!planRevolt(e)) planEscape(e);
      game.stats.debt = Math.max(0, game.stats.debt - 1);
      SFX.clang();
      spark(e.x, e.y - 24, 10, '#ffe2a0');
      freedOne(e);
      const isStronger = maxHp() > before;
      if (isStronger) {
        p.hp = Math.min(maxHp(), p.hp + 1);
        SFX.drink();
        light(p.x, p.y - 26, 80, 0.3);
      }
      say(isStronger ? `Már ${rescued()} ember jutott ki miattad. Több sebet bírsz el.` : `„${e.say}”`, 5.5);
      hud();
    });
  else if (e.k === '1')
    go(0.5, () => {
      e.done = 1;
      SFX.gate();
      game.entities.forEach((q) => {
        if (q.k === '6') q.closed = false;
      });
      say('Valahol messze felcsikordul egy rács.', 4);
    });
  else if (e.k === 'switch') go(0.35, () => flipSwitch(e));
  else if (e.k === 'timer') go(0.3, () => startTimer(e));
  else if (e.k === 'D') {
    if (takeKeyFor(e))
      go(0.5, () => {
        e.closed = false;
        SFX.gate();
        hud();
      });
  } else if (e.k === '6') say('A rácsot egy kar mozgatja, valahol máshol.', 3);
  else if (e.k === 'W') say(crackedWallHint(e), 3);
  else if (e.k === 'B') {
    const carry = carryLimit('bomb');
    if (game.items.bomb < carry) {
      addItem('bomb', carry);
      say(`${NUMBERS[carry] ?? carry} bomba. ${ITEMS.bomb.hint}`, 3);
    } else say('Többet nem bírsz el.', 2);
  } else if (e.k === 'X') {
    const boss = livingBoss();
    if (boss) say(textsOf(boss).locked, 3);
    else if (game.entities.some((q) => q.dropped && !q.done && !q.seen)) say('Ne hagyd itt, amit a főnök elejtett!', 3);
    else if (openTasks().length) say(`A kijárat zárva. Hiányzik még: ${missingText()}.`, 4);
    else go(0.6, finish);
  }
}
