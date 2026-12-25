// Betöltőcsík a panelen. Amíg látszik, az indítógombok nem. Az index.html már eleve ezzel az állapottal nyílik meg.
import { $ } from '../core/dom.js';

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

export const hideLoading = () => $('ov').classList.remove('loading');

export function failLoading(message) {
  $('load').hidden = true;
  $('mn').textContent = message;
}
