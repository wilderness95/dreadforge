// A kétlábú ellenfelek: Őr, Páncélos, Felvigyázó, Hajcsár. Őrjárat, riadó, harc.
//   e.st: pat (őrjárat), alert (meglepődött), wind (céloz), fire (lő), rec (utána), cov (fedezékben), shd (pajzs mögött),
//         mel (üt), joy (nevet); a Hajcsárnál go (közeledik), lash (suhint)
import { WALK_GAIT } from '../../../content/animations/gaits.js';
import { SFX } from '../../../content/sounds/effects.js';
import { anim } from '../../animation/animator.js';
import { hiss } from '../../audio/synth.js';
import { CHARACTERS, codeOf } from '../../core/characters.js';
import { clamp, rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { hurt, isDodging, shoot } from '../combat.js';
import { dustPuff, smoke } from '../particles.js';
import { speak } from '../speech.js';
import { say } from '../../ui/hud.js';
import { inRoom, wallBetween } from '../../world/grid.js';
import { newSoldier, newWorm } from '../../world/spawn.js';
import { canGo, inSight, sees, slide } from './senses.js';
import { beatCaptive } from './taunts.js';

export function updateSoldier(e, dt) {
  if (e.daze > 0) {
    // Korom puskatussal eltalálta
    e.daze -= dt;
    e.sh = false;
    slide(e, dt);
    return anim(e, 'hurt', dt);
  }
  const { ai, defense } = CHARACTERS[e.k];
  e.sh = defense.frontShield && (e.st === 'pat' || e.st === 'shd');
  if (e.k === 'H' && Math.random() < dt * 7) smoke(e.x - e.dir * 8, e.y - 47, 1, 0, [70, 64, 66]);
  const dx = game.player.x - e.x;
  if (e.hear > 0 && (e.hear -= dt) <= 0 && e.st === 'pat') {
    e.dir = Math.sign(dx) || 1;
    alarm(e, 0.3);
  }
  if (e.st === 'pat') return anim(e, patrol(e, dt), dt);

  const s = sees(e, true);
  e.lost = s && game.player.st !== 'cover' ? 0 : (e.lost || 0) + dt;
  if (s && Math.abs(dx) > 8) e.dir = Math.sign(dx);
  if (e.lost > (s ? 6 : ai.forget)) {
    e.st = 'pat';
    e.t = 1;
    return;
  }
  duck(e, dt);
  anim(e, (e.k === 'J' ? whipFight : gunFight)(e, dt, s, Math.abs(dx)), dt);
}

function alarm(e, time) {
  e.st = 'alert';
  e.t = time;
  e.lost = 0;
  e.beat = null;
}

function step(e, speed, d, dt) {
  const { scale } = CHARACTERS[e.k].model,
    before = e.ph;
  e.x += d * dt * speed;
  e.ph += (dt * speed) / (WALK_GAIT.c * scale);
  if (Math.floor(before * 2) === Math.floor(e.ph * 2)) return;
  if (e.k === 'G') return hiss(0.04, 0.05, 420);
  hiss(0.09, e.k === 'O' ? 0.3 : 0.18, 260);
  dustPuff(e.x + d * 8, e.y, 2);
  if (e.k === 'O') game.shake = Math.max(game.shake, 0.05);
}

/* ---------- őrjárat ---------- */

function patrol(e, dt) {
  const { ai, movement } = CHARACTERS[e.k],
    distance = Math.abs(game.player.x - e.x);
  let clip = beatCaptive(e, dt, (d) => step(e, movement.walk, d, dt));
  if (!clip) {
    clip = 'idle';
    if (e.t < -3.2) e.t = rnd(0.8, 1.8);
    if (e.t < 0) {
      if (canGo(e, e.dir, 14) && !(e.k === 'O' && e.x + e.dir * 14 < game.cam.x + 90 && e.dir < 0)) {
        step(e, movement.walk, e.dir, dt);
        clip = 'walk';
      } else {
        e.dir *= -1;
        e.t = rnd(0.5, 1.2);
      }
    }
  }
  if (sees(e, ai.sight.bothWays) && inSight(distance, ai) && !['cover', 'climb'].includes(game.player.st)) {
    alarm(e, ai.alert);
    SFX.alert();
    speak(e, 'spot', 0.7);
    if (e.k === 'O' && !e.met) {
      e.met = 1;
      say('„Megszöktél, katona. Most térdre!”', 3);
    }
  }
  return clip;
}

/* ---------- fedezékbe húzódás a lövés elől ---------- */

// Korom lőtt (player.js): aki szemben áll vele, és nem épp lő, az meg is ijedhet. chance: a sorozatlövőnél lövésenként kisebb
export function warnOfShot(d, weapon) {
  const { player } = game;
  for (const e of game.entities) {
    const dodge = CHARACTERS[e.k]?.ai?.dodge;
    if (!dodge || e.ducked || e.duck > 0 || !['alert', 'wind', 'rec'].includes(e.st)) continue;
    if (!inRoom(e) || Math.abs(e.y - player.y) > 20 || Math.sign(e.x - player.x) !== d) continue;
    if (wallBetween(player.x, e.x, player.y)) continue;
    if (Math.random() < dodge.chance * Math.min(1, weapon.interval / 0.5)) e.duck = dodge.delay * rnd(0.85, 1.25);
  }
}

// A reakcióidő letelt: a falhoz húzódik. Amíg vissza nem lőtt, másodszor nem bújik el.
function duck(e, dt) {
  if (!(e.duck > 0) || (e.duck -= dt) > 0 || !['alert', 'wind', 'rec'].includes(e.st)) return;
  e.st = 'cov';
  e.t = rnd(...CHARACTERS[e.k].ai.cover);
  e.ducked = true;
}

// Akkor jön elő, amikor Korom épp nem tud lőni, vagy nem rá figyel; örökké azért nem vár.
const isSafe = (e) => {
  const { player } = game;
  return player.cd > 0.12 || player.st !== 'free' || Math.sign(e.x - player.x) !== player.dir || e.t < -1.1;
};

/* ---------- harc lőfegyverrel ---------- */

// a legkevesebb fölött minden további lövésre 40% az esély
function burstLength([least, most]) {
  let n = least;
  while (n < most && Math.random() < 0.4) n++;
  return n;
}

function summon(k, x, y) {
  if (k === 'C') {
    game.entities.push({ ...newWorm(x, y, 0), st: 'go' });
    say('„Férgek! Egyétek meg!”', 2.5);
  } else if ('GH'.includes(k)) {
    game.entities.push({ ...newSoldier(k, x, y, 1), st: 'alert', t: CHARACTERS[k].ai.alert });
    say('„Őrség! Hozzám!”', 2.5);
  }
}

function gunFight(e, dt, s, distance) {
  const { ai, movement, defense, weapon, shoot: shooting, bomb, melee } = CHARACTERS[e.k],
    { player } = game,
    busy = ['mel', 'alert', 'rec', 'joy'].includes(e.st);
  if (melee && s && distance < melee.trigger && !isDodging() && player.inv <= 0 && !busy) {
    e.st = 'mel';
    e.t = melee.windup;
  }
  const fast = ai.enrage && e.hp < ai.enrage.belowHp ? ai.enrage.timeScale : 1;
  const aim = (time) => {
    e.st = 'wind';
    e.t = time;
  };
  switch (e.st) {
    case 'alert':
      if (e.t <= 0) {
        aim(ai.aim);
        e.n = 0;
      }
      return 'aim';

    case 'mel':
      if (e.t <= 0) {
        if (distance < melee.reach && Math.abs(player.y - e.y) < 20 && !isDodging()) hurt(melee.damage, undefined, e);
        if (e.st === 'joy') return 'melee';
        e.st = 'rec';
        e.t = melee.recover;
        e.ml = 1;
      }
      return 'melee';

    case 'joy':
      if (e.t <= 0) aim(ai.reaim);
      return 'laugh';

    case 'wind': {
      const throws = bomb?.every && e.n % bomb.every === bomb.every - 1;
      if (e.t > 0) return throws ? 'toss' : 'aim';
      if (throws) {
        game.bombs.push({
          x: e.x + e.dir * 12,
          y: e.y - 34,
          vx: clamp((player.x - e.x) / 1.0, -190, 190),
          vy: -120,
          t: bomb.fuse,
          foe: 1,
          from: e,
          attack: bomb,
        });
        e.n++;
        e.st = 'rec';
        e.t = 1 * fast;
        SFX.grab();
        return 'toss';
      }
      e.st = 'fire';
      e.b = burstLength(shooting.burst);
      e.t = 0;
      return 'aim';
    }

    case 'fire':
      e.ducked = false;
      if (e.t > 0) return 'aim';
      if (e.b-- > 0) {
        shoot(e.x + e.dir * weapon.muzzle[0], e.y + weapon.muzzle[1], e.dir, e, weapon);
        SFX.eshot();
        e.rc = e.k === 'G' ? 0.9 : 0.8;
        e.t = weapon.interval * fast;
      } else {
        e.n++;
        e.st = 'rec';
        e.ml = 0;
        e.t = ai.recover * fast;
      }
      return 'aim';

    case 'rec': {
      const clip = e.ml ? 'melee' : e.k === 'H' ? 'reload' : 'aim';
      if (e.t > 0) return clip;
      e.ml = 0;
      if (ai.shield) {
        e.st = 'shd';
        e.t = rnd(...ai.shield.time) * fast;
      } else if (defense.cover && ai.cover) {
        e.st = 'cov';
        e.t = rnd(...ai.cover);
      } else aim(ai.reaim * fast);
      if (ai.enrage?.summon && e.hp < ai.enrage.belowHp && !e.sum) {
        e.sum = 1;
        summon(codeOf(ai.enrage.summon), game.cam.x + 30, e.y);
      }
      return clip;
    }

    case 'cov':
      if (e.t <= 0 && isSafe(e)) aim(ai.reaim * fast);
      return 'reload';

    case 'shd':
      if (e.t <= 0) aim(ai.reaim * fast);
      if (distance > 70 && canGo(e, e.dir, 14)) {
        step(e, ai.shield?.advance ?? movement.walk, e.dir, dt);
        return 'walk';
      }
      return 'shield';
  }
  return 'idle';
}

/* ---------- a Hajcsár korbácsa: messzire elér, a fedezékből is kicsap; guruló vagy guggoló alak fölött elsuhan ---------- */

const ducksWhip = () => isDodging() || game.player.crouch;

function whipFight(e, dt, s, distance) {
  const { movement, whip } = CHARACTERS.J,
    { player } = game;
  switch (e.st) {
    case 'joy':
      if (e.t > 0) return 'laugh';
      e.st = 'go';
      e.t = 0.2;
      return 'idle';

    case 'lash':
      if (e.t <= 0) {
        SFX.whip();
        e.st = 'rec';
        e.t = whip.recover;
        game.shake = Math.max(game.shake, 0.08);
        if (s && distance < whip.reach && Math.abs(player.y - e.y) < 20 && !ducksWhip())
          hurt(whip.damage, undefined, e);
      }
      return 'lash';

    case 'rec':
      if (e.t <= 0) {
        e.st = 'go';
        e.t = 0;
      }
      return 'lash';

    case 'alert':
      if (e.t <= 0) e.st = 'go';
      return 'idle';

    default:
      e.st = 'go';
      if (s && distance < whip.trigger && e.t <= 0) {
        e.st = 'lash';
        e.t = whip.windup;
        e.an = ''; // két egymás utáni suhintás is elölről induljon
        return 'lash';
      }
      if (distance > whip.trigger - 8 && canGo(e, e.dir, 12)) {
        step(e, movement.run, e.dir, dt);
        return 'walk';
      }
      // nem jut közelebb: a túlpartról fenyegetőzik
      if (distance > whip.trigger && Math.random() < dt * 0.5) speak(e, 'spot');
      return 'idle';
  }
}
