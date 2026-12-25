// Próbajáték: a mentetlen pálya a böngésző tárolóján át jut a játékhoz (src/world/levels.js), és egy keretben indul.
// A játékos mentéséhez nem nyúl.
import { h, toast } from './dom.js';
import { findSigns } from './level/edit.js';
import { toGameLevel } from './level/file.js';
import { editor } from './state.js';
import { seedOf } from './view/stage.js';

const KEY = 'hamuakna-proba';
let box = null,
  kit = false;

export const isTrial = () => box !== null;

export function startTrial(start = null) {
  if (box) return;
  if (!start && !findSigns(editor.level, 'P').length)
    return toast('Nincs kezdőhely a pályán. Tegyél le egyet, vagy használd a „Próba innen” eszközt.', 'error');
  const frame = h('iframe', { title: 'Próbajáték', allow: 'autoplay' });
  const run = () => {
    const { level, index } = editor;
    localStorage.setItem(
      KEY,
      JSON.stringify({ level: { music: index, ...toGameLevel(level), seed: seedOf(level) }, start, kit }),
    );
    frame.src = '../index.html?proba';
  };
  frame.addEventListener('load', () => {
    frame.contentWindow.addEventListener('keydown', (event) => {
      if (event.code !== 'F2') return;
      event.preventDefault();
      stopTrial();
    });
    frame.contentWindow.focus();
  });
  box = h(
    'div',
    { class: 'trial' },
    h(
      'div',
      { class: 'bar' },
      h('button', { class: 'main', onclick: stopTrial }, 'Vissza a szerkesztőbe (F2)'),
      h('button', { onclick: run }, 'Elölről'),
      h(
        'label',
        { class: 'check' },
        h('input', {
          type: 'checkbox',
          checked: kit,
          onchange: ({ target }) => {
            kit = target.checked;
            run();
          },
        }),
        'Teljes felszereléssel',
      ),
      h('span', { class: 'dim' }, start ? 'A kiválasztott helyről indul.' : 'A kezdőhelyről indul.'),
    ),
    frame,
  );
  document.body.append(box);
  run();
}

export function stopTrial() {
  box?.remove();
  box = null;
}
