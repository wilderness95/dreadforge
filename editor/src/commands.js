// Parancsok és gyorsbillentyűik. Új parancs: egy bejegyzés ide; a súgó magától kiírja.
//   key    KeyboardEvent.code, előtte Ctrl+ és Shift+ (Macen a ⌘ is jó)
//   hold   true: nyomva tartva ismétlődik
import { dialog, h, toast } from './dom.js';
import { manageLevels, newLevel, save } from './files.js';
import {
  addProp,
  clearArea,
  colsOf,
  copyArea,
  removeProps,
  rowsOf,
  setCells,
  signAt,
  updateProps,
} from './level/edit.js';
import { newId } from './level/file.js';
import { change, editor, redo, select, setItem, setTool, toggleShow, undo } from './state.js';
import { TOOLS } from './tools/index.js';
import { isTrial, startTrial, stopTrial } from './trial.js';
import { fitLevel, holdSpace, zoomNow, zoomTo } from './view/map-view.js';

const CLIP = 'hamuakna-editor-vagolap';

/* ---------- kijelölés műveletei ---------- */

export function deleteSelection(sign = '.') {
  const { ids, element, area } = editor.selection;
  let { level } = editor;
  if (ids.size) level = removeProps(level, ids);
  if (element) level = setCells(level, [[element.c, element.r, '.']]);
  if (area) level = clearArea(level, area, sign);
  change(level);
  if (!area) select({});
}

// A vágólap a böngésző tárolójában van, így pályák és ablakok között is átvihető.
export function copySelection() {
  const { ids, element, area } = editor.selection,
    { level } = editor;
  let clip;
  if (area) clip = copyArea(level, area);
  else if (element) {
    const { c, r } = element;
    clip = { w: 1, h: 1, props: [], cells: [[0, 0, signAt(level, c, r), level.lines[c + ',' + r]]] };
  } else if (ids.size) clip = { props: level.props.filter((p) => ids.has(p.id)).map(({ id, ...p }) => p) };
  else return false;
  localStorage.setItem(CLIP, JSON.stringify(clip));
  return true;
}

export function paste() {
  let clip;
  try {
    clip = JSON.parse(localStorage.getItem(CLIP));
  } catch {}
  if (!clip) return toast('Üres a vágólap.');
  if (clip.cells) {
    setItem({ kind: 'clip', clip });
    return setTool('brush');
  }
  // díszek: a mutatóhoz kerülnek, vagy kicsit arrébb
  const [first] = clip.props,
    { pointer } = editor,
    dx = pointer ? Math.round(pointer.x - first.x) : 12,
    dy = pointer ? Math.round(pointer.y - first.y) : 0;
  addCopies(clip.props, dx, dy);
}

function addCopies(props, dx, dy) {
  let { level } = editor;
  const ids = new Set();
  for (const p of props) {
    const id = newId();
    ids.add(id);
    level = addProp(level, { ...p, id, x: p.x + dx, y: p.y + dy });
  }
  change(level);
  select({ ids });
}

export const duplicateProps = () =>
  addCopies(
    editor.level.props.filter((p) => editor.selection.ids.has(p.id)),
    14,
    0,
  );

function nudge(dx, dy, isBig) {
  const { ids } = editor.selection,
    step = isBig ? 24 : 1;
  if (ids.size)
    change(
      updateProps(editor.level, ids, (p) => ({ x: p.x + dx * step, y: p.y + dy * step })),
      'nudge',
    );
}

const selectAll = () => select({ area: { c0: 0, r0: 0, c1: colsOf(editor.level) - 1, r1: rowsOf(editor.level) - 1 } });

