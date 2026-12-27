// A fogáskönyv: a Fogások lap tartalma. Minden fogásnak három foka van aszerint, hányszor sikerült (content/feats.js).
import { FEATS, MASTERY } from '../../content/feats.js';
import { countOf } from '../game/feats.js';

const BOOK = Object.keys(FEATS).filter((feat) => FEATS[feat].name);

const rankOf = (feat) => MASTERY.filter((n) => countOf(feat) >= n).length;

export const bookNote = () => `${BOOK.filter((feat) => countOf(feat)).length} / ${BOOK.length}`;

// egy fogás, amelyik még sosem sikerült; a pálya végén ezt ajánlja
export function untried() {
  const open = BOOK.filter((feat) => !countOf(feat));
  return open.length ? FEATS[open[Math.floor(Math.random() * open.length)]] : null;
}

export function buildBook() {
  const list = document.createElement('ul');
  list.className = 'book';
  for (const feat of BOOK) {
    const { name, how, color } = FEATS[feat],
      n = countOf(feat),
      rank = rankOf(feat),
      next = MASTERY[rank];
    const row = document.createElement('li');
    row.className = n ? 'known' : '';
    row.style.setProperty('--color', color);
    const pips = Object.assign(document.createElement('i'), {
      innerHTML: MASTERY.map((_, i) => `<u class="${i < rank ? 'on' : ''}"></u>`).join(''),
    });
    pips.setAttribute('role', 'img');
    pips.setAttribute('aria-label', `${rank} / ${MASTERY.length} fok`);
    const count = n ? (next ? `${n} / ${next}` : `${n}×`) : 'még sosem';
    row.append(
      Object.assign(document.createElement('b'), { textContent: name }),
      pips,
      Object.assign(document.createElement('small'), { textContent: count }),
      Object.assign(document.createElement('span'), { textContent: how }),
    );
    list.append(row);
  }
  return list;
}
