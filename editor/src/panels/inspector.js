// A jobb oldali panel. Szakaszokból áll; új szakasz: egy bejegyzés a SECTIONS listában.
//   key()     amíg ugyanaz, a szakasz megmarad, és csak az értékei frissülnek; null: most nem látszik
//   build()   { title, note?, controls }
import { h, $ } from '../dom.js';
import { editor, on } from '../state.js';
import { levelSection } from './level-section.js';
import { problemsSection } from './problems-section.js';
import { roomSection } from './room-section.js';
import { selectionSection } from './selection-section.js';

const SECTIONS = [selectionSection, problemsSection, roomSection, levelSection].map((section) => ({
  section,
  box: h('section', { class: section.id }),
  key: undefined,
  controls: [],
}));

export function startInspector() {
  $('inspector').append(...SECTIONS.map(({ box }) => box));
  for (const name of ['open', 'level', 'selection', 'room', 'problems', 'saved', 'levels']) on(name, update);
}

let isWaiting = false;

function update() {
  if (isWaiting) return;
  isWaiting = true;
  queueMicrotask(() => {
    isWaiting = false;
    if (editor.level) SECTIONS.forEach(refresh);
  });
}

function refresh(entry) {
  const { section, box } = entry,
    key = section.key();
  box.hidden = key === null;
  if (key === null) entry.key = undefined;
  else if (key === entry.key) entry.controls.forEach((control) => control.sync());
  else {
    entry.key = key;
    const { title, note, controls } = section.build();
    entry.controls = controls.filter(Boolean);
    box.replaceChildren(
      h('h2', {}, title, note && h('small', {}, note)),
      ...entry.controls.map(({ element }) => element),
    );
  }
}
