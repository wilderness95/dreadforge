// A napló többi része: számok, sávok, táblázatok, a kiválasztott terem.
import { h, tipFor } from './dom.js';
import { causeName, clock, gradeName, gunName, isFoe, itemName, number, percent } from './names.js';
import { countBy, gradeOf, lengthOf, ranked, roomName, total } from './summary.js';

export const card = (title, ...content) => h('section', { class: 'card' }, h('h2', {}, title), ...content);
const quiet = (text) => h('p', { class: 'dim' }, text);

export function tiles({ runs, done, time, deaths, hurt, got, used }) {
  const list = [
    ['Menet', number(runs), `${number(done)} végigjátszva`],
    ['Játékidő', clock(time), `menetenként ${clock(time / runs)}`],
    ['Halál', number(deaths.length), `menetenként ${number(deaths.length / runs)}`],
    ['Elvesztett életerő', number(total(hurt)), `menetenként ${number(total(hurt) / runs)}`],
    ['Megivott gyógyital', number(used.potion ?? 0), `${number(got.potion ?? 0)} felvettből`],
  ];
  return h(
    'div',
    { class: 'tiles' },
    list.map(([label, value, note]) => h('div', {}, h('span', {}, label), h('b', {}, value), h('small', {}, note))),
  );
}

// Mi mennyit sebzett: sávok, közös nulláról.
export function causes({ hurt, deaths }) {
  const list = ranked(hurt),
    most = list[0]?.[1],
    fatal = countBy(deaths, 'by');
  if (!most) return card('Mi sebez', quiet('Eddig semmi nem sebzett meg.'));
  return card(
    'Mi sebez',
    quiet('Elvesztett életerő, mellette a halálok száma'),
    h(
      'div',
      { class: 'bars' },
      list.map(([cause, n]) =>
        tipFor(
          h(
            'div',
            { tabindex: 0 },
            h('span', {}, causeName(cause)),
            h('span', { class: 'track' }, h('i', { style: `width:${(n / most) * 100}%` }), h('b', {}, number(n))),
            h('small', {}, fatal[cause] ? `${fatal[cause]} halál` : ''),
          ),
          causeName(cause),
          () => [
            [number(n), 'elvesztett életerő'],
            [percent(n, total(hurt)), 'a teljes sebzésből'],
            [number(fatal[cause] ?? 0), 'halál'],
          ],
        ),
      ),
    ),
  );
}

const table = (heads, rows) =>
  h(
    'div',
    { class: 'scroll' },
    h(
      'table',
      {},
      h(
        'thead',
        {},
        h(
          'tr',
          {},
          heads.map((text) => h('th', { scope: 'col' }, text)),
        ),
      ),
      h(
        'tbody',
        {},
        rows.map((row) =>
          h(
            'tr',
            {},
            row.map((text) => h('td', {}, text)),
          ),
        ),
      ),
    ),
  );

export function gear({ shots, hits, got, used, ends }) {
  const items = [...new Set([...Object.keys(got), ...Object.keys(used)])];
  const left = (item) => (ends.length ? number(total(ends.map((end) => end.items?.[item] ?? 0)) / ends.length) : '–');
  return card(
    'Fegyverek, tárgyak',
    Object.keys(shots).length
      ? table(
          ['Fegyver', 'Lövés', 'Talált'],
          ranked(shots).map(([gun, n]) => [gunName(gun), number(n), percent(hits[gun] ?? 0, n)]),
        )
      : quiet('Egyetlen lövés sem dördült el.'),
    items.length > 0 &&
      table(
        ['Tárgy', 'Felvett', 'Elhasznált', 'Megmaradt a végén'],
        items.map((item) => [itemName(item), number(got[item] ?? 0), number(used[item] ?? 0), left(item)]),
      ),
  );
}

export function roomCard(room, onclose) {
  const foes = countBy(
      [...room.signs].filter(isFoe).map((sign) => ({ sign })),
      'sign',
    ),
    fired = total(room.shots);
  const list = (counters) =>
    ranked(counters)
      .map(([cause, n]) => `${causeName(cause)} ${number(n)}`)
      .join(', ') || '–';
  const facts = [
    ['Idő menetenként', room.runs ? clock(room.t / room.runs) : '–'],
    ['Belépés menetenként', room.runs ? number(room.in / room.runs) : '–'],
    ['Halál', list(countBy(room.deaths, 'by'))],
    ['Elvesztett életerő', list(room.hurt)],
    ['Itt él', list(foes)],
    ['Legyőzve', list(room.kills)],
    ['Lövés', fired ? `${number(fired)}, talált ${percent(total(room.hits), fired)}` : '–'],
    ['Megivott gyógyital', number(room.used.potion ?? 0)],
  ];
  return card(
    roomName(room),
    h(
      'dl',
      {},
      facts.map(([name, value]) => [h('dt', {}, name), h('dd', {}, value)]),
    ),
    h('button', { type: 'button', onclick: onclose }, 'Bezárás'),
  );
}

const FIRST = 5; // ennyi javaslat látszik rögtön

export function adviceCard(list, runs, onselect) {
  const items = (part) =>
    h(
      'ol',
      { class: 'advice' },
      part.map(({ room, title, texts }) =>
        h(
          'li',
          {},
          room ? h('button', { type: 'button', onclick: () => onselect(room) }, title) : h('strong', {}, title),
          texts.map(quiet),
        ),
      ),
    );
  return card(
    'Amit érdemes átnézni',
    list.length ? items(list.slice(0, FIRST)) : quiet('A számok alapján nincs kirívó hely ezen a pályán.'),
    list.length > FIRST &&
      h('details', { id: 'more' }, h('summary', {}, `További ${list.length - FIRST}`), items(list.slice(FIRST))),
    runs < 3 && quiet('Ez még kevés menet: jelzésnek jó, bizonyítéknak nem.'),
  );
}

const foldable = (id, title, ...content) => h('details', { class: 'card', id }, h('summary', {}, title), ...content);

export const roomTable = ({ rooms }) =>
  foldable(
    'rooms',
    'Minden terem táblázatban',
    table(
      ['Terem', 'Halál', 'Idő menetenként', 'Életerő', 'Belépés menetenként', 'Főleg ez sebzett'],
      rooms
        .filter((room) => room.runs)
        .sort((a, b) => b.deaths.length - a.deaths.length || b.t / b.runs - a.t / a.runs)
        .map((room) => [
          roomName(room),
          number(room.deaths.length),
          clock(room.t / room.runs),
          number(total(room.hurt)),
          number(room.in / room.runs),
          total(room.hurt) ? causeName(ranked(room.hurt)[0][0]) : '–',
        ]),
    ),
  );

const day = new Intl.DateTimeFormat('hu-HU', { dateStyle: 'medium', timeStyle: 'short' });

export const runTable = (runs) =>
  foldable(
    'runs',
    'Menetek',
    table(
      ['Mikor', 'Nehézség', 'Idő', 'Halál', 'Kiszabadítva', 'Kijutott'],
      [...runs]
        .reverse()
        .map((run) => [
          day.format(run.id),
          gradeName(gradeOf(run)),
          clock(lengthOf(run)),
          number(run.deaths.length),
          run.end ? `${run.end.free} / ${run.end.all}` : '–',
          run.done ? 'igen' : 'nem',
        ]),
    ),
  );
