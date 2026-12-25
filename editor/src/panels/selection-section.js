// A kijelölt dísz, elem vagy terület tulajdonságai.
import { GIFTS, LOOKS } from '../../../content/characters/survivors.js';
import { elementOf } from '../../../content/levels/elements.js';
import { fullProp, PROPS } from '../../../content/levels/props.js';
import { copySelection, deleteSelection, duplicateProps } from '../commands.js';
import { h, toast } from '../dom.js';
import { colsOf, setCells, signAt, updateProps } from '../level/edit.js';
import { change, editor, setItem, setTool } from '../state.js';
import { button, choiceField, colorField, group, numberField, smallNumber, textField } from './controls.js';

const DEGREE = Math.PI / 180;

// A minden díszen meglévő értékek. A PROPS adjust mezője mondja meg, melyik hat rá.
const COMMON = {
  z: { name: 'Mélység (−20 a hátsó fal, 0 Korom)', min: -24, max: 14, step: 0.5 },
  s: { name: 'Méret', min: 0.2, max: 3, step: 0.05 },
  yaw: { name: 'Elfordítás (fok)', min: -180, max: 180, step: 1, unit: DEGREE },
  roll: { name: 'Döntés (fok)', min: -180, max: 180, step: 1, unit: DEGREE },
  sx: { name: 'Nyújtás', min: 0.2, max: 3, step: 0.05 },
};

const text = (content) => ({ element: h('p', {}, content), sync() {} });

export const selectionSection = {
  id: 'selection',

  key() {
    const { ids, element, area } = editor.selection;
    if (ids.size) return 'props:' + [...ids].join();
    if (element) {
      const sign = signAt(editor.level, element.c, element.r);
      return elementOf(sign) && sign !== '.' ? `element:${element.c},${element.r},${sign}` : null;
    }
    return area ? 'area:' + Object.values(area).join() : null;
  },

  build() {
    const { ids, element, area } = editor.selection;
    if (ids.size === 1) return onePropPanel([...ids][0]);
    if (ids.size)
      return {
        title: `${ids.size} dísz`,
        controls: [text('Húzd vagy a nyilakkal mozgasd őket együtt.'), propButtons()],
      };
    return element ? elementPanel(element) : areaPanel(area);
  },
};

const propButtons = () =>
  group(
    'row',
    button('Még egy', duplicateProps, { title: 'Ctrl+D' }),
    button('Törlés', () => deleteSelection(), { title: 'Del' }),
  );

function onePropPanel(id) {
  const ids = new Set([id]),
    find = () => editor.level.props.find((p) => p.id === id) ?? {},
    { prop } = find(),
    def = PROPS[prop];
  if (!def) return { title: `Ismeretlen dísz: ${prop}`, controls: [propButtons()] };
  const get = (key) => fullProp(find())[key],
    set = (key, value) =>
      change(
        updateProps(editor.level, ids, () => ({ [key]: value })),
        `prop:${id}:${key}`,
      );

  const common = (def.adjust ?? Object.keys(COMMON)).map((key) => {
    const { name, unit = 1, ...range } = COMMON[key];
    const turn = (v) => (unit === 1 ? v : ((((v / unit + 180) % 360) + 360) % 360) - 180);
    return numberField(
      name,
      () => turn(get(key)),
      (v) => set(key, v * unit),
      range,
    );
  });
  const own = Object.entries(def.fields ?? {}).map(([key, { name, options, color, ...range }]) => {
    const args = [() => get(key), (value) => set(key, value)];
    if (options) return choiceField(name, options, ...args);
    return color ? colorField(name, ...args) : numberField(name, ...args, range);
  });
  const reset = () => {
    const { x, y } = find();
    change({ ...editor.level, props: editor.level.props.map((p) => (p.id === id ? { id, prop, x, y } : p)) });
  };
  return {
    title: def.name,
    note: def.group,
    controls: [
      ...own,
      group(
        'two',
        smallNumber(
          'X',
          () => get('x'),
          (v) => set('x', v),
        ),
        smallNumber(
          'Y',
          () => get('y'),
          (v) => set('y', v),
        ),
      ),
      ...common,
      group(
        'row',
        button('Még egy', duplicateProps, { title: 'Ctrl+D' }),
        button('Alaphelyzet', reset, { title: 'Méret, forgatás és minden más vissza az eredetire' }),
        button('Törlés', () => deleteSelection(), { title: 'Del' }),
      ),
    ],
  };
}

function elementPanel({ c, r }) {
  const sign = signAt(editor.level, c, r),
    { name, group: groupName, hint, fields = [] } = elementOf(sign),
    key = c + ',' + r;
  const setLine = (line) => change(setCells(editor.level, [[c, r, sign, line]]), 'line:' + key);
  return {
    title: name,
    note: groupName,
    controls: [
      text(hint),
      fields.includes('captiveLine') &&
        textField('Ezt mondja', () => editor.level.lines[key] ?? '', setLine, {
          multiline: true,
          placeholder: 'Egy mondat, amikor Korom kiszabadítja',
        }),
      ...(fields.includes('survivor') ? survivorFields(key, setLine) : []),
      group(
        'row',
        button('Ilyet még', () => {
          setItem({ kind: 'cell', sign });
          setTool('brush');
        }),
        button('Törlés', () => deleteSelection(), { title: 'Del' }),
      ),
    ],
  };
}

// a mondatokat soronként egy mező adja
function survivorFields(key, set) {
  const get = () => editor.level.lines[key] ?? {},
    put = (change) => set(Object.fromEntries(Object.entries({ ...get(), ...change }).filter(([, value]) => value)));
  return [
    textField(
      'Neve',
      () => get().name ?? '',
      (name) => put({ name }),
    ),
    choiceField(
      'Külseje',
      Object.entries(LOOKS).map(([value, { name }]) => ({ value, name })),
      () => get().look ?? 'miner',
      (look) => put({ look }),
    ),
    textField(
      'Ezt mondja, soronként egy mondat',
      () => (get().lines ?? []).join('\n'),
      (lines) => put({ lines: lines.split('\n') }),
      { multiline: true, placeholder: 'Merre van az út, mire vigyázzon Korom' },
    ),
    choiceField(
      'Ezt adja',
      [{ value: '', name: 'Semmit' }, ...Object.entries(GIFTS).map(([value, name]) => ({ value, name }))],
      () => get().gift ?? '',
      (gift) => put({ gift }),
    ),
    textField(
      'Ha újra megszólítják',
      () => get().again ?? '',
      (again) => put({ again }),
    ),
  ];
}

function areaPanel({ c0, r0, c1, r1 }) {
  const w = c1 - c0 + 1,
    isAll = w === colsOf(editor.level) && r1 - r0 + 1 === editor.level.cells.length;
  return {
    title: isAll ? 'Az egész pálya' : 'Kijelölt terület',
    note: `${w} × ${r1 - r0 + 1} csempe`,
    controls: [
      text('Belülről húzva egyben arrébb viheted.'),
      group(
        'row',
        button('Másolás', () => copySelection() && toast('A vágólapon. Beillesztés: Ctrl+V'), { title: 'Ctrl+C' }),
        button('Feltöltés kővel', () => deleteSelection('#'), { title: 'Shift+Del' }),
        button('Kiürítés', () => deleteSelection(), { title: 'Del' }),
      ),
    ],
  };
}
