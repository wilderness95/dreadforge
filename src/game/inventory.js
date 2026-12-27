// A táska: felvétel, választás, használat.
import { ITEMS, PICKUPS } from '../../content/items/index.js';
import { SFX } from '../../content/sounds/effects.js';
import { cheat } from '../core/cheats.js';
import { CHARACTERS } from '../core/characters.js';
import { maxHp } from '../core/health.js';
import { TILE } from '../core/constants.js';
import { difficulty } from '../core/difficulty.js';
import { game } from '../core/state.js';
import { launchDrone } from './drone.js';
import { count } from './journal.js';
import { dustPuff, light } from './particles.js';
import { hud, say } from '../ui/hud.js';
import { isGround, liftAt, solid, solidP } from '../world/grid.js';

const KINDS = Object.keys(ITEMS);

export const carryLimit = (kind) => (kind === 'bomb' ? CHARACTERS.hero.bomb.carry : ITEMS[kind].carry);

/* ---------- felvétel, választás ---------- */

// Ha a kiválasztott tárgy elfogyott, az új kerül a helyére: harc közben nem cseréli ki, amit a kezedbe vettél.
export function addItem(kind, amount = 1) {
  const { items } = game;
  if (!items[game.selected]) game.selected = kind;
  const had = items[kind];
  items[kind] = Math.min(carryLimit(kind), had + amount);
  count('got', kind, items[kind] - had);
  SFX.pick();
  hud();
}

// rálépett egy földön heverő tárgyra
export function pickUp(e) {
  const kind = PICKUPS[e.k];
  if (game.items[kind] >= carryLimit(kind)) {
    if (!e.seen) say(`${ITEMS[kind].name}: többet nem bírsz el.`, 2);
    e.seen = 1;
    return;
  }
  e.done = 1;
  addItem(kind);
  say(`${ITEMS[kind].name}. ${ITEMS[kind].hint}`, 4.5);
}

export function selectItem(kind) {
  if (!ITEMS[kind]) return;
  if (!game.items[kind]) return say(ITEMS[kind].none, 1.5);
  game.selected = kind;
  hud();
  say(`${ITEMS[kind].name}. ${ITEMS[kind].hint}`, 2);
}

export const selectSlot = (number) => selectItem(KINDS[number - 1]);

export function selectNext() {
  const from = KINDS.indexOf(game.selected);
  const next = KINDS.map((_, i) => KINDS[(from + 1 + i) % KINDS.length]).find((kind) => game.items[kind]);
  if (next) selectItem(next);
  else say('Üres a táskád.', 1.5);
}

/* ---------- használat ---------- */

export function spend(kind) {
  if (!cheat.ammo) game.items[kind]--;
  count('used', kind);
  hud();
}

// Csak szilárd talajon, szabad kézzel hívható (player.js).
export function useItem() {
  const kind = game.selected;
  if (KINDS.every((k) => !game.items[k])) return say('Üres a táskád.', 1.5);
  if (!game.items[kind]) return say(ITEMS[kind].none, 2);
  USE[kind]();
}

const USE = {
  bomb() {
    const p = game.player;
    spend('bomb');
    p.tos = 0.36;
    p.thr = 0.15; // ekkor hagyja el a kezét
    p.thd = p.dir;
  },
  potion() {
    const p = game.player,
      max = maxHp();
    if (p.hp >= max) return say('Nem vagy megsebesülve.', 1.5);
    busy('drink', ITEMS.potion.time, () => {
      p.hp = Math.min(max, p.hp + ITEMS.potion.heal + difficulty().heal);
      SFX.drink();
      light(p.x, p.y - 26, 60, 0.2);
      spend('potion');
    });
  },
  levitator() {
    const lift = planLevitator();
    if (!lift) return say('Itt nincs hova emelkednie.', 2);
    busy('act', ITEMS.levitator.time, () => {
      game.entities.push(lift);
      SFX.gate();
      dustPuff(lift.x + 12, lift.y, 4);
      spend('levitator');
    });
  },
  drone() {
    spend('drone');
    launchDrone();
  },
  glider() {
    const p = game.player,
      { height, time, attack } = ITEMS.glider;
    if (solidP(p.x + p.dir * 14, p.y - height)) return say('Itt nincs előtte hely.', 1.5);
    busy('act', 0.3, () => {
      spend('glider');
      const place = { x: p.x + p.dir * 10, y: p.y - height };
      game.bombs.push({ ...place, dir: p.dir, vx: p.dir * 20, vy: 0, t: time, hum: 0, glides: true, attack });
      SFX.gate();
    });
  },
};

// Leköti a kezét egy időre, a végén történik meg a hatás. Ha közben elesik, a tárgy megmarad.
export function busy(clip, time, effect) {
  const p = game.player;
  p.st = 'act';
  p.clip = clip;
  p.t = time;
  p.fn = effect;
}

/* ---------- lebegtető: hordozható, egy csempe széles felvonó ---------- */

function planLevitator() {
  const { x, y } = game.player,
    c = Math.floor(x / TILE),
    r = Math.round(y / TILE);
  if (!solid(c, r) || liftAt(x, y)) return null;
  const isFree = (row) => !solid(c, row);
  // az állomások három csemperől három csempére követik egymást, mint a padlók; felül legyen hely Koromnak
  const stops = [r];
  let top = r;
  while (top > 3 && [1, 2, 3, 4, 5].every((i) => isFree(top - i))) stops.unshift((top -= 3));
  if (stops.length < 2) return null;
  return { k: 'E', own: true, w: TILE, x: c * TILE, y: r * TILE, stops, i: stops.length - 1, t: 0 };
}

export function takeLevitator(lift) {
  const p = game.player;
  if (!isGround(p.x, p.y)) return say('Innen lezuhannál. Állj szilárd talajra, úgy vedd fel!', 2.5);
  if (game.items.levitator >= carryLimit('levitator')) return say('Többet nem bírsz el.', 2);
  busy('act', ITEMS.levitator.time, () => {
    game.entities = game.entities.filter((e) => e !== lift);
    addItem('levitator');
  });
}
