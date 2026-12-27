// Korom fegyverei: felvétel, váltás, lőszer, fejlesztés.
import { AMMO_PICKUP, FIRST_GUN, GUNS, GUN_PICKUPS, PART_PICKUPS } from '../../content/items/weapons.js';
import { SFX } from '../../content/sounds/effects.js';
import { cheat } from '../core/cheats.js';
import { WEAPONS } from '../core/characters.js';
import { game } from '../core/state.js';
import { inHand, topLevel } from '../core/weapons.js';
import { hud, say } from '../ui/hud.js';

const KINDS = Object.keys(GUNS);

export const isGunPickup = (code) => code in GUN_PICKUPS || code === AMMO_PICKUP || code in PART_PICKUPS;

/* ---------- fokozatok ---------- */

export function upgradeGun(kind) {
  if (game.gunLevels[kind] >= topLevel(kind)) {
    say('A puskádon már nincs mit javítani.', 2.5);
    return false;
  }
  const level = ++game.gunLevels[kind];
  SFX.pick();
  SFX.clang();
  if (game.gun === kind) draw(kind);
  hud();
  say(
    game.guns[kind]
      ? `Fegyveralkatrész. ${level}. fokozatú lett a puskád: nagyobbat üt, és gyorsabban tölt.`
      : 'Fegyveralkatrész. Egy lefűrészelt puskába való.',
    4.5,
  );
  return true;
}

/* ---------- lőszer ---------- */

// null: nem fogy
export const ammoOf = (kind) => (WEAPONS[kind].magazine ? game.ammo[kind] : null);
const isEmpty = (kind) => ammoOf(kind) === 0;

const load = (kind) => {
  const { magazine, carry } = WEAPONS[kind];
  if (magazine) game.ammo[kind] = Math.min(carry, (game.ammo[kind] || 0) + magazine);
};

/* ---------- felvétel, váltás ---------- */

export function pickUpGun(e) {
  if (e.k in PART_PICKUPS) {
    if (e.seen) return;
    if (upgradeGun(PART_PICKUPS[e.k])) e.done = 1;
    e.seen = 1;
    return;
  }
  if (e.k === AMMO_PICKUP) return pickUpAmmo(e);
  const kind = GUN_PICKUPS[e.k],
    { name, hint } = GUNS[kind];
  const isNew = !game.guns[kind];
  if (!isNew && !(ammoOf(kind) < WEAPONS[kind].carry && ammoOf(kind) !== null)) {
    if (!e.seen) say(ammoOf(kind) === null ? `${name}: ilyened már van.` : `${name}: több lőszert nem bírsz el.`, 2);
    e.seen = 1;
    return;
  }
  e.done = 1;
  load(kind);
  SFX.pick();
  if (isNew) {
    game.guns[kind] = true;
    draw(kind);
    say(`${name}. ${hint}`, 4);
  } else {
    hud();
    say(`Lőszer: ${name.toLowerCase()}, ${game.ammo[kind]} lövés.`, 2.5);
  }
}

// amelyik nála van, és fogy a lőszere
const thirsty = () => KINDS.filter((kind) => game.guns[kind] && ammoOf(kind) !== null);
export const usesAmmo = () => thirsty().length > 0;

// Egy doboz mindegyikbe tesz egy tárnyit.
function pickUpAmmo(e) {
  const kinds = thirsty().filter((kind) => ammoOf(kind) < WEAPONS[kind].carry);
  if (!kinds.length) {
    if (!e.seen) say(usesAmmo() ? 'Több lőszert nem bírsz el.' : 'Lőszer, de nincs fegyvered, amelyikbe való.', 2.5);
    e.seen = 1;
    return;
  }
  e.done = 1;
  kinds.forEach(load);
  SFX.pick();
  hud();
  say(`Lőszer: ${kinds.map((kind) => `${GUNS[kind].name.toLowerCase()} ${game.ammo[kind]}`).join(', ')}.`, 3);
}

// előveszi; közben egy pillanatig nem tud lőni
function draw(kind) {
  const p = game.player;
  hold(kind);
  p.cd = Math.max(p.cd, 0.25);
  p.sg = 9;
  p.swap = 1;
  SFX.draw();
  hud();
}

function hold(kind) {
  game.gun = kind;
  if (game.player) Object.assign(game.player, inHand());
}

export function nextGun() {
  const from = KINDS.indexOf(game.gun);
  const next = KINDS.map((_, i) => KINDS[(from + 1 + i) % KINDS.length]).find((k) => game.guns[k] && !isEmpty(k));
  if (!next || next === game.gun) return say('Nincs másik fegyvered.', 1.5);
  draw(next);
  say(`${GUNS[next].name}. ${GUNS[next].hint}`, 2);
}

// Egy lövés ára. Az utolsó után a legjobb fegyvert veszi elő, ami nem fogy.
export function spendRound() {
  if (ammoOf(game.gun) === null || cheat.ammo) return;
  game.ammo[game.gun]--;
  if (!isEmpty(game.gun)) return hud();
  const { name } = GUNS[game.gun];
  draw(KINDS.filter((kind) => game.guns[kind] && ammoOf(kind) === null).at(-1));
  game.player.cd = 0.45;
  say(`${name}: kifogyott a lőszer.`, 2.5);
}

/* ---------- mentés ---------- */

export const packGuns = () => ({
  gun: game.gun,
  guns: { ...game.guns },
  levels: { ...game.gunLevels },
  ammo: { ...game.ammo },
});

// minden fegyver, a legjobb fokozaton, tele tárral
export const takeAllGuns = () =>
  unpackGuns({
    gun: game.gun === FIRST_GUN ? 'shotgun' : game.gun,
    guns: Object.fromEntries(KINDS.map((kind) => [kind, true])),
    levels: Object.fromEntries(KINDS.map((kind) => [kind, topLevel(kind)])),
    ammo: Object.fromEntries(KINDS.map((kind) => [kind, 999])),
  });

// hiányzó vagy hibás mentésnél csak a pisztoly van nála
export function unpackGuns(saved) {
  for (const kind of KINDS) {
    game.guns[kind] = kind === FIRST_GUN || saved?.guns?.[kind] === true;
    game.gunLevels[kind] = Math.max(1, Math.min(topLevel(kind), saved?.levels?.[kind] | 0));
    if (WEAPONS[kind].magazine) game.ammo[kind] = Math.max(0, Math.min(WEAPONS[kind].carry, saved?.ammo?.[kind] | 0));
  }
  hold(game.guns[saved?.gun] && !isEmpty(saved.gun) ? saved.gun : FIRST_GUN);
}
