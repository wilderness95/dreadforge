// Életerő, bomba, kulcs, rabok és az üzenetsáv.
import { $ } from '../core/dom.js';
import { CHARACTERS } from '../core/characters.js';
import { game } from '../core/state.js';

export function hud() {
  const max = CHARACTERS.hero.body.hp;
  $('hp').innerHTML = Array.from({ length: max }, (_, i) => `<i class="${i < game.player.hp ? 'on' : ''}"></i>`).join(
    '',
  );
  $('hp').setAttribute('aria-label', 'Életerő: ' + game.player.hp + ' / ' + max);
  $('hb').textContent = game.bombCount;
  $('hk').textContent = game.keyCount;
  const m = game.entities.filter((e) => e.k === 'M');
  $('hm').textContent = m.filter((e) => e.free).length + '/' + m.length;
  const kd = m.filter((e) => e.dead).length;
  $('hd').textContent = kd;
  $('hdw').hidden = !kd;
}

const TOUCH = matchMedia('(pointer:coarse)').matches;

export function say(t, d = 4) {
  if (TOUCH)
    t = t
      .replace('Az E gombbal', 'A Használ gombbal')
      .replace(/^E:/, 'Használ:')
      .replace('Q-val', 'A Bomba gombbal')
      .replace(/ ?Q: bomba!/, ' Dobj bombát!')
      .replace('Dobás: Q', 'Dobás: Bomba');
  $('msg').textContent = t;
  $('msg').hidden = false;
  game.messageTime = d;
}
