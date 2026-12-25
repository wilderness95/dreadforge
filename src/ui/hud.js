// Életerő, bomba, kulcs, rabok és az üzenetsáv.
import { $ } from '../core/dom.js';
import { ITEMS } from '../../content/items/index.js';
import { CHARACTERS } from '../core/characters.js';
import { game } from '../core/state.js';

export function hud() {
  const max = CHARACTERS.hero.body.hp;
  $('hp').innerHTML = Array.from({ length: max }, (_, i) => `<i class="${i < game.player.hp ? 'on' : ''}"></i>`).join(
    '',
  );
  $('hp').setAttribute('aria-label', 'Életerő: ' + game.player.hp + ' / ' + max);
  drawItems();
  $('hk').textContent = game.keyCount;
  const m = game.entities.filter((e) => e.k === 'M');
  $('hm').textContent = m.filter((e) => e.free).length + '/' + m.length;
  const kd = m.filter((e) => e.dead).length;
  $('hd').textContent = kd;
  $('hdw').hidden = !kd;
}

// A tárgysáv gombjai: kattintásra, koppintásra kiválasztják a tárgyat (input.js).
$('items').innerHTML = Object.entries(ITEMS)
  .map(
    ([kind, { icon, color }], i) =>
      `<button data-item="${kind}" tabindex="-1"><svg viewBox="0 0 24 24" fill="${color}" aria-hidden="true">${icon}</svg><small>${i + 1}</small><b></b></button>`,
  )
  .join('');

function drawItems() {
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

const TOUCH = matchMedia('(pointer:coarse)').matches;

export function say(t, d = 4) {
  if (TOUCH)
    t = t
      .replace('Az E gombbal', 'A Használ gombbal')
      .replace(/(^|\s)E:/, '$1Használ:')
      .replace(/Kiválasztás: \d, használat: Q/, 'Koppints rá fent, aztán: Tárgy')
      .replace('Nyilakkal repül, Q-ra robban', 'A nyilakkal repül, a Tárgy gombra robban')
      .replace(/\bQ\b/g, 'Tárgy');
  $('msg').textContent = t;
  $('msg').hidden = false;
  game.messageTime = d;
}
