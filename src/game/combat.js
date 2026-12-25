// Lövés, találat, halál, robbanás.
import { GUN_PICKUPS } from '../../content/items/weapons.js';
import { SFX } from '../../content/sounds/effects.js';
import { hiss } from '../audio/synth.js';
import { CHARACTERS, isBoss, isFoe } from '../core/characters.js';
import { difficulty } from '../core/difficulty.js';
import { clamp, rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { light, smoke, spark } from './particles.js';
import { gloat } from './enemies/taunts.js';
import { count, noteDeath } from './journal.js';
import { isOut } from './enemies/senses.js';
import { speak } from './speech.js';
import { endTalk } from './talk.js';
import { hud, say } from '../ui/hud.js';
import { textsOf } from '../world/bosses.js';
import { wallBetween } from '../world/grid.js';

// who: melyik ellenfél lőtt; Koromnál null
export function shoot(x, y, d, who, weapon, barrel = 0) {
  // A hosszabb hátranyúlás ne ugorja át a közeli célpontokat.
  if (!who) count('shots', game.gun);
  game.bullets.push({ x, y, vx: d * weapon.bulletSpeed, who, l: weapon.bulletLife, damage: weapon.damage });
  x += d * barrel;
  game.flashes.push({ x, y, r: who ? 50 : 92, l: 0.085, d, big: !who });
  spark(x, y, 6, '#ffd98a', 70, 60);
  smoke(x + d * 3, y, who || weapon.auto ? 3 : 7, d);
}

// gurulás közben nem sebezhető
export const isDodging = () => CHARACTERS.hero.defense.roll && game.player.st === 'roll';

// by: melyik ellenfél találta el, az kineveti érte; vagy mi történt vele: 'fall', 'spikes', 'bomb' (a saját bombája)
export function hurt(n, why, by) {
  if (game.player.inv > 0 || game.player.st === 'dead' || window.__god) return;
  const loss = Math.min(game.player.hp, n * difficulty().damage),
    cause = by?.k ?? by ?? 'other';
  count('hurt', cause, loss);
  game.player.hp -= loss;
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
    noteDeath(cause);
    say(why || 'Korom elesett.', 3);
  } else if (game.player.st === 'free' || game.player.st === 'cover') {
    game.player.st = 'free';
    game.player.hurtT = 0.25;
  }
}

