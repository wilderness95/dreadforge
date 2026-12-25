// A pálya adatai: név, helyszín, bevezető, történet, zene.
import { SONGS } from '../../../content/sounds/songs/index.js';
import { STORY } from '../../../content/story/index.js';
import { THEMES } from '../../../content/themes/index.js';
import { capital } from '../dom.js';
import { duplicate } from '../files.js';
import { change, editor } from '../state.js';
import { seedOf } from '../view/stage.js';
import { button, choiceField, group, textField } from './controls.js';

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
        'Képes történet előtte',
        [
          { value: undefined, name: 'Nincs' },
          ...Object.entries(STORY)
            .filter(([id]) => !id.startsWith('end'))
            .map(([id, frames]) => ({ value: id, name: `${id} (${frames.length} kép)` })),
        ],
        ...bind('story'),
      ),
      choiceField(
        'Zene',
        [
          { value: undefined, name: 'A helyszín zenéje' },
          ...SONGS.map((song, i) => ({ value: i, name: `${song.name} (${THEMES[i].name})` })),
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
