// A pálya végi értékelés lapjának tartalma: érem és az eredmények.
import { SFX } from '../../content/sounds/effects.js';
import { nextStrength, rescued } from '../core/health.js';
import { gradeOf } from '../game/grade.js';
import { GRADES } from '../../content/rewards.js';
import { untried } from './feat-book.js';

const pad = (n) => String(n).padStart(2, '0');
export const clock = (t) => `${Math.floor(t / 60)}:${pad(Math.floor(t % 60))}`;

// best: az eddigi legjobb eredmény ezen a pályán, ha volt már
export function buildSummary(result, best) {
  const grade = gradeOf(result.score);
  return build(rowsOf(result, best), grade, grade.name);
}

// Végtelen Akna: az érem közepén a mélység áll
export function buildDepth(result, best) {
  const { depth, saved, kills, streak, score, isRecord } = result,
    metal = GRADES[[...DEEP, 0].findIndex((from) => depth >= from)];
  const rows = [
    ['Pontszám', `${score}`, isRecord ? 'új rekord' : best?.score ? `a rekord: ${best.score}` : ''],
    ['Kiszabadítva', `${saved}`],
    ['Leterítve', `${kills}`],
    streak > 1 && ['Lendület', `×${streak}`],
    tryRow(),
  ].filter(Boolean);
  return build(rows, { ...metal, name: `${depth}. mélység`, number: depth }, `${depth}. mélység`);
}
const DEEP = [12, 7, 3]; // ettől a mélységtől arany, acél, vas

// a legtöbb játékos két-három fogásnál leragad: mutat egyet, amelyik még nem volt
function tryRow() {
  const feat = untried();
  return feat && ['Próbáld ki', feat.name, feat.how];
}

function build(rows, grade, caption) {
  const box = document.createElement('section'),
    list = document.createElement('dl');
  box.className = 'summary';
  rows.forEach(([name, value, note], i) => {
    const row = document.createElement('div');
    row.style.setProperty('--i', i);
    for (const [tag, text] of [
      ['dt', name],
      ['dd', value],
      ['small', note],
    ])
      if (text) row.append(Object.assign(document.createElement(tag), { textContent: text }));
    list.append(row);
  });
  const medal = document.createElement('figure');
  medal.innerHTML = drawMedal(grade);
  medal.append(Object.assign(document.createElement('figcaption'), { textContent: caption }));
  medal.addEventListener('animationstart', () => setTimeout(() => medal.isConnected && SFX.clang(), 180));
  box.append(medal, list);
  return box;
}

function rowsOf({ saved, total, secrets, secretsTotal, t, deaths, killed, streak, feats, score }, best) {
  const isRecord = best && t < best.t;
  return [
    ['Pontszám', `${score} / 100`, best && score > best.score ? 'új csúcs' : goalOf(score)],
    streak > 1 && ['Lendület', `×${streak}`, best && streak > (best.streak ?? 0) ? 'új csúcs' : ''],
    [
      'Kiszabadítva',
      `${saved} / ${total}`,
      total - saved ? `${total - saved} ember még lent van` : 'mindenki kijutott',
    ],
    secretsTotal && [
      'Titkos hely',
      `${secrets} / ${secretsTotal}`,
      secretsTotal - secrets ? 'a vízesések mögött érdemes keresni' : 'mindet megtaláltad',
    ],
    ['Elesett', deaths ? `${deaths}×` : 'egyszer sem'],
    killed && ['Általad halt meg', `${killed} ember`],
    feats > 1 && ['Fogások', `${feats} féle`],
    ['Idő', clock(t), isRecord ? 'új csúcs' : best ? `a legjobb: ${clock(best.t)}` : ''],
    tryRow(),
  ].filter(Boolean);
}

// mennyi hiányzik a következő éremig
export function goalOf(score) {
  const above = [...GRADES].reverse().find(({ from }) => from > score);
  return above ? `még ${above.from - score} pont: ${above.name}` : 'ennél nincs feljebb';
}

// amivel a következő pályán számolhat
export function strengthNote() {
  const all = rescued(),
    next = nextStrength();
  return next
    ? `Eddig ${all} embert hoztál ki. Még ${next - all}, és több sebet bírsz el.`
    : `Eddig ${all} embert hoztál ki.`;
}

// Kovácsolt érem: fogazott perem, benne üllő és kalapács.
function drawMedal({ name, number, metal: [light, middle, dark] }) {
  const teeth = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2,
      at = (r, d) => `${(100 + Math.cos(a + d) * r).toFixed(1)} ${(100 + Math.sin(a + d) * r).toFixed(1)}`;
    return `${i ? 'L' : 'M'}${at(88, -0.13)}L${at(97, -0.07)}L${at(97, 0.07)}L${at(88, 0.13)}`;
  }).join('');
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${name} fokozat">
    <defs>
      <linearGradient id="rim" x1=".15" y1="0" x2=".8" y2="1"><stop stop-color="${light}"/><stop offset=".45" stop-color="${middle}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <linearGradient id="bed" x1=".8" y1="1" x2=".2" y2="0"><stop stop-color="${light}"/><stop offset=".4" stop-color="${middle}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <radialGradient id="face" cx=".36" cy=".28" r=".85"><stop stop-color="${middle}"/><stop offset=".6" stop-color="${dark}"/><stop offset="1" stop-color="#0c0806"/></radialGradient>
    </defs>
    <path d="${teeth}Z" fill="url(#rim)"/>
    <circle cx="100" cy="100" r="79" fill="url(#bed)"/>
    <circle cx="100" cy="100" r="72" fill="url(#face)"/>
    <circle cx="100" cy="100" r="64" fill="none" stroke="${middle}" stroke-width="1.5" stroke-dasharray="1 6.6" stroke-linecap="round"/>
    ${number ? `<text x="100" y="133" text-anchor="middle" fill="url(#rim)" stroke="#0c0806" stroke-width="2" paint-order="stroke" font-family="Saira Stencil One, Impact, sans-serif" font-size="94">${number}</text>` : anvil(light)}
  </svg>`;
}

const anvil = (light) => `<g fill="url(#rim)" stroke="#0c0806" stroke-width="1.6" stroke-linejoin="round">
      <path d="M52 104h88c0 15-13 20-27 21v9l14 12v8H74v-8l13-12v-9c-18-1-31-8-35-21Z"/>
      <path d="m112 91 7-5-42-48-8 7Z"/>
      <path d="m53 57 28-27 14 4 3 11-28 26-12-2Z"/>
    </g>
    <path d="M56 107h80" stroke="${light}" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
