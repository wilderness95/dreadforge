// A menü motorja: lapokat mutat egymás fölött, és billentyűvel, egérrel is kezelhető. A lapok: pages.js
//
// Egy lap: { title, text, items, body, leave, look }
//   items   függvény, ami a sorokat adja:
//             { label, run }                         gomb (id, disabled, note: szöveg a jobb szélen)
//             { label, note, art, tag, run }           kártya: rajz (SVG), név, leírás; tag: kis szöveg a sarkában
//             { label, value: () => szöveg, change: (irány) => … }   ← → váltja, kattintásra a következő jön
//             { label, share: () => 0–1, set: (0–1) => … }           csúszka
//   body    függvény, ami a sorok fölé egy elemet ad (például táblázatot)
//   leave   ez történik, ha a legalsó lapról visszalépnek
//   look    CSS-osztály a panelre
//   row     a sorai egymás mellett állnak: a ← → is lépked köztük
//   calm    ennyi másodpercig nem választ: harc közben nyíló lapon a még nyomva tartott gomb ne döntsön helyette
import { startAudio } from '../audio/engine.js';
import { $ } from '../core/dom.js';

const box = $('menu');
let pages = [],
  items = [],
  openedAt = 0;

export const isMenuOpen = () => !$('ov').hidden;

export function openMenu(page) {
  pages = [page];
  openedAt = performance.now();
  $('ov').hidden = false;
  $('msg').hidden = $('talk').hidden = true;
  document.body.classList.remove('playing');
  show();
}

export function closeMenu() {
  pages = items = [];
  $('ov').hidden = true;
  document.activeElement?.blur();
  document.body.classList.add('playing');
}

export function enterPage(page) {
  pages.at(-1).at = focused();
  pages.push(page);
  show();
}

export function back() {
  if (pages.length < 2) return pages[0]?.leave?.();
  pages.pop();
  show();
}

export function refreshMenu() {
  if (!isMenuOpen() || !pages.length) return;
  pages.at(-1).at = focused();
  show();
}

// Az utoljára választott soron áll meg, új lapon az elsőn.
export function focusMenu() {
  const at = pages.at(-1)?.at ?? 0;
  (rows()[at]?.disabled ? rows().find((row) => !row.disabled) : rows()[at])?.focus({ preventScroll: true });
  $('ov').scrollTop = 0; // a hosszú lap is az elején nyílik
}

// A következő leütött billentyűt nem a menü kapja, hanem ez (átállítás). Lapváltáskor magától elmúlik.
let listening = null;
export const listen = (heard) => (listening = heard);

const rows = () => [...box.children].map((row) => row.querySelector('input') ?? row);
const focused = () => Math.max(0, rows().indexOf(document.activeElement));

function show() {
  listening = null;
  const page = pages.at(-1),
    loading = $('ov').classList.contains('loading');
  $('ov').className = page.look ?? '';
  $('ov').classList.toggle('loading', loading);
  box.className = page.wide ? 'wide' : '';
  $('ot').textContent = page.title;
  const text = typeof page.text === 'function' ? page.text() : (page.text ?? '');
  $('op').textContent = text;
  $('op').hidden = !text;
  $('ov').querySelector('.body')?.remove();
  if (page.body) {
    const body = page.body();
    body.classList.add('body');
    box.before(body);
  }
  items = page.items().filter(Boolean);
  if (pages.length > 1) items.push({ label: 'Vissza', run: back });
  box.replaceChildren(...items.map(buildRow));
  focusMenu();
}

function buildRow(item) {
  const label = document.createElement('span');
  label.textContent = item.label;
  if (item.share) return buildSlider(item, label);
  const row = document.createElement('button');
  if (item.id) row.id = item.id;
  row.disabled = !!item.disabled;
  row.append(label);
  const note = item.value?.() ?? (typeof item.note === 'function' ? item.note() : item.note);
  if (item.art) buildCard(row, item, note);
  else if (note) row.append(Object.assign(document.createElement('b'), { textContent: note }));
  row.onclick = () => {
    startAudio();
    if (performance.now() - openedAt < (pages.at(-1)?.calm ?? 0) * 1000) return;
    if (!item.change) return item.run();
    item.change(1);
    refreshMenu();
  };
  row.onpointermove = () => document.activeElement === row || row.focus();
  return row;
}

function buildCard(row, { art, tag }, note) {
  row.className = 'card';
  const picture = Object.assign(document.createElement('i'), { innerHTML: art });
  if (tag) picture.append(Object.assign(document.createElement('em'), { textContent: tag }));
  row.prepend(picture);
  row.append(Object.assign(document.createElement('p'), { textContent: note }));
}

function buildSlider({ share, set }, label) {
  const row = document.createElement('label'),
    input = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 100, step: 5 });
  input.value = share() * 100;
  input.style.setProperty('--share', share());
  input.oninput = () => {
    startAudio();
    input.style.setProperty('--share', input.value / 100);
    set(input.value / 100);
  };
  row.append(label, input);
  return row;
}

const STEP = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 },
  TURN = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 };

// Igaz, ha a billentyűt a menü elhasználta.
export function menuKey(e) {
  if (!isMenuOpen()) return false;
  if ($('ov').classList.contains('loading')) return true;
  if (listening) {
    e.preventDefault();
    if (!e.repeat) listening(e);
    return true;
  }
  // aki még a harcból tartja nyomva a gombot, az ne válasszon vele véletlenül
  if (e.repeat && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) {
    e.preventDefault();
    return true;
  }
  if (isGrid() && (STEP[e.code] || TURN[e.code])) stepTo(TURN[e.code] ?? 0, STEP[e.code] ?? 0);
  else if (STEP[e.code]) step(STEP[e.code]);
  else if (TURN[e.code] && pages.at(-1)?.row) step(TURN[e.code]);
  else if (TURN[e.code]) turn(TURN[e.code]);
  else if (['Escape', 'Backspace', 'KeyP'].includes(e.code)) {
    if (!e.repeat) back();
  } else return false;
  e.preventDefault();
  return true;
}

// Több hasábban állnak-e a sorok (menu.css)?
function isGrid() {
  const { display, gridTemplateColumns } = getComputedStyle($('menu'));
  return display === 'grid' && gridTemplateColumns.split(' ').length > 1;
}

// Hasáboknál a nyíl arra a választható sorra lép, amelyik a képernyőn abban az irányban a legközelebb van.
function stepTo(dx, dy) {
  const all = rows().filter((row) => !row.disabled),
    from = document.activeElement;
  if (!all.includes(from)) return all[0]?.focus();
  const { left, top } = from.getBoundingClientRect();
  let best,
    least = Infinity;
  for (const row of all) {
    const r = row.getBoundingClientRect(),
      x = r.left - left,
      y = r.top - top,
      ahead = x * dx + y * dy,
      far = ahead + 3 * Math.abs(x * dy + y * dx);
    if (ahead > 4 && far < least) [best, least] = [row, far];
  }
  best?.focus();
}

function step(d) {
  const all = rows();
  let i = rows().includes(document.activeElement) ? focused() : -d;
  do i = (i + d + all.length) % all.length;
  while (all[i].disabled);
  all[i].focus();
}

function turn(d) {
  const row = rows()[focused()],
    item = items[focused()];
  if (item?.share) {
    row.value = +row.value + d * 5;
    row.oninput();
  } else if (item?.change) {
    item.change(d);
    refreshMenu();
  }
}
