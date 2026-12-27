// A Felvigyázó. Alapból úgy harcol, mint a katonák (soldier.js), pajzs mögül. Ahogy fogy az ereje, új szakaszba lép
// (adatlap: boss.stages): előbb a pajzsával előre rohamoz, és ha falnak ütközik, megszédül; végül elhajítja a pajzsát, és
// hármasával dobja a bombákat. A pályán a két helye: o, ahonnan elmenekül, és O, ahol a végsőkig harcol.
//   e.st a katonákén felül: rage (új szakasz), brace (rohamra készül), rush (rohamoz), stun (szédül),
//                           fling (elhajítja a pajzsát), lob (a peremre dob bombát), leave (füstben eltűnik)
import { RUN_GAIT } from '../../../content/animations/gaits.js';
import { SFX } from '../../../content/sounds/effects.js';
import { anim } from '../../animation/animator.js';
import { hiss } from '../../audio/synth.js';
import { CHARACTERS } from '../../core/characters.js';
import { rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { hurl, hurt } from '../combat.js';
import { dodges } from '../dodge.js';
import { film } from '../film.js';
import { dustPuff, light, smoke, spark } from '../particles.js';
import { shout } from '../speech.js';
import { say } from '../../ui/hud.js';
import { inRoom, solidP } from '../../world/grid.js';
import { callForHelp, pace, stageOf } from './boss.js';
import { canGo, sees, slide } from './senses.js';
import { step, updateSoldier } from './soldier.js';

const MARGIN = 17, // ekkora hely kell elé
  RAGE_TIME = 1.35,
  STUN_TIME = 1.8,
  FLING_AT = 0.5, // a mozdulat ennyiedik másodpercében engedi el a pajzsát
  LOB_AT = 0.3,
  LEAVE_TIME = 1.7,
  LONG_AGO = 99;

const { boss, charge, bomb } = CHARACTERS.O;

const enter = (e, st, time, safe = false) => {
  e.st = st;
  e.t = time;
  e.done = false;
  e.safe = safe; // ilyenkor semmi nem fog rajta
  e.an = ''; // két egyforma mozdulat is elölről induljon
};

export function updateOverseer(e, dt) {
  if (OWN[e.st]) {
    slide(e, dt);
    return OWN[e.st](e, dt);
  }
  if (e.st !== 'pat') {
    const stage = stageOf(e);
    if (stage > (e.stage ?? 0)) return e.flees ? leave(e) : rage(e, stage);
    stayAlert(e, dt);
    if (wantsToLob(e)) return enter(e, 'lob', 0.75);
    if (wantsToRush(e, dt)) return brace(e);
  }
  updateSoldier(e, dt);
}

// Amíg Korom a teremben van, nem felejti el, akkor sem, ha egy másik szinten jár.
function stayAlert(e, dt) {
  if (!inRoom(game.player)) return;
  e.away = sees(e, true) ? 0 : (e.away ?? 0) + dt;
  e.lost = Math.min(e.lost ?? 0, 1);
}

/* ---------- új szakasz ---------- */

function rage(e, stage) {
  e.stage = stage;
  const { shout: words } = boss.stages[stage - 1];
  enter(e, 'rage', RAGE_TIME, true);
  e.dir = Math.sign(game.player.x - e.x) || e.dir;
  e.sh = false;
  shout(e, words, 2.6);
  SFX.roar();
  SFX.clang();
  game.hitStop = 0.08;
  film('rage', e);
  game.shake = Math.max(game.shake, 0.5);
  light(e.x, e.y - 40, 120, 0.3);
  spark(e.x, e.y - 40, 34, '#ff5a2c', 130, -10);
}

function updateRage(e, dt) {
  if (Math.random() < dt * 40) spark(e.x + rnd(-10, 10), e.y - rnd(20, 52), 1, '#ff7a3c', 60, -40);
  if (e.t <= 0) {
    const { bare } = boss.stages[e.stage - 1];
    e.dir = Math.sign(game.player.x - e.x) || e.dir;
    if (bare && !e.bare) enter(e, 'fling', 1, true);
    else brace(e);
  }
  anim(e, 'roar', dt);
}

/* ---------- a pajzsa ---------- */

// Mellmagasságban repül: guggolva, gurulva elkerülhető. A falról egyszer visszapattan (updateDisc).
function updateFling(e, dt) {
  if (!e.done && e.at >= FLING_AT) {
    e.done = e.bare = true;
    game.bombs.push({
      x: e.x + e.dir * 16,
      y: e.y - 31,
      vx: e.dir * 235,
      vy: 0,
      t: 12,
      foe: 1,
      from: e,
      disc: true,
      bounces: 1,
      attack: { damage: charge.damage },
    });
    SFX.swing();
    SFX.clang();
  }
  if (e.t <= 0) {
    enter(e, 'wind', 0.4);
    callForHelp(e, '„Őrség! Hozzám!”', behindHim(e));
  }
  anim(e, 'heave', dt);
}

export function updateDisc(b, dt) {
  if (b.lies) return;
  const ahead = Math.sign(b.vx) * 9;
  if (b.falls) {
    b.vy += 330 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (!solidP(b.x, b.y + 3)) return;
    b.lies = true;
    b.y = Math.floor((b.y + 3) / 24) * 24;
    SFX.clang();
    return dustPuff(b.x, b.y, 5);
  }
  b.x += b.vx * dt;
  const p = game.player;
  if (!p.crouch && Math.abs(b.x - p.x) < 13 && b.y < p.y && b.y > p.y - 46 && !dodges(b.from))
    hurt(b.attack.damage, 'A Felvigyázó pajzsa kettészelt.', b.from);
  if ((b.hum = (b.hum ?? 0) - dt) <= 0) {
    b.hum = 0.11;
    hiss(0.06, 0.12, 1900);
  }
  if (!solidP(b.x + ahead, b.y)) return;
  SFX.clang();
  spark(b.x + ahead, b.y, 18, '#ffe2a0', 120);
  game.shake = Math.max(game.shake, 0.25);
  b.vx *= -0.8;
  if (b.bounces-- > 0) return;
  b.falls = true;
  b.vx *= 0.2;
}

/* ---------- roham ---------- */

function wantsToRush(e, dt) {
  e.rested = (e.rested ?? 0) - dt;
  const stage = boss.stages[(e.stage ?? 0) - 1],
    distance = Math.abs(game.player.x - e.x);
  if (!stage || e.rested > 0 || !(e.st === 'shd' || (e.st === 'wind' && e.t > 0.1))) return false;
  return sees(e, true) && distance > 70 && distance < charge.trigger;
}

function brace(e) {
  enter(e, 'brace', charge.windup * pace(e));
  e.rested = rnd(4.5, 6) * pace(e);
  shout(e, '„Eltiporlak!”', 1);
  SFX.growl();
}

function updateBrace(e, dt) {
  e.sh = !e.bare;
  if (sees(e, true)) e.dir = Math.sign(game.player.x - e.x) || e.dir;
  if (Math.random() < dt * 16) dustPuff(e.x - e.dir * 8, e.y, 1, 1.2);
  if (e.t <= 0) enter(e, 'rush', charge.trigger / RUSH_SPEED + 0.8);
  anim(e, 'shield', dt);
}

const RUSH_SPEED = CHARACTERS.O.movement.run;

function updateRush(e, dt) {
  const { player } = game,
    ahead = (player.x - e.x) * e.dir;
  e.sh = !e.bare;
  anim(e, 'charge', dt);
  if (!e.done && Math.abs(ahead) < charge.reach && Math.abs(player.y - e.y) < 26 && !dodges(e)) {
    e.done = true;
    hurt(charge.damage, 'A Felvigyázó eltaposott.', e);
    if (e.st !== 'rush') return; // rögtön ki is neveti
  }
  if (canGo(e, e.dir, MARGIN)) {
    step(e, RUSH_SPEED, e.dir, dt, RUN_GAIT.c);
    if (Math.random() < dt * 12) dustPuff(e.x - e.dir * 10, e.y, 1, 1.3);
    if (ahead < -56 || e.t <= 0) enter(e, 'rec', charge.recover);
    return;
  }
  if (!solidP(e.x + e.dir * MARGIN, e.y - 10)) return enter(e, 'rec', charge.recover);
  SFX.slam();
  SFX.clang();
  game.shake = Math.max(game.shake, 0.6);
  dustPuff(e.x + e.dir * MARGIN, e.y - 20, 12, 1.8);
  spark(e.x + e.dir * MARGIN, e.y - 28, 20, '#ffd98a', 120);
  e.sh = false;
  e.kv = -e.dir * 34;
  enter(e, 'stun', STUN_TIME * pace(e));
}

function updateStun(e, dt) {
  if (e.t <= 0) enter(e, 'rec', 0.2);
  anim(e, 'stagger', dt);
}

/* ---------- bomba a peremre: a másik szinten sincs biztonságban Korom ---------- */

const wantsToLob = (e) =>
  e.away > 1.4 && ['shd', 'wind', 'alert'].includes(e.st) && inRoom(game.player) && Math.abs(game.player.y - e.y) > 26;

function updateLob(e, dt) {
  const { player } = game;
  e.sh = false;
  e.dir = Math.sign(player.x - e.x) || e.dir;
  if (!e.done && e.at >= LOB_AT) {
    e.done = true;
    hurl(e, bomb, player.x, { rise: Math.max(0, e.y - player.y) });
    SFX.grab();
  }
  if (e.t <= 0) {
    e.away = -1.2 * pace(e);
    enter(e, 'shd', 1);
  }
  anim(e, 'toss', dt);
}

/* ---------- menekülés az első helyéről ---------- */

function leave(e) {
  enter(e, 'leave', LEAVE_TIME, true);
  e.sh = true;
  shout(e, boss.escape.shout, 3);
  SFX.boom();
  game.shake = Math.max(game.shake, 0.4);
  light(e.x, e.y - 20, 140, 0.3);
}

function updateLeave(e, dt) {
  if (Math.random() < dt * 34)
    smoke(e.x + rnd(-14, 14), e.y - rnd(2, 40), 2, Math.random() < 0.5 ? 1 : -1, [86, 78, 84]);
  anim(e, 'shield', dt);
  if (e.t > 0) return;
  Object.assign(e, { st: 'dead', t: LONG_AGO, hp: 0, safe: false, sh: false });
  say(boss.escape.after, 5);
}

const behindHim = (e) => (e.x > game.cam.x + 192 ? game.cam.x + 340 : game.cam.x + 44);

const OWN = {
  rage: updateRage,
  brace: updateBrace,
  rush: updateRush,
  stun: updateStun,
  fling: updateFling,
  lob: updateLob,
  leave: updateLeave,
};
