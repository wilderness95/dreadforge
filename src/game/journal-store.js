// A játéknapló tárolója. A játék írja (journal.js), a napló lapja olvassa (journal/). Minden a böngészőben marad.
const RUNS = 'hamuakna-naplo', // a lezárt menetek
  CURRENT = 'hamuakna-naplo-most', // ami épp folyik; külön, hogy gyakran menthető legyen
  MOST = 120; // ennyi menetet tart meg, utána a legrégebbit eldobja

export const JOURNAL_VERSION = 1;

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value, shorten));

// egy tizednél pontosabb idő csak a helyet foglalná
const shorten = (_, value) => (typeof value === 'number' ? Math.round(value * 10) / 10 : value);

const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

const isRun = (run) =>
  isObject(run) &&
  run.v === JOURNAL_VERSION &&
  Number.isFinite(run.id) &&
  typeof run.level === 'string' &&
  Array.isArray(run.deaths) &&
  isObject(run.grades) &&
  isObject(run.rooms) &&
  Object.values(run.rooms).every((room) => isObject(room) && Number.isFinite(room.t));

// Csak ami valóban menet; ha ugyanaz kétszer van meg, a későbbi marad. Időrendben.
export function tidyRuns(list) {
  const byId = new Map((Array.isArray(list) ? list : []).filter(isRun).map((run) => [run.id, run]));
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export const readCurrent = () => tidyRuns([read(CURRENT)])[0] ?? null;
export const readRuns = () => tidyRuns([...(read(RUNS) ?? []), read(CURRENT)]);

export function writeCurrent(run) {
  try {
    write(CURRENT, run);
  } catch {}
}

export function writeRuns(list) {
  for (let keep = MOST; keep >= 1; keep = Math.floor(keep / 2))
    try {
      return write(RUNS, tidyRuns(list).slice(-keep));
    } catch {} // betelt a böngésző tárolója: a régebbi fele megy
}

export function clearJournal() {
  localStorage.removeItem(RUNS);
  localStorage.removeItem(CURRENT);
}
