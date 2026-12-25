// Betöltőcsík a menü helyén. Az index.html már eleve ezzel az állapottal nyílik meg.
import { $ } from '../core/dom.js';
import { focusMenu } from './menu.js';

export function showLoading() {
  setLoading(0);
  $('ov').classList.add('loading');
}

// share: 0 és 1 közötti szám
export function setLoading(share) {
  const percent = Math.round(share * 100);
  $('load').setAttribute('aria-valuenow', percent);
  $('load').style.setProperty('--share', share);
  $('loadText').textContent = `Betöltés… ${percent}%`;
}

export function hideLoading() {
  $('ov').classList.remove('loading');
  focusMenu();
}

export function failLoading(message) {
  $('load').hidden = true;
  $('mn').textContent = message;
}
