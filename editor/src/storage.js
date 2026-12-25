// Hol vannak a pályák. Az editor saját szerverével (npm run editor) a content/levels mappába ment; ha csak egy sima
// webszerverről nyitják meg, akkor letölti a fájlt, amit kézzel kell a helyére tenni.
import { levelText, readLevel, toGameLevel } from './level/file.js';
import { fileNameFor, readOrder } from './level/index-file.js';

const FOLDER = new URL('../../content/levels/', import.meta.url);

export let canSave = false;

async function call(name, data) {
  const response = await fetch('/api/' + name, {
    ...(data && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }),
  });
  const answer = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
  if (!response.ok) throw Object.assign(new Error(answer.error), { status: response.status });
  return answer;
}

// { order: a játékban lévő pályák fájljai, drafts: a többi }
export async function listLevels() {
  try {
    const list = await call('levels');
    if (!Array.isArray(list.order)) throw new Error('nem a szerkesztő szervere');
    canSave = true;
    return list;
  } catch {
    canSave = false;
    const text = await (await fetch(new URL('index.js', FOLDER), { cache: 'no-store' })).text();
    const order = readOrder(text);
    return { order, drafts: [], names: Object.fromEntries(order.map((file) => [file, file])), themes: {} };
  }
}

export async function loadLevel(file) {
  const { version = null } = canSave ? await call('version?file=' + encodeURIComponent(file)) : {};
  // a cím végén változó szám kell, különben a böngésző a régi modult adná vissza
  const url = new URL(file + '?v=' + Date.now(), FOLDER);
  const [module, text] = await Promise.all([import(url), fetch(url).then((response) => response.text())]);
  return { version, level: readLevel(module.default), hasOwnComments: hasOwnComments(text) };
}

// Van-e benne kézzel írt megjegyzés, amit az editor mentéskor nem tud megtartani.
function hasOwnComments(text) {
  const known = new Set(
    levelText({ ...readLevel({ map: 'N', props: [{}], bareRooms: ['0,0'], caveRooms: ['0,0'] }) })
      .match(/^\s*\/\/.*$/gm)
      .map((l) => l.trim()),
  );
  return text.split('\n').some((line) => /^\s*(\/\/|\/\*)/.test(line) && !known.has(line.trim()));
}

export async function saveLevel(file, level, version, force = false) {
  if (canSave) return call('save', { file, level: toGameLevel(level), version, force });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([levelText(level)], { type: 'text/javascript' }));
  link.download = file;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  return { version: null, downloaded: true };
}

export const saveOrder = (order) => call('order', { order });
export const deleteLevel = (file) => call('delete', { file });

export async function newFileName(name) {
  const { order, drafts } = await listLevels();
  return fileNameFor(name, [...order, ...drafts]);
}

/* ---------- mentetlen munka, ha bezárul a lap ---------- */

const draftKey = (file) => 'hamuakna-editor:' + (file ?? 'uj');

export function keepDraft(file, level) {
  try {
    localStorage.setItem(draftKey(file), JSON.stringify({ time: Date.now(), level: toGameLevel(level) }));
  } catch {} // tele a tároló: a fájlba mentés ettől még működik
}
export const dropDraft = (file) => localStorage.removeItem(draftKey(file));
export function readDraft(file) {
  try {
    const { time, level } = JSON.parse(localStorage.getItem(draftKey(file)));
    return { time, level: readLevel(level) };
  } catch {
    return null;
  }
}
