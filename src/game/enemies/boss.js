// Ami minden főnökben közös: a köszöntése, a dühe és a segítségül hívott társai.
import { CHARACTERS, codeOf, isBoss, isSoldier } from '../../core/characters.js';
import { game } from '../../core/state.js';
import { say } from '../../ui/hud.js';
import { textsOf } from '../../world/bosses.js';
import { newSoldier, newWorm } from '../../world/spawn.js';

// Az első találkozás: innentől látszik az életereje, és megszólal a főnökzene.
export function meet(e) {
  if (!isBoss(e.k) || e.met) return;
  e.met = 1;
  say(textsOf(e).greet, 3);
}

const isEnraged = (e) => {
  const { enrage } = CHARACTERS[e.k].ai;
  return enrage && e.hp < enrage.belowHp;
};

// ennyivel szorozza a várakozási idejét: dühödten gyorsabb
export const pace = (e) => (isEnraged(e) ? CHARACTERS[e.k].ai.enrage.timeScale : 1);

// Ha megdühödött, egyszer segítséget hív. shout: mit kiált vagy mit lát a játékos; x: hol jelenik meg
export function callForHelp(e, shout, x = game.cam.x + 30) {
  const { enrage } = CHARACTERS[e.k].ai;
  if (!enrage?.summon || e.sum || !isEnraged(e)) return;
  e.sum = 1;
  const k = codeOf(enrage.summon);
  if (k === 'C') game.entities.push({ ...newWorm(x, e.y, 0), st: 'go' });
  else
    game.entities.push({ ...newSoldier(k, x, e.y, 1), st: isSoldier(k) ? 'alert' : 'go', t: CHARACTERS[k].ai.alert });
  say(shout, 2.5);
}
