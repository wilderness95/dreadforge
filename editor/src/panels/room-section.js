// A terem, amelyre utoljára kattintottak: díszlete, és a pálya bővítése körülötte.
import { THEMES } from '../../../content/themes/index.js';
import { ask, h } from '../dom.js';
import {
  addProp,
  copyArea,
  insertRooms,
  isBare,
  isCave,
  MAX_ROOMS,
  propsInRoom,
  removeRooms,
  roomsOf,
  toggleBare,
  toggleCave,
} from '../level/edit.js';
import { ROOM_COLS, ROOM_ROWS } from '../level/file.js';
import { change, editor, setItem, setRoom, setTool } from '../state.js';
import { scatteredProps } from '../view/stage.js';
import { button, checkField, group } from './controls.js';

const copyRoom = () => {
  const { rx, ry } = editor.room,
    c0 = rx * ROOM_COLS,
    r0 = ry * ROOM_ROWS;
  setItem({ kind: 'clip', clip: copyArea(editor.level, { c0, r0, c1: c0 + ROOM_COLS - 1, r1: r0 + ROOM_ROWS - 1 }) });
  setTool('brush');
};

// A gép által szétszórt díszekből szabadon mozgatható dísz lesz, a kép közben nem változik.
function makeFree() {
  const { rx, ry } = editor.room;
  let next = toggleBare(editor.level, rx, ry, true);
  // a gép díszei kerülnek a sor elejére, ahogy a játék is előbb rajzolja őket
  const own = next.props;
  next = { ...next, props: [] };
  for (const p of scatteredProps(editor.level, rx, ry)) next = addProp(next, p);
  change({ ...next, props: [...next.props, ...own] });
}

async function remove(axis) {
  const { rx, ry } = editor.room,
    name = axis === 'c' ? 'oszlopot' : 'sort';
  const answer = await ask(
    'Termek törlése',
    `Törlöd a teljes ${axis === 'c' ? rx + 1 : ry + 1}. ${name}? (Visszavonható.)`,
    {
      yes: 'Törlés',
      no: 'Mégse',
    },
  );
  if (answer !== 'yes') return;
  change(removeRooms(editor.level, axis, axis === 'c' ? rx : ry));
  const { across, down } = roomsOf(editor.level);
  setRoom(Math.min(rx, across - 1), Math.min(ry, down - 1));
}

const insert = (axis, at) => () => change(insertRooms(editor.level, axis, at));

export const roomSection = {
  id: 'room',

  key() {
    const { rx, ry } = editor.room,
      { across, down } = roomsOf(editor.level);
    if (rx >= across || ry >= down) return null;
    const { level } = editor;
    return [rx, ry, across, down, level.theme, isBare(level, rx, ry), propsInRoom(level, rx, ry).length].join();
  },

  build() {
    const { rx, ry } = editor.room,
      { across, down } = roomsOf(editor.level),
      bare = isBare(editor.level, rx, ry),
      count = propsInRoom(editor.level, rx, ry).length,
      wide = { disabled: across >= MAX_ROOMS },
      high = { disabled: down >= MAX_ROOMS };
    return {
      title: `${rx + 1}/${ry + 1}. terem`,
      note: `${across} × ${down} termes pálya`,
      controls: [
        checkField(
          'A gép szórja szét a díszletet',
          () => !isBare(editor.level, rx, ry),
          (on) => change(toggleBare(editor.level, rx, ry, !on)),
        ),
        THEMES[editor.level.theme].backdrop &&
          checkField(
            'Zárt terem (szikla van mögötte, nem a táj)',
            () => isCave(editor.level, rx, ry),
            (on) => change(toggleCave(editor.level, rx, ry, on)),
          ),
        !bare &&
          button('Díszlet átvétele szerkesztésre', makeFree, {
            title: 'A szétszórt díszekből szabadon mozgatható dísz lesz. A kép nem változik.',
          }),
        { element: h('p', {}, count ? `${count} saját dísz van benne.` : 'Még nincs benne saját dísz.'), sync() {} },
        group('row', button('Terem másolása', copyRoom)),
        { element: h('p', {}, 'Új termek ide:'), sync() {} },
        group(
          'two',
          button('← oszlop', insert('c', rx), wide),
          button('oszlop →', insert('c', rx + 1), wide),
          button('↑ sor', insert('r', ry), high),
          button('sor ↓', insert('r', ry + 1), high),
        ),
        group(
          'two',
          button('Oszlop törlése', () => remove('c'), { disabled: across < 2 }),
          button('Sor törlése', () => remove('r'), { disabled: down < 2 }),
        ),
      ],
    };
  },
};
