// A játéknapló lapja: a játék ugyanebben a böngészőben gyűjtött adatait mutatja (src/game/journal.js).
import { DIFFICULTIES } from '../../content/difficulty.js';
import { LEVELS } from '../../content/levels/index.js';
import { clearJournal, readRuns, tidyRuns, writeRuns } from '../../src/game/journal-store.js';
import { adviceFor } from './advice.js';
import { $, h, redraw } from './dom.js';
import { levelMap, MEASURES } from './map.js';
import { pickRuns, summarize } from './summary.js';
import { adviceCard, card, causes, gear, roomCard, roomTable, runTable, tiles } from './views.js';

let runs = readRuns();

// a legutóbb játszott pályán nyílik ki
const latest = LEVELS.findIndex(({ name, was }) => [name, was].includes(runs.at(-1)?.level));
const chosen = { level: Math.max(0, latest), grade: '', last: 0, measure: 'deaths', room: null };

function choose(change) {
  Object.assign(chosen, change);
  redraw(show);
}

/* ---------- szűrők, fájl ---------- */

const select = (id, label, options, value, onpick) =>
  h(
    'label',
    {},
    label,
    h(
      'select',
      { id, onchange: (e) => onpick(e.target.value) },
      options.map(([key, name]) => h('option', { value: key, selected: String(key) === String(value) }, name)),
    ),
  );

function showFilters() {
  const played = ({ name, was }) => runs.filter((run) => run.level === name || (was && run.level === was)).length;
  $('filters').replaceChildren(
    select(
      'level',
      'Pálya',
      LEVELS.map((level, i) => [i, `${level.name} (${played(level)})`]),
      chosen.level,
      (level) => choose({ level: +level, room: null }),
    ),
    select(
      'grade',
      'Nehézség',
      [['', 'mind'], ...Object.entries(DIFFICULTIES).map(([id, { name }]) => [id, name])],
      chosen.grade,
      (grade) => choose({ grade, room: null }),
    ),
    select(
      'last',
      'Menetek',
      [
        [0, 'mind'],
        [5, 'az utolsó öt'],
        [1, 'csak az utolsó'],
      ],
      chosen.last,
      (last) => choose({ last: +last, room: null }),
    ),
  );
}

const say = (text) => ($('note').textContent = text);

function download() {
  const file = new Blob([JSON.stringify({ hamuakna: 'naplo', runs })], { type: 'application/json' }),
    link = h('a', { href: URL.createObjectURL(file), download: 'hamuakna-naplo.json' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function upload(e) {
  const [file] = e.target.files;
  e.target.value = '';
  if (!file) return;
  let found = [];
  try {
    found = tidyRuns(JSON.parse(await file.text())?.runs);
  } catch {}
  if (!found.length) return say('Ebben a fájlban nincs játéknapló.');
  writeRuns([...readRuns(), ...found]);
  refresh();
  say(`Beolvasva: ${found.length} menet.`);
}

function remove() {
  if (!confirm('Töröljem a teljes játéknaplót? A mentéseid megmaradnak, de a napló nem hozható vissza.')) return;
  clearJournal();
  refresh();
  say('A napló üres.');
}

const picker = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: upload });
const showActions = () =>
  $('actions').replaceChildren(
    h('button', { type: 'button', onclick: download, disabled: !runs.length }, 'Letöltés'),
    h('button', { type: 'button', onclick: () => picker.click() }, 'Beolvasás'),
    h('button', { type: 'button', onclick: remove, disabled: !runs.length }, 'Törlés'),
    picker,
  );

/* ---------- a lap ---------- */

function show() {
  showFilters();
  showActions();
  const level = LEVELS[chosen.level],
    { runs: picked, stale } = pickRuns(runs, level, chosen);
  const old =
    stale > 0 && h('p', { class: 'dim' }, `${stale} menet a pálya egy korábbi változatán készült, az nem számít bele.`);
  if (!picked.length)
    return $('page').replaceChildren(
      card(
        runs.length ? 'Ehhez a szűréshez nincs menet' : 'Még üres a napló',
        h(
          'p',
          {},
          'Játssz egyet: a játék magától feljegyzi, hol mennyi ideig jártál, mi sebzett meg, és hol estél el.',
        ),
        old,
        h('p', {}, h('a', { href: '../' }, 'A játék megnyitása')),
      ),
    );

  const summary = summarize(level, picked),
    find = (room) => room && summary.rooms.find(({ rx, ry }) => rx === room.rx && ry === room.ry),
    selected = find(chosen.room);
  const pick = (room) => choose({ room: selected === room ? null : room });
  $('page').replaceChildren(
    tiles(summary),
    h(
      'div',
      { class: 'split' },
      h(
        'div',
        { class: 'column' },
        h(
          'div',
          { class: 'card' },
          h(
            'div',
            { class: 'tabs', role: 'group', 'aria-label': 'Mit mutasson a térkép' },
            Object.entries(MEASURES).map(([measure, { name }]) =>
              h(
                'button',
                {
                  type: 'button',
                  id: `by-${measure}`,
                  'aria-pressed': String(measure === chosen.measure),
                  onclick: () => choose({ measure }),
                },
                name,
              ),
            ),
          ),
          levelMap(summary, { measure: chosen.measure, selected, onselect: pick }),
          old,
        ),
        h('div', { class: 'pair' }, causes(summary), gear(summary)),
      ),
      h(
        'div',
        { class: 'column' },
        selected && roomCard(selected, () => choose({ room: null })),
        adviceCard(adviceFor(summary), summary.runs, (room) => choose({ room })),
      ),
    ),
    roomTable(summary),
    runTable(picked),
  );
}

function refresh() {
  runs = readRuns();
  redraw(show);
}

// ha közben a másik lapon megy a játék, a napló magától frissül
addEventListener('storage', refresh);
$('filters').addEventListener('submit', (e) => e.preventDefault());
show();
