// Amivel az ellenfél idegesít: kineveti Koromot, ha eltalálta, és a dolgozó rabokat veri. A láncon térdelőket nem.
import { SFX } from '../../../content/sounds/effects.js';
import { CHARACTERS } from '../../core/characters.js';
import { rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { speak } from '../speech.js';
import { inRoom } from '../../world/grid.js';
import { canGo } from './senses.js';
import { flog } from '../work.js';

const LAUGH_TIME = 1.15;
const PITCH = { G: 1, H: 0.72, O: 0.62, J: 0.85, 5: 0.66 };

// Eltalálta Koromot: fegyverét leengedve nevet. Ilyenkor nem lő, és nem is bújik el.
export function gloat(e) {
  if (!e || !PITCH[e.k] || e.st === 'dead' || e.safe || e.daze > 0 || game.time < (e.nextLaugh ?? 0)) return;
  e.nextLaugh = game.time + 4;
  e.st = 'joy';
  e.t = LAUGH_TIME;
  e.duck = 0;
  speak(e, 'hit');
  SFX.laugh(PITCH[e.k]);
}

/* ---------- rabverés, őrjárat közben ---------- */

const isVictim = (m) => m.k === 'M' && m.job && !m.free && !m.dead && inRoom(m);

function findVictim(e) {
  const near = game.entities
    .filter((m) => isVictim(m) && Math.abs(m.y - e.y) < 6 && Math.abs(m.x - e.x) < 170)
    .sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x));
  // végig járható-e a padló odáig
  return near.find((m) => {
    const d = Math.sign(m.x - e.x) || 1;
    for (let x = 8; x < Math.abs(m.x - e.x) - 12; x += 8) if (!canGo(e, d, x)) return false;
    return !game.entities.some((o) => o !== e && o.beat?.victim === m);
  });
}

// A mozdulat nevét adja vissza, vagy semmit, ha épp nincs kit vernie. step(irány): egy lépés arra
export function beatCaptive(e, dt, step) {
  const { cruelty } = CHARACTERS[e.k].ai;
  if (!cruelty) return null;
  if (!e.beat) {
    e.rest = (e.rest ?? rnd(0.5, 2.5)) - dt;
    if (e.rest > 0) return null;
    const victim = findVictim(e);
    e.rest = 2;
    if (!victim) return null;
    e.beat = { victim, hits: 2 + Math.floor(Math.random() * 3), t: -0.5 };
  }
  const { beat } = e,
    { victim } = beat,
    { distance, clip, hitAt, time } = cruelty;
  if (!isVictim(victim)) return stop(e);
  const dx = victim.x - e.x,
    d = Math.sign(dx) || e.dir;
  if (Math.abs(dx) > distance) {
    if (!canGo(e, d, 12)) return stop(e);
    e.dir = d;
    step(d);
    return 'walk';
  }
  e.dir = d;
  const before = beat.t;
  beat.t += dt;
  if (before < 0 && beat.t >= 0) speak(e, 'beat', 0.7);
  if (beat.t < 0) return 'idle';
  if (before < hitAt && beat.t >= hitAt) {
    victim.fl = 1;
    flog(victim);
    clip === 'lash' ? SFX.whip() : SFX.thud();
    SFX.groan();
    speak(victim, 'beaten', 0.5);
  }
  if (beat.t > time) {
    beat.t = -rnd(0.45, 1);
    if (--beat.hits <= 0) return stop(e, rnd(4, 8));
  }
  return clip;
}

function stop(e, rest = 3) {
  e.beat = null;
  e.rest = rest;
  return null;
}