// how: 'bomb' vagy 'melee': ezek a fedezéken és a pajzson is átjutnak; 'friendly': a saját társa lőtte meg
export function hitEnemy(e, n, d, how) {
  const isShot = !how || how === 'friendly';
  if (e.st === 'dead') return false;
  if (isShot && e.st === 'cov') return false;
  if (!isOut(e)) return false;
  if (e.safe) {
    spark(e.x + e.dir * 10, e.y - 26, 5, '#ffe2a0');
    SFX.clang();
    return true;
  }
  n /= difficulty().toughness;
  const { defense } = CHARACTERS[e.k];
  if (isShot && e.sh && d === -e.dir) {
    spark(e.x + e.dir * 16, e.y - 24, 6, '#ffe2a0');
    SFX.clang();
    return true;
  }
  // hátulról kétszeres a sebzés, de aki még ép, az egy találatba sosem hal bele
  if (how !== 'bomb' && defense.backstab && e.st === 'pat' && d === e.dir)
    n = e.hp === e.max ? Math.min(n * 2, e.hp - 0.5) : n * 2;
  if (!how) count('hits', game.gun);
  e.hp -= n;
  if (e.flees) e.hp = Math.max(e.hp, 1); // onnan elmenekül, nem hal meg
  e.w = 0.06;
  e.fl = 1;
  spark(e.x, e.y - 22, 7, '#a02a20');
  if (how === 'friendly') speak(e, 'friendly');
  if (e.hp <= 0) {
    if (how !== 'friendly') count('kills', e.k);
    die(e, d);
  } else {
    SFX.clang();
    if (defense.cover && !'wind,fire'.includes(e.st)) {
      e.dir = -d;
      e.st = 'cov';
      e.t = rnd(0.45, 0.8);
    } else if (e.st === 'pat') {
      e.dir = -d;
      // akinek nincs mit céloznia, az egyszerűen fölriad
      e.st = CHARACTERS[e.k].ai.reaim || e.k === 'Y' ? 'wind' : 'go';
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
    if (e.safe || (e.sh && dir === -e.dir)) {
      SFX.clang();
      if (e.safe) continue;
      e.st = 'wind';
      e.t = ai.reaim;
      continue;
    }
    hitEnemy(e, damage, dir, 'melee');
    if (e.st === 'dead' || role === 'boss' || e.k === 'F') continue;
    e.daze = daze;
    e.kv = e.k === 'b' ? 0 : dir * 28;
    // a katona és a véreb rögtön támad utána, a többi előbb összeszedi magát
    e.st = ai?.reaim || e.k === 'Y' ? 'wind' : 'rec';
    e.t = ai?.reaim ?? 0;
    e.lost = 0;
  }
  if (!targets.length) return;
  SFX.thud();
  game.hitStop = Math.max(game.hitStop, 0.05);
  game.shake = Math.max(game.shake, 0.14);
}

const BLOOD = { C: '#9fd06a', F: '#ff9a3c', b: '#9fd06a', 7: '#9fd06a', q: '#ffb24a', 8: '#ffb24a' };
const DEATH_CRY = {
  C: SFX.squeal,
  Y: SFX.yelp,
  F: SFX.slam,
  b: SFX.gurgle,
  7: SFX.gurgle,
  q: SFX.screech,
  8: SFX.screech,
  h: SFX.roar,
  9: SFX.roar,
};
// aki a falban vagy a vízben él, azt nem löki el a találat
const ROOTED = 'Fb7';

function die(e, d) {
  e.st = 'dead';
  e.t = 0;
  e.fd = d * e.dir > 0 ? 1 : -1;
  e.kv = d * (e.k === 'G' ? 95 : ROOTED.includes(e.k) ? 0 : 45);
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
  if (isBoss(e.k)) {
    const { fallen, drops } = textsOf(e);
    say(fallen, 6);
    game.shake = 0.6;
    SFX.boom();
    // ami már nála van, azt nem ejti el még egyszer
    if (drops && !game.guns[GUN_PICKUPS[drops]])
      game.entities.push({ k: drops, x: e.x, y: e.y, t: 0, ph: 0, x0: 0, dropped: true });
  }
}

/* ---------- akiket nem kellene eltalálni: rabok, túlélők ---------- */

export const isInnocent = (e) => (e.k === 'M' || e.k === 'N') && !e.free && !e.dead;

// ennyi embert kell kiszabadítania, mire megbocsátják neki, hogy lelőtt valakit
const DEBT = 3;

// by: melyik ellenfél találta el; ha Korom, akkor üres
export function hitInnocent(e, n, d, by) {
  const left = (e.hp ?? CHARACTERS[e.k].body.hp) - n;
  if (left <= 0) return killInnocent(e, d, by);
  e.hp = left;
  e.fl = 1;
  spark(e.x, e.y - 20, 7, '#a02218');
  SFX.hurt();
  if (by) return speak(e, e.k === 'M' ? 'beaten' : 'scared');
  e.hurt = true;
  speak(e, 'shot', 1, 2.4);
}

function killInnocent(e, d, by) {
  const { stats } = game;
  e.dead = e.done = 1;
  e.t = 0;
  e.fd = d * (e.dir || 1) > 0 ? 1 : -1;
  e.kv = d * 60;
  e.shout = null;
  game.hitStop = 0.07;
  spark(e.x, e.y - 20, 16, '#a02218');
  SFX.hurt();
  if (e.k === 'M') SFX.clang();
  if (by) {
    // nem Korom lelkén szárad, de már nem viheti haza
    say(e.k === 'N' ? `${e.name} az őrök golyójától esett el.` : 'A rabot az őrök golyója ölte meg.', 4);
    return hud();
  }
  stats.killed++;
  stats.debt += DEBT;
  const first = stats.killed === 1;
  if (e.k === 'N') say(`${e.name} ${first ? 'holtan esett össze' : 'is meghalt'}. A te lövésed volt.`, 4);
  else say(first ? 'A rab holtan esett össze. A te lövésed volt.' : 'Még egy rab, akit már senki nem visz haza.', 3.5);
  hud();
}

/* ---------- bombák és más hajított holmi ---------- */

const GRAVITY = 330; // ugyanez húzza le a bombákat a bullets.js-ben is

// Az ellenfél eldob valamit úgy, hogy az a megadott helyre essen. up: milyen magasra ívelje (a folyosók 48 képpont magasak);
// rise: ennyivel magasabban van a célja, mint ő
export function hurl(e, attack, targetX, { height = 34, up = attack.contact ? 60 : 120, from = 12, rise = 0 } = {}) {
  // a magasabban fekvő perem fölött épp csak átível
  if (rise > height) up = Math.sqrt(2 * GRAVITY * (rise - height + 20));
  const x = e.x + e.dir * from,
    flight = (up + Math.sqrt(Math.max(0, up * up + 2 * GRAVITY * (height - rise)))) / GRAVITY;
  const vx = clamp((targetX - x) / flight, -320, 320);
  game.bombs.push({ x, y: e.y - height, vx, vy: -up, t: attack.fuse, foe: 1, from: e, attack });
}

// Hogyan csapódik be, ami nem bomba. (adatlap: a bomb támadás look mezője)
const BURSTS = {
  slag(b) {
    SFX.thud();
    hiss(0.2, 0.5, 900);
    light(b.x, b.y, 64, 0.16);
    spark(b.x, b.y, 26, '#ff9a3c', 120, 40);
    smoke(b.x, b.y - 4, 7, 1, [96, 80, 72]);
  },
  venom(b) {
    SFX.slam();
    hiss(0.16, 0.35, 700);
    spark(b.x, b.y, 24, '#a8e04a', 95, 40);
    smoke(b.x, b.y - 4, 5, -1, [84, 108, 52]);
  },
  ice(b) {
    SFX.clang();
    hiss(0.2, 0.3, 2600);
    spark(b.x, b.y, 26, '#dff4ff', 120, 40);
    smoke(b.x, b.y - 4, 6, 1, [170, 186, 200]);
  },
};

function burst(b) {
  if (BURSTS[b.attack.look]) {
    game.shake = Math.max(game.shake, 0.12);
    return BURSTS[b.attack.look](b);
  }
  SFX.boom();
  game.shake = 0.5;
  light(b.x, b.y, 150, 0.25);
  smoke(b.x, b.y - 6, 16, 1, [92, 84, 82]);
  smoke(b.x, b.y - 6, 16, -1, [92, 84, 82]);
  spark(b.x, b.y, 34, '#ffb24a', 150);
  spark(b.x, b.y, 16, '#5a4a48', 90, -20);
}

const HURT_BY = { slag: 'Az izzó salak elégetett.', venom: 'A méreg végzett veled.', ice: 'A jég agyonütött.' };

export function boom(b) {
  burst(b);
  const { damage, radius } = b.attack;
  const onPlayer = b.foe ? b.attack : b.attack.self; // a saját bombája gyengébben sebzi
  if (onPlayer && Math.hypot(game.player.x - b.x, game.player.y - 18 - b.y) < onPlayer.radius)
    hurt(onPlayer.damage, HURT_BY[b.attack.look] ?? 'A bomba téged is elért.', b.from ?? 'bomb');
  // az ellenfél bombája is mindenkit elér, csak azt nem, aki dobta
  for (const e of [...game.entities]) {
    if (e === b.from) continue;
    const d = Math.sign(e.x - b.x) || 1,
      isNear = Math.hypot(e.x - b.x, e.y - 16 - b.y) < radius;
    if (isNear && isFoe(e.k) && e.st !== 'dead') hitEnemy(e, damage, d, 'bomb');
    if (isNear && isInnocent(e)) hitInnocent(e, damage, d, b.from);
    if (e.k === 'W' && e.closed && !b.foe && Math.hypot(e.x - b.x, e.y - 20 - b.y) < radius + 2) {
      e.closed = false;
      spark(e.x, e.y - 24, 40, '#8a776c', 110);
    }
  }
}
