// Pálya megnyitása, mentése, új pálya, és a pályák listája.
import { THEMES } from '../../content/themes/index.js';
import { FIRST_ROOM } from '../templates.js';
import { ask, capital, dialog, h, toast } from './dom.js';
import { emptyLevel, MAX_ROOMS } from './level/edit.js';
import { levelText } from './level/file.js';
import { editor, emit, isDirty, markSaved, on, openLevel } from './state.js';
import * as storage from './storage.js';
import { seedOf } from './view/stage.js';

export let levels = { order: [], drafts: [], names: {}, themes: {} };
let warnComments = false;

const setLevels = (list) => {
  levels = list;
  emit('levels');
};
const indexOf = (file) => {
  const i = levels.order.indexOf(file);
  return i < 0 ? levels.order.length : i;
};
const report = (error) => {
  console.error(error);
  toast(error.message, 'error');
};

export async function openFirst() {
  setLevels(await storage.listLevels());
  const wanted = decodeURIComponent(location.hash.slice(1)),
    all = [...levels.order, ...levels.drafts];
  await open(all.includes(wanted) ? wanted : all[0]);
}

async function open(file) {
  const { version, level, hasOwnComments } = await storage.loadLevel(file);
  const draft = storage.readDraft(file);
  let current = level;
  if (draft && levelText(draft.level) !== levelText(level)) {
    const when = new Date(draft.time).toLocaleString('hu-HU');
    const answer = await ask('Mentetlen változat', `Ezt a pályát legutóbb mentés nélkül hagytad itt (${when}).`, {
      restore: 'Folytatom azt',
      drop: 'A mentett kell',
    });
    if (answer === 'drop') storage.dropDraft(file);
    else current = draft.level;
  }
  warnComments = hasOwnComments;
  openLevel({ file, version, index: indexOf(file), level: current, saved: level });
  history.replaceState(null, '', '#' + encodeURIComponent(file));
}

// Igaz, ha el lehet hagyni a nyitott pályát.
async function mayLeave() {
  if (!isDirty()) return true;
  const answer = await ask('Mentetlen módosítások', `Elmentsem a pályát, mielőtt továbblépsz? (${editor.level.name})`, {
    save: 'Mentés',
    drop: 'Eldobom',
    stay: 'Maradok',
  });
  if (answer === 'save') return save();
  if (answer !== 'drop') return false;
  storage.dropDraft(editor.file);
  return true;
}

export async function switchTo(file) {
  try {
    if (file !== editor.file && (await mayLeave())) await open(file);
  } catch (error) {
    report(error);
  }
  emit('levels');
}

export async function save() {
  try {
    if (warnComments) {
      const answer = await ask(
        'Kézzel írt megjegyzések',
        'Ebben a pályafájlban saját megjegyzések vannak. A szerkesztő mentéskor nem tudja megtartani őket.',
        { go: 'Mentés így is', stay: 'Mégse' },
      );
      if (answer !== 'go') return false;
    }
    const { level } = editor,
      isNew = !editor.file,
      file = editor.file ?? (await storage.newFileName(level.name));
    let result;
    try {
      result = await storage.saveLevel(file, level, isNew ? null : editor.version);
    } catch (error) {
      if (error.status !== 409) throw error;
      const answer = await ask('A fájl megváltozott', `${error.message}\n\nFelülírod a szerkesztő változatával?`, {
        go: 'Felülírom',
        stay: 'Mégse',
      });
      if (answer !== 'go') return false;
      result = await storage.saveLevel(file, level, null, true);
    }
    warnComments = false;
    levels.names[file] = level.name;
    levels.themes[file] = level.theme;
    storage.dropDraft(editor.file);
    markSaved({ file, version: result.version, level });
    history.replaceState(null, '', '#' + encodeURIComponent(file));
    if (result.downloaded) toast(`Letöltve: ${file}. Tedd a content/levels mappába!`);
    else {
      if (isNew) setLevels(await storage.listLevels());
      toast(isNew ? `Mentve: ${file}. Még vázlat; a „Pályák” gombbal veheted be a játékba.` : `Mentve: ${file}`);
    }
    return true;
  } catch (error) {
    report(error);
    return false;
  }
}

/* ---------- új pálya ---------- */

const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);

export async function newLevel() {
  if (!(await mayLeave())) return;
  const made = await dialog('Új pálya', (close) => {
    const name = h('input', { value: 'Új pálya', required: true, maxLength: 60 }),
      theme = h(
        'select',
        {},
        THEMES.map(({ name }, i) => h('option', { value: i }, capital(name))),
      ),
      across = h('input', { type: 'number', min: 1, max: MAX_ROOMS, value: 3 }),
      down = h('input', { type: 'number', min: 1, max: MAX_ROOMS, value: 2 });
    const submit = (event) => {
      event.preventDefault();
      close({ name: name.value.trim() || 'Új pálya', theme: +theme.value, across: +across.value, down: +down.value });
    };
    return h(
      'form',
      { onsubmit: submit },
      field('Név', name),
      field('Helyszín', theme),
      h('div', { class: 'two' }, field('Terem egymás mellett', across), field('Teremsor egymás alatt', down)),
      h('p', { class: 'dim' }, 'Később bármikor bővíthető. A bal felső teremben kap egy kezdőhelyet és egy kijáratot.'),
      h('div', { class: 'row end' }, h('button', { class: 'main' }, 'Létrehozás'), cancel(close)),
    );
  });
  if (!made) return emit('levels');
  openLevel({
    file: null,
    version: null,
    index: levels.order.length,
    level: emptyLevel({ ...made, room: FIRST_ROOM }),
    saved: null,
  });
  warnComments = false;
  history.replaceState(null, '', location.pathname);
  emit('levels');
}

