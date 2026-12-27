// Mentés a böngészőben: hol tart, mi van nála, és mivel érkezett az egyes pályákra.
import { isCheating } from '../core/cheats.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { packGuns, unpackGuns } from './guns.js';
import { carryLimit } from './inventory.js';
import { takeProgress } from './progress.js';
import { trial } from '../world/levels.js';

const KEY = 'hamuakna';

export const NEW_STATS = { t: 0, saved: 0, total: 0, deaths: 0, secrets: 0, secretsTotal: 0, killed: 0, debt: 0 };

const VERSION = 2;

// l: melyik pályán tart (0: nincs mit folytatni); kits[i]: ezzel érkezett az i. pályára
// lamp: { kit, world }: a legutóbbi lámpásnál mi volt nála, és hogy állt a pálya (progress.js)
// best[i]: a legjobb eredménye az i. pályán (grade.js)
let saved;

// a főmenüben csalás után is: onnan az folytatódik, ami előtte volt
export function reload() {
  saved = { v: VERSION, l: 0, kits: [], best: [] };
  try {
    unpackSave(JSON.parse(localStorage.getItem(KEY)));
  } catch {}
}

function unpackSave(old) {
  // a régi mentésben csak az utolsó pálya állapota van
  if (old) {
    const l = old.l | 0;
    saved = { v: VERSION, l, kits: old.kits ?? Object.assign([], { [l]: old }), best: old.best ?? [] };
  }
  if (old?.v === VERSION && old.lamp) saved.lamp = old.lamp;
  if (old && old.v !== VERSION) saved.kits = saved.kits.map(renew);
}

reload();

// A régi mentésekben a puska kezdettől megvolt; most a második pálya végén jár érte.
function renew(kit, level) {
  const shotgun = level >= 2;
  return kit && { ...kit, g: { gun: shotgun ? 'shotgun' : 'pistol', guns: { shotgun }, levels: {}, ammo: {} } };
}

// csalás közben csak a memóriában halad
const write = () => {
  if (isCheating()) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {}
};

// amit folytatni lehet; az első pályát csak akkor, ha már lámpást is gyújtott rajta
export const canContinue = () => !trial && (saved.l > 0 || !!saved.lamp);
export const savedLevel = () => (trial ? 0 : saved.l);

// ameddig már eljutott; a nulladik pálya mindig nyitva van
export const reachedLevel = () => Math.max(0, saved.kits.length - 1);

const packKit = () => ({ s: { ...game.stats }, i: { ...game.items }, h: game.selected, g: packGuns() });

// A pálya elején: ezzel érkezett.
export function store() {
  if (trial) return; // a próba nem írja felül a játékos mentését
  saved.l = game.levelIndex;
  saved.kits[game.levelIndex] = packKit();
  delete saved.lamp;
  write();
}

// A pálya végén, még az értékelés alatt: ha itt bezárja a böngészőt, a következő pályán folytathatja.
export function storeArrival(level, stats) {
  if (trial) return;
  saved.l = level;
  saved.kits[level] = { ...packKit(), s: { ...stats } };
  delete saved.lamp;
  write();
}

// Egy lámpásnál.
export function storeLamp() {
  if (trial) return;
  saved.lamp = { kit: packKit(), world: takeProgress() };
  write();
}

export const savedLamp = () => saved.lamp;

// ezzel az összesítéssel érkezett a mostani pályára
export const startStats = () => ({ ...NEW_STATS, ...(!trial && saved.kits[game.levelIndex]?.s) });

export const bestOf = (level) => (trial ? undefined : saved.best[level]);

// A jobb pontszám és a rövidebb idő külön-külön marad meg.
export function storeBest({ score, t, streak }) {
  if (trial || isCheating()) return;
  const old = bestOf(game.levelIndex);
  saved.best[game.levelIndex] = {
    score: Math.max(score, old?.score ?? 0),
    t: Math.min(t, old?.t ?? t),
    streak: Math.max(streak, old?.streak ?? 0),
  };
  write();
}

// A történet végén nincs mit folytatni, de az elért pályák nyitva maradnak.
export function closeRun() {
  if (trial) return;
  saved.l = 0;
  delete saved.lamp;
  write();
}

export function setItems(items = {}, selected = 'bomb') {
  for (const kind in game.items) game.items[kind] = clamp(items[kind] | 0, 0, carryLimit(kind));
  game.selected = selected in game.items ? selected : 'bomb';
}

// minden tárgyból annyi, amennyit elbír
export const fillItems = () =>
  setItems(Object.fromEntries(Object.keys(game.items).map((kind) => [kind, 999])), game.selected);

// Visszaadja azt, amivel a pályára érkezett.
export const restore = (level) => unpackKit(saved.kits[level]);

export function unpackKit(kit = {}) {
  game.stats = { ...NEW_STATS, ...kit.s };
  setItems({ bomb: kit.b | 0, ...kit.i }, kit.h); // a régi mentésekben csak a bombák száma van (b)
  unpackGuns(kit.g);
}

export function clearKit() {
  game.stats = { ...NEW_STATS };
  setItems();
  unpackGuns();
}
