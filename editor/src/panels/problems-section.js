// Hibák, figyelmeztetések. Kattintásra odaugrik a pályán.
import { h } from '../dom.js';
import { TILE } from '../level/edit.js';
import { checkLevel } from '../rules/index.js';
import { editor, emit, on, select } from '../state.js';
import { goTo } from '../view/map-view.js';

let timer;
on('level', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    editor.problems = checkLevel(editor.level);
    emit('problems');
  }, 250);
});

// Az egyforma bejegyzésekből egy lesz; kattintgatva sorra mutatja, melyekről szól.
const merge = (list) =>
  [...Map.groupBy(list, ({ level, text }) => level + text).values()].map((places) => {
    let next = 0;
    return {
      ...places[0],
      text: places[0].text + (places.length > 1 ? ` (${places.length} helyen)` : ''),
      show: () => show(places[next++ % places.length]),
    };
  });

const show = ({ c, r }) => {
  if (c === undefined) return;
  goTo((c + 0.5) * TILE, (r + 0.5) * TILE);
  select({ element: { c, r } });
};

export const problemsSection = {
  id: 'checks',
  key: () => 'problems:' + JSON.stringify(editor.problems),
  build() {
    const list = editor.problems,
      serious = list.filter(({ level }) => level !== 'note').length;
    return {
      title: 'Ellenőrzés',
      note: serious ? `${serious} teendő` : 'rendben',
      controls: [
        list.length
          ? {
              element: h(
                'div',
                { class: 'problems' },
                merge(list).map((entry) => h('button', { class: entry.level, onclick: entry.show }, entry.text)),
              ),
              sync() {},
            }
          : { element: h('p', {}, 'Van kezdőhely és kijárat, és el is lehet jutni egyikből a másikba.'), sync() {} },
      ],
    };
  },
};
