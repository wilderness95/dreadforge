// A játék pályái. Ha az editorból próbálják a pályát (index.html?proba), akkor csak az az egy, a böngésző tárolójából.
import { LEVELS as ALL } from '../../content/levels/index.js';

// { level: a pálya, start: { x, y } vagy null, kit: teljes felszereléssel-e }; rendes játékban null
export const trial = new URLSearchParams(location.search).has('proba') ? read() : null;

export const LEVELS = trial ? [trial.level] : ALL;

function read() {
  try {
    return JSON.parse(localStorage.getItem('hamuakna-proba'));
  } catch {
    return null;
  }
}
