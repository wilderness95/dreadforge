// A szabad túlélők: Korom felé fordulnak, beszéd közben gesztikulálnak, lövésre lekuporodnak.
import { anim } from '../animation/animator.js';
import { game } from '../core/state.js';
import { slide } from './enemies/senses.js';
import { speak } from './speech.js';

// Egy felé tartó golyó: ennyi idő alatt kapja le a fejét, közelről már nem ér rá
const REACTION = 0.14;

const inDanger = (e) =>
  game.bullets.some((b) => Math.abs(b.y + 24 - e.y) < 24 && Math.sign(e.x - b.x) === Math.sign(b.vx)) ||
  game.bombs.some((b) => Math.hypot(b.x - e.x, b.y - e.y) < 90);

export function updateSurvivor(e, dt) {
  if (e.dead) {
    e.t += dt;
    slide(e, dt);
    return anim(e, 'die', dt);
  }
  e.scare = Math.max(0, (e.scare || 0) - dt);
  if (inDanger(e)) {
    if (!e.scare) speak(e, 'scared', 0.6);
    e.alarmed = (e.alarmed || 0) + dt;
    if (e.alarmed > REACTION || e.cower) e.scare = 1.3;
  } else e.alarmed = 0;
  e.cower = e.scare > 0 && game.talk?.who !== e;
  e.offer = Math.max(0, (e.offer || 0) - dt);
  const dx = game.player.x - e.x,
    near = Math.abs(dx) < 90 && Math.abs(game.player.y - e.y) < 30;
  if (near && Math.abs(dx) > 6) e.dir = Math.sign(dx);
  if (near && !e.met && !e.greeted && !e.cower) {
    e.greeted = true;
    speak(e, game.stats.debt ? 'afraid' : 'greet', 1, 2.2);
  }
  if (e.fl > 0.4) return anim(e, 'hurt', dt);
  anim(e, e.cower ? 'cower' : e.offer > 0 ? 'offer' : game.talk?.who === e ? 'talk' : 'stand', dt);
}
