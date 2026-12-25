// A pálya térképe: a termek színe a választott mérték szerint, rajta a halálok helye.
import { ROOM_H, ROOM_W, TILE } from '../../src/core/constants.js';
import { h, svg, tipFor } from './dom.js';
import { causeName, clock, number } from './names.js';
import { countBy, isOpen, ranked, roomName, total } from './summary.js';

export const MEASURES = {
  deaths: { name: 'Halál', of: (room) => room.deaths.length, text: number },
  time: { name: 'Idő', of: (room) => (room.runs ? room.t / room.runs : 0), text: clock, unit: 'menetenként' },
  hurt: { name: 'Elvesztett életerő', of: (room) => total(room.hurt), text: number },
  potions: { name: 'Gyógyital', of: (room) => room.used.potion ?? 0, text: number },
  visits: { name: 'Belépés', of: (room) => (room.runs ? room.in / room.runs : 0), text: number, unit: 'menetenként' },
};

// sötéttől a világosig; ami nulla, az a legsötétebbnél is sötétebb
const RAMP = ['#6b441b', '#90591a', '#b6731f', '#db9131', '#ffb547'],
  ZERO = '#2a221b';

const colorOf = (value, most) => (value > 0 ? RAMP[Math.min(4, Math.ceil((value / most) * 5) - 1)] : ZERO);

