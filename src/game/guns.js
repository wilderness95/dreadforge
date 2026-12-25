// Korom fegyverei: felvétel, váltás, lőszer.
import { AMMO_PICKUPS, GUNS, GUN_PICKUPS } from '../../content/items/weapons.js';
import { SFX } from '../../content/sounds/effects.js';
import { WEAPONS } from '../core/characters.js';
import { game } from '../core/state.js';
import { hud, say } from '../ui/hud.js';

const KINDS = Object.keys(GUNS);

export const isGunPickup = (code) => code in GUN_PICKUPS || code in AMMO_PICKUPS;

// null: nem fogy
export const ammoOf = (kind) => (WEAPONS[kind].magazine ? game.ammo[kind] : null);
const isEmpty = (kind) => ammoOf(kind) === 0;

const load = (kind) => {
  const { magazine, carry } = WEAPONS[kind];
  if (magazine) game.ammo[kind] = Math.min(carry, game.ammo[kind] + magazine);
};

export function pickUpGun(e) {
  const kind = GUN_PICKUPS[e.k] ?? AMMO_PICKUPS[e.k],
    { name, hint } = GUNS[kind];
  const isNew = e.k in GUN_PICKUPS && !game.guns[kind];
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
    say(`${name}. ${hint} T: fegyverváltás.`, 5);
  } else {
    hud();
    say(
      game.guns[kind] ? `Lőszer: ${name.toLowerCase()}, ${game.ammo[kind]} lövés.` : 'Gépfegyverbe való lőszer.',
      2.5,
    );
  }
}

// előveszi; közben egy pillanatig nem tud lőni
function draw(kind) {
  const p = game.player;
  game.gun = p.weapon = kind;
  p.cd = Math.max(p.cd, 0.25);
  p.sg = 9;
  p.swap = 1;
  SFX.draw();
  hud();
}

export function nextGun() {
  const from = KINDS.indexOf(game.gun);
  const next = KINDS.map((_, i) => KINDS[(from + 1 + i) % KINDS.length]).find((k) => game.guns[k] && !isEmpty(k));
  if (!next || next === game.gun) return say('Nincs másik fegyvered.', 1.5);
  draw(next);
  say(`${GUNS[next].name}. ${GUNS[next].hint}`, 2);
}

// Egy lövés ára. Az utolsó után a puskát veszi elő.
export function spendRound() {
  if (ammoOf(game.gun) === null) return;
  game.ammo[game.gun]--;
  if (!isEmpty(game.gun)) return hud();
  const { name } = GUNS[game.gun];
  draw('shotgun');
  game.player.cd = 0.45;
  say(`${name}: kifogyott a lőszer.`, 2.5);
}

/* ---------- mentés ---------- */
export const packGuns = () => ({ gun: game.gun, guns: { ...game.guns }, ammo: { ...game.ammo } });

// régi vagy hibás mentésnél a puska marad
export function unpackGuns(saved) {
  for (const kind of KINDS) {
    game.guns[kind] = kind === 'shotgun' || saved?.guns?.[kind] === true;
    if (WEAPONS[kind].magazine) game.ammo[kind] = Math.max(0, Math.min(WEAPONS[kind].carry, saved?.ammo?.[kind] | 0));
  }
  game.gun = game.guns[saved?.gun] && !isEmpty(saved.gun) ? saved.gun : 'shotgun';
}
