// Lövés, találat, halál, robbanás.
import { SFX } from '../../content/sounds/effects.js';
import { CHARACTERS, isFoe } from '../core/characters.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { light, smoke, spark } from './particles.js';
import { gloat } from './enemies/taunts.js';
import { isOut } from './enemies/wraith.js';
import { speak } from './speech.js';
import { endTalk } from './talk.js';
import { hud, say } from '../ui/hud.js';
import { wallBetween } from '../world/grid.js';

// who: melyik ellenfél lőtt; Koromnál null
export function shoot(x, y, d, who, weapon, barrel = 0) {
  // A hosszabb hátranyúlás ne ugorja át a közeli célpontokat.
  game.bullets.push({ x, y, vx: d * weapon.bulletSpeed, who, l: weapon.bulletLife, damage: weapon.damage });
  x += d * barrel;
  game.flashes.push({ x, y, r: who ? 50 : 92, l: 0.085, d, big: !who });
  spark(x, y, 6, '#ffd98a', 70, 60);
  smoke(x + d * 3, y, who || weapon.auto ? 3 : 7, d);
}

// gurulás közben nem sebezhető
export const isDodging = () => CHARACTERS.hero.defense.roll && game.player.st === 'roll';

// by: melyik ellenfél találta el; az kineveti érte
export function hurt(n, why, by) {
  if (game.player.inv > 0 || game.player.st === 'dead' || window.__god) return;
  game.player.hp -= n;
  game.player.inv = CHARACTERS.hero.body.invulnerable;
  game.shake = 0.25;
  spark(game.player.x, game.player.y - 22, 8, '#c0301f');
  SFX.hurt();
  if (game.talk) endTalk();
  gloat(by);
  hud();
  if (game.player.hp <= 0) {
    game.player.hp = 0;
    hud();
    game.player.st = 'dead';
    game.player.t = 0;
    game.stats.deaths++;
    say(why || 'Korom elesett.', 3);
  } else if (game.player.st === 'free' || game.player.st === 'cover') {
    game.player.st = 'free';
    game.player.hurtT = 0.25;
  }
}

// how: 'bomb' vagy 'melee'; ezek a fedezéken és a pajzson is átjutnak
export function hitEnemy(e, n, d, how) {
  if (e.st === 'dead') return false;
  if (!how && e.st === 'cov') return false;
  if (!isOut(e)) return false;
  const { defense } = CHARACTERS[e.k];
  if (!how && e.sh && d === -e.dir) {
    spark(e.x + e.dir * 16, e.y - 24, 6, '#ffe2a0');
    SFX.clang();
    return true;
  }
  if (how !== 'bomb' && defense.backstab && e.st === 'pat' && d === e.dir) n = Math.max(9, e.hp);
  e.hp -= n;
  e.w = 0.06;
  e.fl = 1;
  spark(e.x, e.y - 22, 7, '#a02a20');
  if (e.hp <= 0) die(e, d);
  else {
    SFX.clang();
    if (defense.cover && !'wind,fire'.includes(e.st)) {
      e.dir = -d;
      e.st = 'cov';
      e.t = rnd(0.45, 0.8);
    } else if (e.st === 'pat') {
      e.dir = -d;
      e.st = 'wind';
      e.t = 0.35;
    }
  }
  return true;
}

// Akit Korom puskatussal elérhet: előtte áll, egy szinten vele, és nincs köztük fal.
export function inReach(reach) {
  const p = game.player;
  return game.entities.filter((e) => {
    const ahead = (e.x - p.x) * p.dir;
    return (
      isFoe(e.k) &&
      e.st !== 'dead' &&
      isOut(e) &&
      Math.abs(e.y - p.y) < 20 &&
      ahead > -4 &&
      ahead < reach &&
      !wallBetween(p.x, e.x, p.y)
    );
  });
}

// Az ütés a fedezékből is kizökkent, és elszédíti az ellenfelet. A Felvigyázó nem szédül meg, de leengedi tőle a pajzsát.
export function strike({ damage, reach, daze }) {
  const { dir } = game.player,
    targets = inReach(reach);
  for (const e of targets) {
    const { ai, role } = CHARACTERS[e.k];
    spark(e.x - dir * 6, e.y - 26, 8, '#ffe2a0', 90);
    if (e.sh && dir === -e.dir) {
      SFX.clang();
      e.st = 'wind';
      e.t = ai.reaim;
      continue;
    }
    hitEnemy(e, damage, dir, 'melee');
    if (e.st === 'dead' || role === 'boss' || e.k === 'F') continue;
    e.daze = daze;
    e.kv = dir * 28;
    e.st = 'wind';
    e.t = ai?.reaim ?? 0;
    e.lost = 0;
  }
  if (!targets.length) return;
  SFX.thud();
  game.hitStop = Math.max(game.hitStop, 0.05);
  game.shake = Math.max(game.shake, 0.14);
}

