// A főnök névtáblája: fekete sávok a kép tetején és alján, közte a neve. A mondata a lenti sávban olvasható (hud.js, say).
import { $ } from '../core/dom.js';

const box = $('film');

export function showTitle(name, title) {
  box.querySelector('b').textContent = name;
  box.querySelector('i').textContent = title;
  $('stage').classList.add('filming');
}

export const hideTitle = () => $('stage').classList.remove('filming');
