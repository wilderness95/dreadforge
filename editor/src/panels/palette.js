// A bal oldali paletta: elemek, díszek, teremsablonok. A tartalma a jegyzékekből épül fel, ezért ami oda bekerül, itt is
// megjelenik: content/levels/elements.js, content/levels/props.js, editor/templates.js
import { ELEMENTS } from '../../../content/levels/elements.js';
import { PROPS } from '../../../content/levels/props.js';
import { TEMPLATES } from '../../templates.js';
import { $, h } from '../dom.js';
import { editor, on, setItem, setTool } from '../state.js';
import { hurry, thumbOf } from '../view/thumbs.js';

const TABS = [
  {
    id: 'cells',
    name: 'Elemek',
    items: ELEMENTS.map(({ sign, name, group, hint }) => ({ group, name, hint, sign, item: { kind: 'cell', sign } })),
  },
  {
    id: 'props',
    name: 'Díszek',
    items: Object.entries(PROPS).map(([prop, { name, group }]) => ({ group, name, item: { kind: 'prop', prop } })),
  },
  {
    id: 'rooms',
    name: 'Termek',
    items: TEMPLATES.map((room) => ({
      group: 'Kattints egy teremre: lecseréli',
      name: room.name,
      item: { kind: 'room', room },
    })),
  },
];

let tab = 'cells',
  query = '';

const same = (a, b) =>
  a.kind === b.kind &&
  (a.kind === 'cell' ? a.sign === b.sign : a.kind === 'prop' ? a.prop === b.prop : a.room === b.room);

const search = h('input', {
  type: 'search',
  placeholder: 'Keresés',
  'aria-label': 'Keresés a palettán',
  oninput: () => {
    query = search.value.trim().toLowerCase();
    draw();
  },
});
const tabs = h('div', { class: 'tabs', role: 'tablist' }),
  body = h('div');
let tiles = []; // [gomb, elem]

export function startPalette() {
  $('palette').append(h('div', { class: 'head' }, tabs, search), body);
  on('item', () => {
    const kind = { cell: 'cells', prop: 'props', room: 'rooms' }[editor.item.kind];
    if (kind && kind !== tab && !query) {
      tab = kind;
      draw();
    } else mark();
  });
  draw();
}

function draw() {
  tabs.replaceChildren(
    ...TABS.map(({ id, name }) =>
      h(
        'button',
        {
          role: 'tab',
          'aria-selected': id === tab,
          class: id === tab && !query ? 'on' : '',
          onclick: () => {
            tab = id;
            query = search.value = '';
            draw();
          },
        },
        name,
      ),
    ),
  );
  const items = query
    ? TABS.flatMap((t) => t.items).filter(({ name, group }) => (name + ' ' + group).toLowerCase().includes(query))
    : TABS.find((t) => t.id === tab).items;
  const groups = Map.groupBy(items, ({ group }) => group);
  tiles = [];
  body.replaceChildren(
    ...[...groups].flatMap(([group, list]) => [
      h('h3', {}, group),
      h('div', { class: 'tiles' + (list[0].item.kind === 'room' ? ' rooms' : '') }, list.map(tileOf)),
    ]),
    ...(items.length ? [] : [h('h3', {}, 'Nincs ilyen.')]),
  );
  hurry(items.map(({ item }) => item));
  mark();
}

function mark() {
  for (const [button, item] of tiles) button.classList.toggle('on', same(item, editor.item));
}

function tileOf({ name, hint, sign, item }) {
  const canvas = h('canvas', { width: 160, height: item.kind === 'room' ? 90 : 160 });
  const button = h(
    'button',
    {
      class: 'tile' + (item.kind === 'room' ? ' wide' : ''),
      title: hint ?? name,
      onclick: () => {
        setItem(item);
        if (item.kind !== 'cell' || !['rect', 'fill'].includes(editor.tool)) setTool('brush');
      },
    },
    canvas,
    name,
    sign && h('span', { class: 'sign' }, sign),
  );
  if (item.kind === 'room') drawTemplate(canvas, item.room);
  else if (sign === '#' || sign === '.') drawSwatch(canvas, sign);
  else {
    const show = (thumb) => thumb && fit(canvas, thumb.image);
    show(thumbOf(item, show));
  }
  tiles.push([button, item]);
  return button;
}

function fit(canvas, image) {
  const ctx = canvas.getContext('2d'),
    k = Math.min(canvas.width / image.width, canvas.height / image.height, 1.6),
    w = image.width * k,
    height = image.height * k;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, (canvas.width - w) / 2, (canvas.height - height) / 2, w, height);
}

function drawSwatch(canvas, sign) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0c0a09';
  ctx.fillRect(0, 0, 160, 160);
  if (sign === '.') return;
  for (let y = 0; y < 6; y++)
    for (let x = -1; x < 5; x++) {
      ctx.fillStyle = ['#5d5046', '#6a5b4e', '#54483f'][(x * 7 + y * 5 + 21) % 3];
      ctx.fillRect(x * 40 + (y % 2) * 20 + 1, y * 30 + 1, 38, 28);
    }
}

function drawTemplate(canvas, { map }) {
  const ctx = canvas.getContext('2d');
  map
    .trim()
    .split('\n')
    .forEach((row, r) =>
      [...row.trim()].forEach((sign, c) => {
        ctx.fillStyle = sign === '#' ? '#6a5b4e' : '#0c0a09';
        ctx.fillRect(c * 10, r * 10, 10, 10);
        if ('#.'.includes(sign)) return;
        ctx.fillStyle = '#ffb547';
        ctx.fillRect(c * 10 + 2, r * 10 + 1, 6, 8);
      }),
    );
}