const BLOOD = { C: '#9fd06a', F: '#ff9a3c' };
const DEATH_CRY = { C: SFX.squeal, Y: SFX.yelp, F: SFX.slam };

function die(e, d) {
  e.st = 'dead';
  e.t = 0;
  e.fd = d * e.dir > 0 ? 1 : -1;
  e.kv = d * (e.k === 'G' ? 95 : e.k === 'F' ? 0 : 45);
  e.sh = false;
  e.beat = null;
  game.hitStop = 0.07;
  spark(e.x, e.y - 20, 14, BLOOD[e.k] ?? '#7d1f1a');
  (DEATH_CRY[e.k] ?? SFX.hurt)();
  if (e.k === 'F') {
    // szétporlik: a hasadék kialszik
    spark(e.x, e.y - 26, 30, '#8a776c', 90);
    spark(e.x, e.y - 26, 18, '#ff9a3c', 110);
    game.shake = Math.max(game.shake, 0.3);
  }
  if (e.k === 'O') {
    say('A Felvigyázó elesett. A kapu nyitva áll.', 6);
    game.shake = 0.6;
    SFX.boom();
  }
}

/* ---------- akiket nem kellene eltalálni: rabok, túlélők ---------- */

export const isInnocent = (e) => (e.k === 'M' || e.k === 'N') && !e.free && !e.dead;

// ennyi embert kell kiszabadítania, mire megbocsátják neki, hogy lelőtt valakit
const DEBT = 3;

export function hitInnocent(e, n, d) {
  const left = (e.hp ?? CHARACTERS[e.k].body.hp) - n;
  if (left <= 0) return killInnocent(e, d);
  e.hp = left;
  e.fl = 1;
  spark(e.x, e.y - 20, 7, '#a02218');
  SFX.hurt();
  e.hurt = true;
  speak(e, 'shot', 1, 2.4);
}

function killInnocent(e, d) {
  const { stats } = game;
  e.dead = e.done = 1;
  e.t = 0;
  e.fd = d * (e.dir || 1) > 0 ? 1 : -1;
  e.kv = d * 60;
  e.shout = null;
  game.hitStop = 0.07;
  stats.killed++;
  stats.debt += DEBT;
  spark(e.x, e.y - 20, 16, '#a02218');
  SFX.hurt();
  if (e.k === 'M') SFX.clang();
  const first = stats.killed === 1;
  if (e.k === 'N') say(`${e.name} ${first ? 'holtan esett össze' : 'is meghalt'}. A te lövésed volt.`, 4);
  else say(first ? 'A rab holtan esett össze. A te lövésed volt.' : 'Még egy rab, akit már senki nem visz haza.', 3.5);
  hud();
}

export function boom(b) {
  SFX.boom();
  game.shake = 0.5;
  light(b.x, b.y, 150, 0.25);
  smoke(b.x, b.y - 6, 16, 1, [92, 84, 82]);
  smoke(b.x, b.y - 6, 16, -1, [92, 84, 82]);
  spark(b.x, b.y, 34, '#ffb24a', 150);
  spark(b.x, b.y, 16, '#5a4a48', 90, -20);
  const { damage, radius } = b.attack;
  const onPlayer = b.foe ? b.attack : b.attack.self; // a saját bombája gyengébben sebzi
  if (onPlayer && Math.hypot(game.player.x - b.x, game.player.y - 18 - b.y) < onPlayer.radius)
    hurt(onPlayer.damage, 'A bomba téged is elért.', b.from);
  if (!b.foe)
    game.entities.forEach((e) => {
      if (isFoe(e.k) && e.st !== 'dead' && Math.hypot(e.x - b.x, e.y - 16 - b.y) < radius)
        hitEnemy(e, damage, Math.sign(e.x - b.x) || 1, 'bomb');
      if (isInnocent(e) && Math.hypot(e.x - b.x, e.y - 16 - b.y) < radius)
        hitInnocent(e, damage, Math.sign(e.x - b.x) || 1);
      if (e.k === 'W' && e.closed && Math.hypot(e.x - b.x, e.y - 20 - b.y) < radius + 2) {
        e.closed = false;
        spark(e.x, e.y - 24, 40, '#8a776c', 110);
      }
    });
}
