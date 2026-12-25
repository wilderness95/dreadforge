// Ami minden főnökben közös: a köszöntése, a dühe, a szakaszai és a segítségül hívott társai.
import { CHARACTERS, codeOf, isBoss, isSoldier } from '../../core/characters.js';
import { game } from '../../core/state.js';
import { say } from '../../ui/hud.js';
import { film } from '../film.js';
import { smoke } from '../particles.js';
import { textsOf } from '../../world/bosses.js';
import { newSoldier, newWorm } from '../../world/spawn.js';

// Az első találkozás: innentől látszik az életereje, és megszólal a főnökzene.
export function meet(e) {
  if (!isBoss(e.k) || e.met) return;
  e.met = 1;
  film('entrance', e);
  const { greet, escape } = textsOf(e),
    first = !e.flees && escape && game.entities.find((q) => q.flees);
  if (!first) return say(greet, 3);
  // akinek egy másik helyről már el kellett menekülnie, az sebesülten áll ki újra
  if (first.st === 'dead') e.hp = e.start = Math.min(e.hp, textsOf(e).stages[0].belowHp);
  else Object.assign(first, { st: 'dead', t: 99, hp: 0 });
  say(first.hp <= 0 && e.start ? escape.again : greet, 3);
}

// Hányadik szakaszban jár az életereje szerint (adatlap: boss.stages); 0: az elsőben
export const stageOf = (e) => (textsOf(e).stages ?? []).filter(({ belowHp }) => e.hp <= belowHp).length;

// a dühe, vagy akinek szakaszai vannak, annál az, amelyikben harcol
const moodOf = (e) => {
  const { stages } = textsOf(e) ?? {},
    { enrage } = CHARACTERS[e.k].ai;
  if (stages) return stages[(e.stage ?? 0) - 1];
  return enrage && e.hp < enrage.belowHp ? enrage : undefined;
};

// ennyivel szorozza a várakozási idejét: dühödten gyorsabb
export const pace = (e) => moodOf(e)?.timeScale ?? 1;

// hány lövés egy sorozata, hány bomba egy dobása ebben a szakaszban
export const burstOf = (e) => moodOf(e)?.burst;
export const throwsOf = (e) => moodOf(e)?.throws ?? 1;

// Korom elesett: a főnök is elölről kezdi, kivéve, amit az előző helyén veszített.
export function recover(e) {
  if (!e.max || e.st === 'dead') return;
  e.hp = e.start ?? e.max;
  if (!e.stage && !e.safe) return;
  Object.assign(e, { stage: 0, bare: false, safe: false, sum: 0, rested: 0, away: 0, st: 'pat', t: 1 });
}

// Ha megdühödött, egyszer segítséget hív. shout: mit kiált vagy mit lát a játékos; x: hol jelenik meg
export function callForHelp(e, shout, x = game.cam.x + 30) {
  const mood = moodOf(e);
  if (!mood?.summon || e.sum === mood.summon) return;
  e.sum = mood.summon;
  const k = codeOf(mood.summon);
  if (k === 'C') game.entities.push({ ...newWorm(x, e.y, 0), st: 'go' });
  else
    game.entities.push({ ...newSoldier(k, x, e.y, 1), st: isSoldier(k) ? 'alert' : 'go', t: CHARACTERS[k].ai.alert });
  smoke(x, e.y - 14, 8, 1, [96, 88, 88]);
  say(shout, 2.5);
}
