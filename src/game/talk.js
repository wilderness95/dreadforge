// Beszélgetés egy szabad túlélővel. Soronként halad (E, szóköz, Enter); elindulva vagy találatra megszakad.
// A végén ajándékot ad, ha van. Aki lelőtt valakit, azzal nem állnak szóba, amíg ki nem szabadít néhány rabot.
import { GUN_PICKUPS, AMMO_PICKUPS } from '../../content/items/weapons.js';
import { ITEMS } from '../../content/items/index.js';
import { KEY_GIFTS, LOCKS } from '../../content/levels/locks.js';
import { anim } from '../animation/animator.js';
import { game } from '../core/state.js';
import { pickUpGun, upgradeGun } from './guns.js';
import { addItem, carryLimit } from './inventory.js';
import { addKey } from './keys.js';
import { say } from '../ui/hud.js';
import { keys, take } from '../ui/input.js';
import { hideTalk, showTalk } from '../ui/talk.js';

const signOf = (table, kind) => Object.keys(table).find((sign) => table[sign] === kind);

// Mit adhat: egy tárgy, egy kulcs, egy fegyver, vagy lőszer. Igaz, ha át tudta adni.
const GIVE = {
  ...Object.fromEntries(Object.entries(KEY_GIFTS).map(([gift, lock]) => [gift, () => giveKey(lock)])),
  part: () => upgradeGun('shotgun'),
  machinegun: () => giveGun({ k: signOf(GUN_PICKUPS, 'machinegun') }),
  ammo: () => giveGun({ k: signOf(AMMO_PICKUPS, 'machinegun') }),
};

function giveKey(lock) {
  addKey(lock);
  say(`Kaptál egy ${LOCKS[lock].name}kulcsot.`, 3);
  return true;
}

function giveGun(pickup) {
  pickUpGun(pickup);
  return Boolean(pickup.done);
}

function giveItem(kind) {
  if (game.items[kind] >= carryLimit(kind)) {
    say(`${ITEMS[kind].name}: többet nem bírsz el. Gyere vissza érte!`, 3);
    return false;
  }
  addItem(kind);
  say(`Ezt kaptad: ${ITEMS[kind].name.toLowerCase()}. ${ITEMS[kind].hint}`, 4.5);
  return true;
}

const people = (n) => (n === 1 ? 'még egy embert' : `még ${n} embert`);

function linesOf(e) {
  const { debt } = game.stats;
  if (e.hurt) return ['Rám lőttél! Menj innen!'];
  if (debt)
    return [
      'Ne gyere közelebb! Tudom, hogy lelőttél egyet közülünk.',
      `Hozz ki a láncról ${people(debt)}, aztán beszélhetünk.`,
    ];
  if (e.met) return [e.again ?? (e.gift ? 'Tessék, eltettem neked.' : 'Menj, Korom! Rajtad múlik mindenki.')];
  return e.lines;
}

export function startTalk(e) {
  const p = game.player;
  p.st = 'talk';
  p.vx = 0;
  p.crouch = false;
  e.dir = Math.sign(p.x - e.x) || 1;
  e.offer = 0;
  e.shout = null;
  game.talk = { who: e, lines: linesOf(e), i: 0, friendly: !e.hurt && !game.stats.debt };
  showLine();
}

function showLine() {
  const { who, lines, i } = game.talk;
  showTalk(who.name, lines[i], i < lines.length - 1);
}

export function endTalk() {
  const { talk, player } = game;
  if (!talk) return;
  game.talk = null;
  hideTalk();
  keys.fire = 0; // a továbblépésre lenyomott szóköz ne süsse el a fegyvert
  player.cd = Math.max(player.cd, 0.25);
  if (player.st === 'talk') player.st = 'free';
}

// Végighallgatta: jöhet az ajándék.
function finishTalk() {
  const { who, friendly } = game.talk;
  endTalk();
  if (!friendly) return;
  who.met = true;
  if (!who.gift) return;
  const given = (GIVE[who.gift] ?? (ITEMS[who.gift] && (() => giveItem(who.gift))))?.();
  if (!given) return;
  who.offer = 0.9;
  who.gave = who.gift;
  who.gift = null;
}

export function updateTalk(dt) {
  const p = game.player,
    { talk } = game;
  if (!talk || talk.who.dead) return endTalk();
  const next = ['use', 'fire', 'up'].map(take).some(Boolean),
    leaves = ['left', 'right', 'down', 'cover', 'melee', 'back', 'item'].map(take).some(Boolean);
  p.vx = 0;
  p.dir = Math.sign(talk.who.x - p.x) || p.dir;
  if (leaves) endTalk();
  else if (next && ++talk.i >= talk.lines.length) finishTalk();
  else if (next) showLine();
  anim(p, 'idle', dt);
}
