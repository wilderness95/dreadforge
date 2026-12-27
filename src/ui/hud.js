// Életerő, lendület, fegyver, a kiválasztott tárgy, kulcs, és a szövegek a kép alján. Ami ritkán változik, csak akkor látszik,
// amikor változik: a táska többi tárgya, a kiszabadított és a lelőtt emberek száma.
import { withKeys } from '../core/bindings.js';
import { isCheating } from '../core/cheats.js';
import { $ } from '../core/dom.js';
import { ITEMS } from '../../content/items/index.js';
import { GUNS } from '../../content/items/weapons.js';
import { LOCKS } from '../../content/levels/locks.js';
import { maxHp } from '../core/health.js';
import { game } from '../core/state.js';
import { topLevel } from '../core/weapons.js';
import { nextReward, streakWindow } from '../game/streak.js';
import { tasks } from '../game/tasks.js';

let strength = 0; // a legnagyobb életerő, ahogy legutóbb kirajzoltuk

export function hud() {
  const max = maxHp(),
    { hp } = game.player;
  $('hp').innerHTML = Array.from(
    { length: max },
    (_, i) => `<i class="${i + 1 <= hp ? 'on' : i < hp ? 'half' : ''}"></i>`,
  ).join('');
  if (max > strength && game.mode === 'play') reveal('hp', 'grown', 2);
  strength = max;
  $('hp').setAttribute('aria-label', 'Életerő: ' + hp + ' / ' + max);
  drawGun();
  drawItems();
  drawKeys();
  $('tasks').innerHTML = tasks()
    .map(
      ({ name, done, total }) => `<span class="${done < total ? '' : 'done'}">${name} <b>${done}/${total}</b></span>`,
    )
    .join('');
  const m = game.entities.filter((e) => e.k === 'M');
  count('hm', m.filter((e) => e.free).length + '/' + m.length);
  count('hd', game.stats.killed || 0);
  $('cheat').hidden = !isCheating();
}

const timers = {};

// Pár másodpercre láthatóvá teszi az elemet.
function reveal(id, name = 'show', time = 3) {
  $(id).classList.add(name);
  clearTimeout(timers[id]);
  timers[id] = setTimeout(() => $(id).classList.remove(name), time * 1000);
}

function count(id, value) {
  const old = $(id).textContent;
  if (old === `${value}`) return;
  $(id).textContent = value;
  if (game.mode === 'play') reveal(id + 'w');
}

const KEY_ICON = '<path d="M7 5a5 5 0 1 0 4.6 7H15v3h3v-3h3V9h-9.4A5 5 0 0 0 7 5Zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"/>';

function drawKeys() {
  $('keys').innerHTML = Object.entries(LOCKS)
    .filter(([lock]) => game.keys[lock])
    .map(([lock, { name, color }]) => {
      const n = game.keys[lock];
      return `<span title="${name}kulcs"><svg viewBox="0 0 24 24" fill="${color}" aria-label="${name}kulcs">${KEY_ICON}</svg>${n > 1 ? `<b>${n}</b>` : ''}</span>`;
    })
    .join('');
}

// A tárgysáv gombjai: kattintásra, koppintásra kiválasztják a tárgyat (input.js).
$('items').innerHTML = Object.entries(ITEMS)
  .map(
    ([kind, { icon, color }]) =>
      `<button data-item="${kind}" tabindex="-1"><svg viewBox="0 0 24 24" fill="${color}" aria-hidden="true">${icon}</svg><b></b></button>`,
  )
  .join('');

let bag = '';

function drawItems() {
  const now = JSON.stringify([game.selected, game.items]);
  if (now !== bag && game.mode === 'play') reveal('items', 'open', 2);
  bag = now;
  for (const button of $('items').children) {
    const kind = button.dataset.item,
      count = game.items[kind],
      isSelected = kind === game.selected;
    button.lastChild.textContent = count || '';
    button.classList.toggle('on', isSelected);
    button.classList.toggle('empty', !count);
    button.setAttribute('aria-pressed', isSelected);
    button.setAttribute('aria-label', `${ITEMS[kind].name}: ${count}`);
    button.title = ITEMS[kind].name;
  }
}

// A kezében lévő fegyver és a lőszere. Kattintásra, koppintásra a következőt veszi elő (input.js).
function drawGun() {
  const { name, icon } = GUNS[game.gun],
    ammo = game.ammo[game.gun],
    level = game.gunLevels[game.gun],
    top = topLevel(game.gun);
  const pips = Array.from({ length: top > 1 ? top : 0 }, (_, i) => `<u class="${i < level ? 'on' : ''}"></u>`).join('');
  $('gun').innerHTML =
    `<svg viewBox="0 0 24 24" fill="#a9b4c2" aria-hidden="true">${icon}</svg><i class="pips">${pips}</i><b>${ammo ?? ''}</b>`;
  $('gun').title = name;
  $('gun').setAttribute(
    'aria-label',
    'Fegyver: ' + name + (top > 1 ? `, ${level}. fokozat` : '') + (ammo === undefined ? '' : `, ${ammo} lövés`),
  );
}

// A felső pánt közepén a futó lendület: hányadik, mennyi ideje maradt, és mikor jön a következő ellátmány. Amíg
// nincs, a Végtelen Aknában a mélység áll ott. Minden lépésben lefut, ezért csak azt írja át, ami változott.
let shown = '';

export function drawStreak() {
  const { n, t, kinds } = game.streak,
    runs = n > 1,
    text = runs ? `×${n}` : game.endless ? `${game.endless.depth}. mélység` : '',
    box = $('streak');
  if (runs) {
    box.style.setProperty('--left', Math.max(0, t / streakWindow()).toFixed(3));
    box.classList.toggle('late', t < 2.5);
  }
  const state = text + kinds.length;
  if (state === shown) return;
  shown = state;
  box.hidden = !text;
  box.classList.toggle('runs', runs);
  box.classList.toggle('hot', n >= 5);
  box.querySelector('b').textContent = text;
  box.querySelector('small').textContent = runs ? `ellátmány: ×${nextReward(n)}${kinds.length > 1 ? ` · ${kinds.length} féle fogás` : ''}` : '';
  if (runs) box.querySelector('p').animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], 180);
}

export function say(t, d = 4) {
  $('msg').textContent = withKeys(t);
  $('msg').hidden = false;
  game.messageTime = d;
}