export function levelMap(summary, { measure, selected, onselect }) {
  const { rows, across, down, rooms, deaths } = summary,
    { of, text } = MEASURES[measure],
    most = Math.max(...rooms.map(of));
  // a három legnagyobbra ráírjuk az értékét
  const top = rooms
    .filter((room) => of(room) > 0)
    .sort((a, b) => of(b) - of(a))
    .slice(0, 3);

  const cells = rooms.map((room) => {
    const x = room.rx * ROOM_W,
      y = room.ry * ROOM_H,
      open = isOpen(room);
    const area = svg('rect', {
      x,
      y,
      width: ROOM_W,
      height: ROOM_H,
      fill: room.runs ? colorOf(of(room), most) : 'url(#unseen)',
      id: open ? `room-${room.rx}-${room.ry}` : undefined,
      class: open ? 'room' : undefined,
      tabindex: open ? 0 : undefined,
      role: open ? 'button' : undefined,
      'aria-label': open ? `${roomName(room)}, ${MEASURES[measure].name}: ${text(of(room))}` : undefined,
      'aria-pressed': open ? String(room === selected) : undefined,
      onclick: open && (() => onselect(room)),
      onkeydown:
        open &&
        ((e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          onselect(room);
        }),
    });
    return open ? tipFor(area, roomName(room), () => tipLines(room)) : area;
  });

  const picture = svg(
    'svg',
    { viewBox: `0 0 ${across * ROOM_W} ${down * ROOM_H}`, role: 'group', 'aria-label': 'A pálya térképe' },
    svg(
      'defs',
      {},
      svg(
        'pattern',
        { id: 'unseen', width: 14, height: 14, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
        svg('rect', { width: 14, height: 14, fill: '#15110e' }),
        svg('rect', { width: 2, height: 14, fill: '#54473a' }),
      ),
    ),
    cells,
    svg('path', { d: rockPath(rows), class: 'rock' }),
    svg('path', { d: borders(across, down), class: 'borders' }),
    signs(rows),
    deaths.map(({ x, y }) => svg('path', { d: `M${x - 9} ${y - 27}l18 18m0-18l-18 18`, class: 'death' })),
    top.map((room) => plate(room, text(of(room)))),
    selected &&
      svg('rect', {
        x: selected.rx * ROOM_W + 3,
        y: selected.ry * ROOM_H + 3,
        width: ROOM_W - 6,
        height: ROOM_H - 6,
        class: 'selected',
      }),
  );
  return h('div', { class: 'map' }, picture, legend(measure, most));
}

// szám a terem egyik sarkában, sötét lapon; olyan sarokban, ahol nem takar el halált
function plate({ rx, ry, deaths }, label) {
  const width = label.length * 18 + 20,
    height = 46,
    left = rx * ROOM_W + 1,
    top = ry * ROOM_H + 1,
    right = left + ROOM_W - 2 - width,
    bottom = top + ROOM_H - 2 - height;
  const isFree = ([x, y]) =>
    !deaths.some((d) => d.x > x - 12 && d.x < x + width + 12 && d.y - 18 > y - 12 && d.y - 18 < y + height + 12);
  const corners = [
    [left, top],
    [right, top],
    [left, bottom],
    [right, bottom],
  ];
  const [x, y] = corners.find(isFree) ?? corners[0];
  return [
    svg('rect', { x, y, width, height, class: 'plate' }),
    svg('text', { x: x + 10, y: y + 37, class: 'value' }, label),
  ];
}

function tipLines(room) {
  if (!room.runs) return [['–', 'itt még nem jártál']];
  return [
    [number(room.deaths.length), 'halál'],
    [clock(room.t / room.runs), 'idő menetenként'],
    [number(total(room.hurt)), 'elvesztett életerő'],
    ...ranked(countBy(room.deaths, 'by'))
      .slice(0, 2)
      .map(([cause, n]) => [`${n}×`, causeName(cause)]),
  ];
}

// a kövek soronként összevonva
function rockPath(rows) {
  let path = '';
  rows.forEach((row, r) => {
    for (const { 0: run, index } of row.matchAll(/#+/g))
      path += `M${index * TILE} ${r * TILE}h${run.length * TILE}v${TILE + 0.5}h${-run.length * TILE}z`;
  });
  return path;
}

function borders(across, down) {
  let path = '';
  for (let i = 1; i < across; i++) path += `M${i * ROOM_W} 0V${down * ROOM_H}`;
  for (let i = 1; i < down; i++) path += `M0 ${i * ROOM_H}H${across * ROOM_W}`;
  return path;
}

// ami eligazít: honnan indul, hol ment, hol jut ki
const MARKS = { P: 'indulás', S: 'lámpás', X: 'kijárat' };

function signs(rows) {
  const list = [];
  rows.forEach((row, r) =>
    [...row].forEach((sign, c) => {
      const x = c * TILE + 12,
        y = (r + 1) * TILE;
      if (sign === 'S') list.push(svg('path', { d: `M${x} ${y - 32}l10 14-10 14-10-14z`, class: 'mark' }));
      else if (sign === 'P') list.push(svg('path', { d: `M${x - 9} ${y - 32}l20 13-20 13z`, class: 'mark' }));
      else if (sign === 'X') list.push(svg('path', { d: `M${x - 10} ${y - 2}v-30h20v30z`, class: 'mark' }));
    }),
  );
  return list;
}

const SHAPES = { P: 'M2 1l12 7-12 7z', S: 'M8 1l6 7-6 7-6-7z', X: 'M3 1h10v14H3z' };

function legend(measure, most) {
  const { name, text, unit } = MEASURES[measure];
  const steps = Math.min(5, most <= 5 && Number.isInteger(most) ? most : 5);
  return h(
    'div',
    { class: 'legend' },
    h('span', {}, unit ? `${name} ${unit}` : name),
    h(
      'span',
      { class: 'ramp' },
      '0',
      h('i', { style: `background:${ZERO}` }),
      steps > 0 && Array.from({ length: steps }, (_, i) => h('i', { style: `background:${colorOf(i + 1, steps)}` })),
      most > 0 && text(most),
    ),
    h('span', {}, h('i', { class: 'hatch' }), 'nem járt itt'),
    h(
      'span',
      {},
      svg('svg', { viewBox: '0 0 16 16' }, svg('path', { d: 'M3 3l10 10m0-10L3 13', class: 'death' })),
      'halál',
    ),
    Object.entries(MARKS).map(([sign, what]) =>
      h('span', {}, svg('svg', { viewBox: '0 0 16 16' }, svg('path', { d: SHAPES[sign], class: 'mark' })), what),
    ),
  );
}
