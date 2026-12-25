// Mentés a böngészőben: hol tart, mi van nála, és mivel érkezett az egyes pályákra.
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { packGuns, unpackGuns } from './guns.js';
import { carryLimit } from './inventory.js';
import { trial } from '../world/levels.js';

const KEY = 'hamuakna';

export const NEW_STATS = { t: 0, saved: 0, total: 0, deaths: 0, secrets: 0, secretsTotal: 0, killed: 0, debt: 0 };

const VERSION = 2;

// l: melyik pályán tart (0: nincs mit folytatni); kits[i]: ezzel érkezett az i. pályára
let saved = { v: VERSION, l: 0, kits: [] };

try {
  const old = JSON.parse(localStorage.getItem(KEY));
  // a régi mentésben csak az utolsó pálya állapota van
  if (old) saved = { v: VERSION, l: old.l | 0, kits: old.kits ?? Object.assign([], { [old.l | 0]: old }) };
  if (old && old.v !== VERSION) saved.kits = saved.kits.map(renew);
} catch {}

// A régi mentésekben a puska kezdettől megvolt; most a második pálya végén jár érte.
function renew(kit, level) {
  const shotgun = level >= 2;
  return kit && { ...kit, g: { gun: shotgun ? 'shotgun' : 'pistol', guns: { shotgun }, levels: {}, ammo: {} } };
}

const write = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {}
};

export const savedLevel = () => (trial ? 0 : saved.l);

// ameddig már eljutott; a nulladik pálya mindig nyitva van
export const reachedLevel = () => Math.max(0, saved.kits.length - 1);

export function store() {
  if (trial) return; // a próba nem írja felül a játékos mentését
  saved.l = game.levelIndex;
  saved.kits[game.levelIndex] = {
    s: { ...game.stats },
    i: { ...game.items },
    h: game.selected,
    g: packGuns(),
  };
  write();
}

// A történet végén nincs mit folytatni, de az elért pályák nyitva maradnak.
export function closeRun() {
  if (trial) return;
  saved.l = 0;
  write();
}

export function setItems(items = {}, selected = 'bomb') {
  for (const kind in game.items) game.items[kind] = clamp(items[kind] | 0, 0, carryLimit(kind));
  game.selected = selected in game.items ? selected : 'bomb';
}

// Visszaadja azt, amivel a pályára érkezett.
export function restore(level) {
  const kit = saved.kits[level] ?? {};
  game.stats = { ...NEW_STATS, ...kit.s };
  setItems({ bomb: kit.b | 0, ...kit.i }, kit.h); // a régi mentésekben csak a bombák száma van (b)
  unpackGuns(kit.g);
}

export function clearKit() {
  game.stats = { ...NEW_STATS };
  setItems();
  unpackGuns();
}