const cancel = (close) => h('button', { type: 'button', onclick: () => close(null) }, 'Mégse');

// Másolat a nyitott pályáról, új fájlként.
export async function duplicate() {
  if (!(await mayLeave())) return;
  const { level } = editor;
  openLevel({
    file: null,
    version: null,
    index: levels.order.length,
    level: { ...level, name: level.name + ' (másolat)', seed: seedOf(level) },
    saved: null,
  });
  history.replaceState(null, '', location.pathname);
  emit('levels');
}

/* ---------- a játékban lévő pályák ---------- */

export async function manageLevels() {
  if (!storage.canSave)
    return toast('A sorrendhez a szerkesztő saját szervere kell. Indítsd így: npm run editor', 'error');
  setLevels(await storage.listLevels());
  let { order, drafts } = levels;
  const names = { ...levels.names, [editor.file]: editor.level.name };
  const removed = new Set(),
    styleOf = (file) => THEMES[file === editor.file ? editor.level.theme : levels.themes[file]]?.name,
    countOf = (name) => order.filter((file) => styleOf(file) === name).length;

  const result = await dialog('A játék pályái', (close) => {
    const list = h('div');
    const draw = () => {
      const row = (file, i, isIn) =>
        h(
          'li',
          {},
          h('b', {}, isIn ? i + 1 + '.' : '–'),
          h('div', {}, names[file], ' ', h('small', {}, styleOf(file) + ' · ' + file)),
          h(
            'div',
            { class: 'row' },
            isIn && h('button', { class: 'square', title: 'Előrébb', disabled: !i, onclick: () => move(i, -1) }, '↑'),
            isIn &&
              h(
                'button',
                { class: 'square', title: 'Hátrébb', disabled: i === order.length - 1, onclick: () => move(i, 1) },
                '↓',
              ),
            isIn
              ? h('button', { disabled: order.length < 2, onclick: () => takeOut(file) }, 'Ki a játékból')
              : h('button', { onclick: () => putIn(file) }, 'Be a játékba'),
            !isIn &&
              h(
                'button',
                { disabled: file === editor.file, title: 'A nyitott pálya nem törölhető', onclick: () => remove(file) },
                'Törlés',
              ),
          ),
        );
      list.replaceChildren(
        h(
          'ol',
          { class: 'levels' },
          order.map((file, i) => row(file, i, true)),
        ),
        ...(drafts.length
          ? [
              h('p', {}, 'Vázlatok (a játékban nem szerepelnek):'),
              h(
                'ul',
                { class: 'levels' },
                drafts.map((file, i) => row(file, i, false)),
              ),
            ]
          : []),
        h('p', { class: 'dim' }, `Stílusonként: ${THEMES.map(({ name }) => `${name} ${countOf(name)}`).join(', ')}.`),
      );
    };
    const move = (i, by) => {
      order = order.toSpliced(i, 1).toSpliced(i + by, 0, order[i]);
      draw();
    };
    const takeOut = (file) => {
      order = order.filter((f) => f !== file);
      drafts = [...drafts, file].sort();
      draw();
    };
    const putIn = (file) => {
      drafts = drafts.filter((f) => f !== file);
      order = [...order, file];
      draw();
    };
    const remove = (file) => {
      drafts = drafts.filter((f) => f !== file);
      removed.add(file);
      draw();
    };
    draw();
    return [
      list,
      h('p', { class: 'dim' }, 'A törölt pálya az editor/kuka mappába kerül, onnan visszahozható.'),
      h(
        'div',
        { class: 'row end' },
        h('button', { class: 'main', onclick: () => close(true) }, 'Rendben'),
        cancel(close),
      ),
    ];
  });
  if (!result) return;
  try {
    await keepLooks(levels.order, order);
    await storage.saveOrder(order);
    for (const file of removed) await storage.deleteLevel(file);
    setLevels(await storage.listLevels());
    editor.index = indexOf(editor.file);
    emit('level');
    toast('A játék pályái frissítve.');
  } catch (error) {
    report(error);
  }
}

// A díszlet szórása a pálya sorszámától függ, ha nincs seed mezője. Átrendezéskor megkapja a régit, hogy ugyanúgy
// nézzen ki, mint eddig.
async function keepLooks(before, after) {
  for (const file of before) {
    const old = before.indexOf(file);
    if (after.indexOf(file) === old) continue;
    if (file === editor.file) {
      if (editor.level.seed !== undefined) continue;
      const { level: disk, version } = await storage.loadLevel(file);
      const result = await storage.saveLevel(file, { ...disk, seed: old }, version);
      const wasDirty = isDirty();
      editor.level = { ...editor.level, seed: old };
      editor.version = result.version;
      if (!wasDirty) editor.saved = editor.level;
      continue;
    }
    const { level, version } = await storage.loadLevel(file);
    if (level.seed === undefined) await storage.saveLevel(file, { ...level, seed: old }, version);
  }
}

/* ---------- mentetlen munka megőrzése ---------- */

let timer;
on('level', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (isDirty()) storage.keepDraft(editor.file, editor.level);
    else storage.dropDraft(editor.file);
  }, 700);
});
addEventListener('beforeunload', (event) => {
  if (editor.level && isDirty()) event.preventDefault();
});
