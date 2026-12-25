// Az editor közös állapota, a változások értesítése és a visszavonás.
export const editor = {
  file: null, // a nyitott pálya fájlneve; null: még nem volt mentve
  version: null, // amit a szerver a legutóbbi betöltéskor, mentéskor adott
  index: 0, // hányadik a játékban
  level: null, // a szerkesztett pálya (level/file.js). Nem módosul, minden változás új példány
  saved: null, // ami a lemezen van

  tool: 'select',
  item: { kind: 'cell', sign: '#' }, // amit az ecset letesz; kind: cell | prop | room | clip
  selection: { ids: new Set(), element: null, area: null }, // díszek, egy elem { c, r }, terület { c0, r0, c1, r1 }
  room: { rx: 0, ry: 0 }, // a terem, amelyre a mutató utoljára kattintott
  pointer: null, // a mutató helye a pályán
  show: { light: false, grid: true, signs: false, links: true, problems: true },
  problems: [],
};

const listeners = {};
export const on = (name, listener) => (listeners[name] ??= []).push(listener);
export const emit = (name, data) => listeners[name]?.forEach((listener) => listener(data));

/* ---------- a pálya módosítása, visszavonás ---------- */

const LIMIT = 300;
let past = [],
  future = [],
  lastKey = null;

// Azonos key-jel jövő változások egyetlen visszavonható lépéssé olvadnak (egy ecsetvonás, egy csúszka húzása).
export function change(level, key = null) {
  if (level === editor.level) return;
  if (key === null || key !== lastKey) {
    past.push(editor.level);
    if (past.length > LIMIT) past.shift();
  }
  lastKey = key;
  future = [];
  editor.level = level;
  emit('level');
}

export const endStroke = () => (lastKey = null);

function travel(from, to) {
  if (!from.length) return;
  to.push(editor.level);
  editor.level = from.pop();
  lastKey = null;
  const ids = new Set(editor.level.props.map((p) => p.id));
  select({ ...editor.selection, ids: new Set([...editor.selection.ids].filter((id) => ids.has(id))) });
  emit('level');
}
export const undo = () => travel(past, future);
export const redo = () => travel(future, past);
export const canUndo = () => past.length > 0;
export const canRedo = () => future.length > 0;
export const isDirty = () => editor.level !== editor.saved;

export function openLevel({ file, version, index, level, saved = level }) {
  Object.assign(editor, { file, version, index, level, saved, room: { rx: 0, ry: 0 } });
  past = [];
  future = [];
  lastKey = null;
  select({});
  emit('open');
  emit('level');
}

export function markSaved({ file = editor.file, version, level = editor.level, index = editor.index }) {
  Object.assign(editor, { file, version, index, saved: level });
  emit('saved');
}

/* ---------- eszköz, kijelölés, nézet ---------- */

export function select({ ids = new Set(), element = null, area = null }) {
  editor.selection = { ids, element, area };
  emit('selection');
}

export function setTool(id) {
  if (editor.tool === id) return;
  editor.tool = id;
  emit('tool');
}

export function setItem(item) {
  editor.item = item;
  emit('item');
}

export function toggleShow(key) {
  editor.show[key] = !editor.show[key];
  emit('show', key);
}

export function setRoom(rx, ry) {
  if (editor.room.rx === rx && editor.room.ry === ry) return;
  editor.room = { rx, ry };
  emit('room');
}
