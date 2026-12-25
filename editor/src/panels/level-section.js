// A pálya adatai: név, helyszín, bevezető, zene.
import { TRACKS } from '../../../content/sounds/songs/moods.js';
import { THEMES } from '../../../content/levels/themes.js';
import { duplicate } from '../files.js';
import { change, editor } from '../state.js';
import { seedOf } from '../view/stage.js';
import { button, choiceField, group, textField } from './controls.js';

const capital = (text) => text[0].toUpperCase() + text.slice(1);

const bind = (key, fallback) => [
  () => editor.level[key] ?? fallback,
  (value) => {
    const next = { ...editor.level, [key]: value };
    if (value === undefined) delete next[key];
    change(next, 'level:' + key);
  },
];

export const levelSection = {
  id: 'level',
  key: () => 'level:' + editor.file,
  build: () => ({
    title: 'A pálya',
    note: editor.file ?? 'még nincs elmentve',
    controls: [
      textField('Név', ...bind('name', '')),
      choiceField(
        'Helyszín',
        THEMES.map(({ name }) => capital(name)),
        ...bind('theme', 0),
      ),
      textField('Bevezető (ezt olvassa a játékos indulás előtt)', ...bind('intro', ''), { multiline: true }),
      choiceField(
        'Zene',
        [
          { value: undefined, name: 'A pálya sorszáma szerint' },
          ...TRACKS.map((_, i) => ({ value: i, name: `${i + 1}. pálya zenéje` })),
        ],
        ...bind('music'),
      ),
      group(
        'row',
        button(
          'Díszlet újraszórása',
          () => change({ ...editor.level, seed: (seedOf(editor.level) + 1 + Math.floor(Math.random() * 998)) % 1000 }),
          { title: 'Másképp szórja szét a díszletet a teljes pályán' },
        ),
        button('Másolat új pályának', duplicate),
      ),
    ],
  }),
};
