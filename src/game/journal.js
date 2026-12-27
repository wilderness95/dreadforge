// Játéknapló: termenként feljegyzi, mi történt a játékossal. Ebből látszik, hol túl nehéz vagy túl könnyű a pálya.
// Semmit nem küld sehová: a böngészőben marad (journal-store.js), és a journal/ lapja mutatja meg.
//
// Egy menet a pálya kezdetétől a kijáratig vagy az újrakezdésig tart; a Folytatás ugyanazt a menetet viszi tovább.
//   id, v    mikor kezdődött (ezredmásodperc); a napló változata
//   level    a pálya neve; map: a térkép ellenőrző összege, mert egy átírt pályára a régi adatok nem illenek
//   done     kijutott-e; end: ezzel ért ki: { hp, items, free, all }
//   grades   nehézség -> hány másodpercig játszotta
//   deaths   [{ x, y, by, lost }]: hol, mitől, és hány másodpercnyi utat kellett újrajárnia az utolsó lámpástól
//   rooms    "oszlop,sor" -> { t, in, … }: hány másodpercet volt ott, hányszor lépett be, és számlálók (count)
import { isCheating } from '../core/cheats.js';
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { trial } from '../world/levels.js';
import { mapSum } from '../world/map-sum.js';
import { JOURNAL_VERSION, readCurrent, readRuns, writeCurrent, writeRuns } from './journal-store.js';

const TOO_SHORT = 5; // másodperc: ennél rövidebb menetet nem őriz meg

let run = null,
  here = '', // melyik teremben jár
  since = 0; // az utolsó lámpás vagy újraéledés óta eltelt idő

const lengthOf = ({ grades }) => Object.values(grades).reduce((sum, t) => sum + t, 0);

export function startRun() {
  if (trial || isCheating()) return;
  writeRuns(readRuns().filter((old) => lengthOf(old) >= TOO_SHORT));
  run = {
    id: Date.now(),
    v: JOURNAL_VERSION,
    level: game.level.name,
    map: mapSum(game.level),
    done: false,
    grades: {},
    rooms: {},
    deaths: [],
  };
  here = '';
  since = 0;
}

// a Végtelen Akna nem kerül a naplóba
export function dropRun() {
  run = null;
}

// A Folytatás után. Ha a naplót közben törölték, új menet kezdődik.
export function resumeRun() {
  if (isCheating()) return;
  const last = run ?? readCurrent();
  const { name, was } = game.level;
  if (!last || last.done || ![name, was].includes(last.level) || last.map !== mapSum(game.level)) return startRun();
  run = last;
  here = '';
  since = 0;
}

export function finishRun() {
  if (!run) return;
  const captives = game.entities.filter((e) => e.k === 'M');
  run.done = true;
  run.end = {
    hp: game.player.hp,
    items: { ...game.items },
    free: captives.filter((e) => e.free).length,
    all: captives.length,
  };
  saveRun();
}

export function saveRun() {
  if (run && lengthOf(run) > 0) writeCurrent(run);
}

const room = () => (run.rooms[`${game.cam.rx},${game.cam.ry}`] ??= { t: 0, in: 0 });

// a játék minden lépésében
export function tickRun(dt) {
  if (!run) return;
  since += dt;
  run.grades[settings.difficulty] = (run.grades[settings.difficulty] ?? 0) + dt;
  const now = room();
  now.t += dt;
  const key = `${game.cam.rx},${game.cam.ry}`;
  if (key === here) return;
  here = key;
  now.in++;
  saveRun();
}

// Számláló a mostani teremben. what:
//   hurt   mitől -> mennyi életerő veszett el (ellenfél jele, vagy fall, spikes, bomb)
//   kills  ellenfél jele -> hány esett el
//   shots, hits   fegyver -> hány lövés, abból hány sebzett
//   got, used     tárgy -> hányat vett fel, hányat használt el
//   back   menu -> hányszor kérte magát vissza a lámpáshoz
export function count(what, kind, n = 1) {
  if (!run) return;
  const counters = (room()[what] ??= {});
  counters[kind] = (counters[kind] ?? 0) + n;
}

export function noteDeath(by) {
  if (!run) return;
  run.deaths.push({ x: Math.round(game.player.x), y: Math.round(game.player.y), by, lost: since });
  saveRun();
}

export function noteLamp() {
  since = 0;
  saveRun();
}

export function noteRespawn(isDead) {
  if (!isDead) count('back', 'menu');
  since = 0;
}

addEventListener('pagehide', saveRun);
