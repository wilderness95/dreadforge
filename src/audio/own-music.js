// A játékos saját zenefájlja: csak a saját böngészőjében marad.
import { $ } from '../core/dom.js';
import { game } from '../core/state.js';

export let own = null;

export const idb = (m, f) =>
  new Promise((ok, no) => {
    try {
      const o = indexedDB.open('hamuakna', 1);
      o.onupgradeneeded = () => o.result.createObjectStore('z');
      o.onerror = no;
      o.onsuccess = () => {
        const t = o.result.transaction('z', m),
          q = f(t.objectStore('z'));
        t.oncomplete = () => ok(q.result);
        t.onerror = no;
      };
    } catch (e) {
      no(e);
    }
  });

export function playForLevel() {
  if (!own) return;
  const i = game.levelIndex % own.f.length;
  if (own.i === i) return;
  own.i = i;
  own.a.pause();
  if (own.u) URL.revokeObjectURL(own.u);
  own.a.src = own.u = URL.createObjectURL(own.f[i]);
  $('mn').textContent =
    'Szól: ' + own.f[i].name + (own.f.length > 1 ? ` (${i + 1}. pálya, összesen ${own.f.length} fájl)` : '');
}

export function setOwn(f) {
  if (own) {
    own.a.pause();
    if (own.u) URL.revokeObjectURL(own.u);
    own = null;
  }
  $('mn').textContent = '';
  $('mx').hidden = !f;
  if (f) {
    const a = new Audio();
    a.loop = true;
    a.volume = 0.6;
    own = { a, f, i: -1, on: true };
    a.onerror = () => {
      setOwn(null);
      $('mn').textContent = 'Ezt a fájlt a böngésző nem tudja lejátszani.';
    };
    playForLevel();
  }
}

export const pick = (l) => {
  const f = [...l]
    .filter((x) => /^audio|^video.(mp4|webm|ogg)/.test(x.type) || /[.](mp3|ogg|wav|flac|m4a|opus)$/i.test(x.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'hu', { numeric: true }));
  if (!f.length) return;
  setOwn(f);
  idb('readwrite', (s) => s.put(f, 'f2')).catch(() => {});
};
