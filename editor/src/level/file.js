// Pályafájl <-> az editor pályája. A szerver is ezt használja mentéskor.
//
// Az editor pályája: { name, theme, intro, seed?, music?, cells, lines, props, bareRooms, caveRooms, extra }
//   cells      a térkép sorai, tagoló szóközök nélkül
//   lines      "oszlop,sor" -> az ott álló rab mondata
//   props      szabad díszek; az id csak az editorban él
//   extra      a pályafájl többi mezője, amit az editor nem ismer: változatlanul visszaírja
import { THEMES } from '../../../content/themes/index.js';

export const ROOM_COLS = 16,
  ROOM_ROWS = 9;
const WIDTH = 120; // a kódformázó sorhossza

let nextId = 1;
export const newId = () => nextId++;

export function readLevel({
  name = '',
  theme = 0,
  intro = '',
  seed,
  music,
  captiveLines = [],
  map = '',
  props = [],
  bareRooms = [],
  caveRooms = [],
  ...extra
}) {
  const cells = readMap(map),
    lines = {};
  let i = 0;
  cells.forEach((row, r) =>
    [...row].forEach((sign, c) => {
      if (sign === 'M') lines[c + ',' + r] = captiveLines[i++ % captiveLines.length] ?? '';
    }),
  );
  const level = {
    name,
    theme,
    intro,
    cells,
    lines,
    props: props.map((p) => ({ ...p, id: newId() })),
    bareRooms,
    caveRooms,
    extra,
  };
  if (seed !== undefined) level.seed = seed;
  if (music !== undefined) level.music = music;
  return level;
}

// Téglalappá egészíti ki kővel, egész termekre.
function readMap(map) {
  const rows = map
    .split('\n')
    .map((line) => line.replace(/\s/g, ''))
    .filter(Boolean);
  const cols = Math.max(1, Math.ceil(Math.max(0, ...rows.map((row) => row.length)) / ROOM_COLS)) * ROOM_COLS;
  while (!rows.length || rows.length % ROOM_ROWS) rows.push('');
  return rows.map((row) => row.padEnd(cols, '#'));
}

// Amit a játék olvas (a próbajáték is ezt kapja).
export function toGameLevel(level) {
  const { name, theme, intro, seed, music, cells, props, bareRooms, caveRooms, extra } = level;
  return {
    name,
    theme,
    ...(seed !== undefined && { seed }),
    ...(music !== undefined && { music }),
    intro,
    captiveLines: captiveLines(level),
    ...extra,
    map: mapText(cells),
    ...(props.length && { props: props.map(cleanProp) }),
    ...(bareRooms.length && { bareRooms }),
    ...(caveRooms.length && { caveRooms }),
  };
}

function captiveLines({ cells, lines }) {
  const list = [];
  cells.forEach((row, r) => [...row].forEach((sign, c) => sign === 'M' && list.push(lines[c + ',' + r] ?? '')));
  return list;
}

const round = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
const cleanProp = ({ id, ...p }) => Object.fromEntries(Object.entries(p).map(([key, value]) => [key, round(value)]));

function mapText(cells) {
  const lines = [''];
  cells.forEach((row, r) => {
    if (r && r % ROOM_ROWS === 0) lines.push('');
    lines.push(row.match(new RegExp(`.{${ROOM_COLS}}`, 'g')).join(' '));
  });
  return lines.join('\n') + '\n';
}

/* ---------- a fájl szövege ---------- */

export function levelText(level) {
  const { name, theme, seed, music, intro, captiveLines, map, props, bareRooms, caveRooms, ...extra } =
    toGameLevel(level);
  const parts = [
    '// Jelmagyarázat: content/levels/README.md',
    'export default {',
    field('name', name),
    `  theme: ${theme}, // ${THEMES[theme]?.name ?? '?'}`,
  ];
  if (seed !== undefined) parts.push(`  seed: ${seed}, // ettől függ, hogyan szóródik szét a díszlet`);
  if (music !== undefined) parts.push(`  music: ${music}, // melyik pálya zenéje szól`);
  parts.push(field('intro', intro));
  for (const key in extra) parts.push(field(key, extra[key]));
  parts.push('', '  // ezt mondják a rabok, a térkép szerinti sorrendben', field('captiveLines', captiveLines));
  parts.push('', `  map: \`${map}\`,`);
  if (props)
    parts.push('', '  // szabadon elhelyezett díszek; a fajtáik: content/levels/props.js', field('props', props));
  if (bareRooms)
    parts.push(
      '',
      '  // ezekben a termekben nincs magától szétszórt díszlet (oszlop,sor, 0-tól)',
      field('bareRooms', bareRooms),
    );
  if (caveRooms)
    parts.push(
      '',
      '  // zárt termek: a táj helyett szikla van a háttérben (oszlop,sor, 0-tól)',
      field('caveRooms', caveRooms),
    );
  parts.push('};');
  return parts.join('\n') + '\n';
}

// Ugyanúgy tördeli, mint a kódformázó, így egy mentés csak azt a sort módosítja, amelyik tényleg változott.
function field(key, value) {
  const line = `  ${keyText(key)}: ${flat(value)},`;
  const isList = Array.isArray(value) && value.length;
  if (isList && (line.length > WIDTH || (value.length > 1 && value.every((v) => typeof v === 'object'))))
    return [`  ${keyText(key)}: [`, ...value.map((v) => `    ${flat(v)},`), '  ],'].join('\n');
  if (line.length > WIDTH && typeof value === 'string') return `  ${keyText(key)}:\n    ${flat(value)},`;
  return line;
}

const keyText = (key) => (/^[a-z_$][\w$]*$/i.test(key) ? key : quote(key));

function flat(value) {
  if (typeof value === 'string') return quote(value);
  if (Array.isArray(value)) return `[${value.map(flat).join(', ')}]`;
  if (value && typeof value === 'object')
    return `{ ${Object.entries(value)
      .map(([key, v]) => `${keyText(key)}: ${flat(v)}`)
      .join(', ')} }`;
  return String(value);
}

function quote(text) {
  const escaped = JSON.stringify(text).slice(1, -1).replaceAll('\\"', '"');
  const mark = escaped.split("'").length > escaped.split('"').length ? '"' : "'";
  return mark + escaped.replaceAll(mark, '\\' + mark) + mark;
}
