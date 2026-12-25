// A játékos saját zenefájlja: csak a saját böngészőjében marad.
import { $ } from '../core/dom.js';
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { refreshMenu } from '../ui/menu.js';
import { sound } from './state.js';

export let own = null; // { a: a lejátszó, f: a fájlok, i: melyik szól, u: a címe }

const idb = (mode, work) =>
  new Promise((ok, no) => {
    try {
      const o = indexedDB.open('hamuakna', 1);
      o.onupgradeneeded = () => o.result.createObjectStore('z');
      o.onerror = no;
      o.onsuccess = () => {
        const t = o.result.transaction('z', mode),
          q = work(t.objectStore('z'));
        t.oncomplete = () => ok(q.result);
        t.onerror = no;
      };
    } catch (e) {
      no(e);
    }
  });

// több fájlnál pályánként másik szól
function playForLevel() {
  const i = game.levelIndex % own.f.length;
  if (own.i === i) return;
  own.i = i;
  own.a.pause();
  if (own.u) URL.revokeObjectURL(own.u);
  own.a.src = own.u = URL.createObjectURL(own.f[i]);
}

function setOwn(files) {
  if (own) {
    own.a.pause();
    if (own.u) URL.revokeObjectURL(own.u);
    own = null;
  }
  $('mn').textContent = '';
  if (files) {
    const a = new Audio();
    a.loop = true;
    a.volume = Math.min(1, settings.volume * settings.music);
    own = { a, f: files, i: -1 };
    a.onerror = () => {
      setOwn(null);
      $('mn').textContent = 'Ezt a fájlt a böngésző nem tudja lejátszani.';
    };
    playForLevel();
  }
  refreshMenu();
}

function pick(list) {
  const files = [...list]
    .filter((x) => /^audio|^video.(mp4|webm|ogg)/.test(x.type) || /[.](mp3|ogg|wav|flac|m4a|opus)$/i.test(x.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'hu', { numeric: true }));
  if (!files.length) return;
  setOwn(files);
  idb('readwrite', (s) => s.put(files, 'f2')).catch(() => {});
}

export const chooseOwn = () => $('mf').click();

export function removeOwn() {
  setOwn(null);
  idb('readwrite', (s) => s.delete('f2')).catch(() => {});
}

$('mf').onchange = (e) => {
  pick(e.target.files);
  e.target.value = '';
};
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => {
  e.preventDefault();
  pick(e.dataTransfer.files);
});

idb('readwrite', (s) => s.delete('f')).catch(() => {});
idb('readonly', (s) => s.get('f2'))
  .then((files) => {
    if (files && !own) setOwn(Array.isArray(files) ? files : [files]);
  })
  .catch(() => {});

setInterval(() => {
  if (!own) return;
  playForLevel();
  const wanted = game.mode !== 'pause' && !sound.muted && sound.ctx;
  if (wanted && own.a.paused) own.a.play().catch(() => {});
  else if (!wanted && !own.a.paused) own.a.pause();
}, 150);
