// Felső sáv: pályaválasztó, mentés, nézet, próba. Az eszközök a vászon bal szélén, az állapotsor alul.
import { THEMES } from '../../../content/themes/index.js';
import { COMMANDS, help, keyName } from '../commands.js';
import { $, capital, h, icon } from '../dom.js';
import { levels, manageLevels, newLevel, save, switchTo } from '../files.js';
import { canRedo, canUndo, editor, isDirty, on, redo, setTool, toggleShow, undo } from '../state.js';
import { canSave } from '../storage.js';
import { TOOLS, toolNow } from '../tools/index.js';
import { startTrial } from '../trial.js';
import { fitLevel, zoomNow } from '../view/map-view.js';
import { pending } from '../view/room-images.js';

const VIEWS = [
  ['light', 'Világosítás: a sötét sarkok is látszanak'],
  ['grid', 'Rács, a három padlószinttel'],
  ['signs', 'Az elemek neve'],
  ['links', 'Mi mit nyit: kapcsolók, karok, vízesések, felvonók'],
  ['problems', 'Hibák jelölése a pályán'],
];

const keyOf = (text) => {
  const command = COMMANDS.find(({ name }) => text.startsWith(name));
  return command ? ` (${keyName(command.key)})` : '';
};
const iconButton = (name, title, onclick) =>
  h('button', { class: 'square', title, 'aria-label': title, onclick }, icon(name));

export function startTop() {
  const picker = h('select', { 'aria-label': 'Pálya', onchange: () => switchTo(picker.value) }),
    saveButton = h('button', { onclick: save, title: 'Ctrl+S' }, 'Mentés'),
    dirty = h('span', { id: 'dirty', role: 'status' }),
    undoButton = iconButton('undo', 'Visszavonás (Ctrl+Z)', undo),
    redoButton = iconButton('redo', 'Újra (Ctrl+Y)', redo),
    views = VIEWS.map(([id, title]) => [id, iconButton(id, title + keyOf(title), () => toggleShow(id))]);

  $('top').append(
    picker,
    h('button', { onclick: newLevel }, 'Új'),
    h('button', { onclick: manageLevels, title: 'Sorrend, felvétel a játékba, törlés' }, 'Pályák'),
    saveButton,
    dirty,
    undoButton,
    redoButton,
    h('span', { class: 'gap' }),
    ...views.map(([, button]) => button),
    iconButton('fit', 'Az egész pálya a képernyőre (0)', fitLevel),
    h('span', { class: 'grow' }),
    h('button', { onclick: help, title: 'F1' }, 'Súgó'),
    h('button', { class: 'main', onclick: () => startTrial(), title: 'F2' }, icon('trial'), 'Kipróbálom'),
  );

  const drawPicker = () => {
    const option = (file, i) =>
      h(
        'option',
        { value: file, selected: file === editor.file },
        (i === undefined ? '' : i + 1 + '. ') + nameOf(file),
      );
    picker.replaceChildren(
      ...(editor.file ? [] : [h('option', { selected: true, value: '' }, editor.level?.name + ' (új)')]),
      ...byStyle(levels.order, option),
      ...(levels.drafts.length
        ? [
            h(
              'optgroup',
              { label: 'Vázlatok' },
              levels.drafts.map((file) => option(file)),
            ),
          ]
        : []),
    );
  };
  // az egymás utáni, azonos stílusú pályák egy csoportban
  const byStyle = (files, option) => {
    const groups = [];
    files.forEach((file, i) => {
      const theme = file === editor.file ? editor.level.theme : levels.themes[file];
      if (!groups.length || groups.at(-1).theme !== theme) groups.push({ theme, options: [] });
      groups.at(-1).options.push(option(file, i));
    });
    return groups.flatMap(({ theme, options }) =>
      THEMES[theme] ? [h('optgroup', { label: capital(THEMES[theme].name) }, options)] : options,
    );
  };
  const nameOf = (file) => (file === editor.file ? editor.level.name : levels.names[file]);

  const update = () => {
    const isChanged = isDirty();
    dirty.textContent = isChanged ? '● mentetlen' : '';
    saveButton.textContent = canSave ? 'Mentés' : 'Letöltés';
    saveButton.disabled = !isChanged && canSave;
    undoButton.disabled = !canUndo();
    redoButton.disabled = !canRedo();
    document.title = `${isChanged ? '● ' : ''}${editor.level.name} – pályaszerkesztő`;
    drawPicker();
  };
  for (const name of ['level', 'open', 'saved', 'levels']) on(name, () => editor.level && update());
  const drawViews = () => views.forEach(([id, button]) => button.classList.toggle('on', editor.show[id]));
  on('show', drawViews);
  drawViews();

  startTools();
  startStatus();
}

function startTools() {
  const buttons = TOOLS.map((tool) => [
    tool.id,
    iconButton(tool.id, `${tool.name} (${keyName(tool.key)}): ${tool.hint}`, () => setTool(tool.id)),
  ]);
  $('tools').append(...buttons.map(([, button]) => button));
  const mark = () => buttons.forEach(([id, button]) => button.classList.toggle('on', id === editor.tool));
  on('tool', mark);
  mark();
}

function startStatus() {
  const place = h('span'),
    hint = h('span', { class: 'hint' }),
    work = h('span'),
    zoom = h('span');
  $('status').append(hint, work, place, zoom);
  const update = () => {
    const { pointer: p, level } = editor;
    hint.textContent = `${toolNow().name}: ${toolNow().hint}`;
    if (!level) return;
    place.textContent = p ? `terem ${p.rx + 1}/${p.ry + 1} · csempe ${(p.c % 16) + 1}, ${(p.r % 9) + 1}` : '';
    zoom.textContent = Math.round(zoomNow() * 100) + '%';
    const left = pending();
    work.textContent = left ? `rajzolás: ${left} terem` : '';
  };
  for (const name of ['pointer', 'tool', 'view', 'level', 'show', 'drawn']) on(name, update);
  update();
}