/* ---------- jegyzék ---------- */

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export const COMMANDS = [
  { name: 'Mentés', key: 'Ctrl+KeyS', run: save },
  { name: 'Kipróbálom', key: 'F2', run: () => (isTrial() ? stopTrial() : startTrial()) },
  { name: 'Visszavonás', key: 'Ctrl+KeyZ', hold: true, run: undo },
  { name: 'Újra', key: 'Ctrl+KeyY', hold: true, run: redo },
  { name: 'Újra', key: 'Ctrl+Shift+KeyZ', hold: true, run: redo, quiet: true },
  { name: 'Másolás', key: 'Ctrl+KeyC', run: () => copySelection() && toast('A vágólapon. Beillesztés: Ctrl+V') },
  { name: 'Kivágás', key: 'Ctrl+KeyX', run: () => copySelection() && deleteSelection() },
  { name: 'Beillesztés', key: 'Ctrl+KeyV', run: paste },
  { name: 'Minden kijelölése', key: 'Ctrl+KeyA', run: selectAll },
  { name: 'Még egy a kijelölt díszből', key: 'Ctrl+KeyD', run: duplicateProps },
  { name: 'Törlés', key: 'Delete', run: () => deleteSelection() },
  { name: 'Törlés', key: 'Backspace', run: () => deleteSelection(), quiet: true },
  { name: 'A kijelölt terület feltöltése kővel', key: 'Shift+Delete', run: () => deleteSelection('#') },
  { name: 'Kijelölés megszüntetése', key: 'Escape', run: cancel },
  { name: 'Az egész pálya a képernyőre', key: 'Digit0', run: fitLevel },
  { name: 'Nagyítás', key: 'NumpadAdd', hold: true, run: () => zoomTo(zoomNow() * 1.25) },
  { name: 'Kicsinyítés', key: 'NumpadSubtract', hold: true, run: () => zoomTo(zoomNow() / 1.25) },
  { name: 'Világosítás', key: 'KeyL', run: () => toggleShow('light') },
  { name: 'Rács', key: 'KeyG', run: () => toggleShow('grid') },
  { name: 'Az elemek neve', key: 'KeyN', run: () => toggleShow('signs') },
  { name: 'Mi mit nyit', key: 'KeyK', run: () => toggleShow('links') },
  { name: 'Új pálya', key: 'Ctrl+Shift+KeyN', run: newLevel, quiet: true },
  { name: 'A játék pályái', key: 'Ctrl+Shift+KeyL', run: manageLevels, quiet: true },
  { name: 'Súgó', key: 'F1', run: help },
  ...TOOLS.map(({ id, name, key }) => ({ name, key, run: () => setTool(id), isTool: true })),
];

function cancel() {
  if (editor.item.kind === 'clip') setItem({ kind: 'cell', sign: '#' });
  if (editor.tool !== 'select') setTool('select');
  select({});
}

export const keyName = (key = '') =>
  key
    .replace(/Key|Digit/, '')
    .replace('NumpadAdd', 'Num +')
    .replace('NumpadSubtract', 'Num −')
    .replace('Delete', 'Del')
    .replace('Escape', 'Esc');

export function help() {
  const rows = (list) => list.flatMap(({ name, key }) => [h('dt', {}, keyName(key)), h('dd', {}, name)]);
  return dialog('Súgó', (close) => [
    h(
      'p',
      {},
      'Válassz valamit a bal oldali palettáról, és kattints a pályára. A jobb gomb mindig töröl. Görgő: nagyítás; szóköz + húzás vagy középső gomb: tolás.',
    ),
    h('dl', { class: 'keys' }, rows(COMMANDS.filter((c) => c.isTool))),
    h(
      'dl',
      { class: 'keys' },
      rows(COMMANDS.filter((c) => !c.isTool && !c.quiet)),
      h('dt', {}, 'Nyilak'),
      h('dd', {}, 'A kijelölt dísz finom mozgatása (Shift: egy csempével)'),
    ),
    h('div', { class: 'row end' }, h('button', { class: 'main', onclick: () => close() }, 'Bezárás')),
  ]);
}

const isTyping = ({ target }) =>
  /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && !['checkbox', 'range'].includes(target.type);

addEventListener('keydown', (event) => {
  if (!editor.level || document.querySelector('dialog[open]')) return;
  const ctrl = event.ctrlKey || event.metaKey,
    id = (ctrl ? 'Ctrl+' : '') + (event.shiftKey ? 'Shift+' : '') + event.code,
    command = COMMANDS.find(({ key }) => key === id);
  // írás közben csak a mentés és a próba billentyűje él
  if (isTyping(event) && event.code === 'Escape') return event.target.blur();
  if (isTyping(event) && !['F1', 'F2', 'Ctrl+KeyS'].includes(id)) return;
  if (isTrial() && id !== 'F2') return;
  if (event.code === 'Space' && !ctrl) {
    event.preventDefault();
    return holdSpace(true);
  }
  if (ARROWS[event.code] && !ctrl && editor.selection.ids.size) {
    event.preventDefault();
    return nudge(...ARROWS[event.code], event.shiftKey);
  }
  if (!command) return;
  event.preventDefault();
  if (!event.repeat || command.hold) command.run();
});
addEventListener('keyup', (event) => event.code === 'Space' && holdSpace(false));
addEventListener('blur', () => holdSpace(false));
