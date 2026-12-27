// A képességkártyák rajzai (content/endless.js, PERKS). Mindegyik egy kis kép: sugaras háttér, előtte kovácsolt forma. A
// fegyvereké a felső pánt jeleiből készül (content/items/weapons.js).
import { GUNS } from '../../content/items/weapons.js';

const INK = '#0b0705';
const edge = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`;

const rivets = (...at) =>
  at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#f0e2c4" stroke="${INK}" stroke-width="1"/>`).join('');

const gun = (kind, x, y, s, turn) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s}) translate(-12 -11)" fill="url(#steel)" stroke="${INK}" stroke-width=".5" stroke-linejoin="round">${GUNS[kind].icon}</g>`;

const shell = (x, y, turn) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})" ${edge}><rect x="-5" y="-16" width="10" height="20" fill="#b8341f"/><rect x="-6" y="2" width="12" height="8" fill="url(#brass)"/></g>`;

const flame = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0-48C18-24 40-12 34 18 30 40 14 48 0 48-18 48-34 36-34 16-34 0-24-6-22-20-14-14-12-8-12-2-4-12 2-26 0-48Z" fill="#c8330f" ${edge}/>
  <path d="M2-22C12-6 24 4 20 22 17 36 9 42 0 42-12 42-22 33-21 20-20 8-13 6-11-3-6 2-5 6-4 10 1 2 4-8 2-22Z" fill="#ff8a1f"/>
  <path d="M2 4C8 12 12 18 10 27 8 35 4 38 0 38-6 38-11 33-10 26-9 19-5 18-4 12-1 15 0 17 0 19 2 15 3 10 2 4Z" fill="#ffe69a"/></g>`;

const bomb = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 26})">
  <path d="M10-24C14-40 30-34 30-46" fill="none" stroke="${INK}" stroke-width="7"/><path d="M10-24C14-40 30-34 30-46" fill="none" stroke="#c9a86c" stroke-width="3.4"/>
  <path d="M30-60 33-51 42-53 36-46 42-39 33-41 30-32 27-41 18-39 24-46 18-53 27-51Z" fill="#ffd35c" stroke="#ff7a1f" stroke-width="1.6"/>
  <circle r="26" fill="url(#iron)" ${edge}/><rect x="2" y="-31" width="16" height="10" rx="2" transform="rotate(14)" fill="url(#steel)" ${edge}/>
  <path d="M-16-8A18 18 0 0 1-4-18" fill="none" stroke="#cfd8e0" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>`;

// [a háttér színe, a rajz]
const ART = {
  sziv: [
    '#a8321c',
    `<path d="M80 108C38 80 30 58 36 42 42 24 68 22 80 42 92 22 118 24 124 42 130 58 122 80 80 108Z" fill="url(#steel)" ${edge}/>
     <g fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M80 42 73 60 86 74 79 107M35 52 73 60M125 50 86 74"/></g>
     <g fill="none" stroke="#ff5a2a" stroke-width="2" stroke-linejoin="round"><path d="M80 42 73 60 86 74 79 107M35 52 73 60M125 50 86 74"/></g>
     ${rivets([46, 44], [62, 36], [98, 36], [114, 44], [66, 52], [94, 56], [50, 64], [66, 80], [96, 84], [110, 66])}`,
  ],
  lanc: [
    '#3d6a86',
    `<g transform="translate(20 6) rotate(36)">${[0, 1, 2, 3]
      .map(
        (i) =>
          `<rect x="${i * 30}" y="-9" width="30" height="18" rx="9" fill="none" stroke="${INK}" stroke-width="9"/><rect x="${i * 30}" y="-9" width="30" height="18" rx="9" fill="none" stroke="url(#steel)" stroke-width="5"/><rect x="${i * 30 + 20}" y="-3.4" width="22" height="6.8" rx="3.4" fill="url(#iron)" stroke="${INK}" stroke-width="1.8"/>`,
      )
      .join('')}</g>
     <path d="M112 76 124 70 131 84C140 106 104 122 96 98L88 104 87 84 104 91 100 95C106 108 126 100 119 88Z" fill="url(#brass)" ${edge}/>`,
  ],
  bika: [
    '#9a4a1c',
    `<path d="M66 56C46 54 32 44 28 16 14 42 24 70 58 74ZM94 56C114 54 128 44 132 16 146 42 136 70 102 74Z" fill="#e6d5b0" ${edge}/>
     <path d="M60 50 72 44H88L100 50 107 68 95 92 91 108H69L65 92 53 68Z" fill="url(#iron)" ${edge}/>
     <path d="M59 66 74 74 71 78 61 74ZM101 66 86 74 89 78 99 74Z" fill="#ff4a1c"/>
     <path d="M72 98 77 102M88 98 83 102" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
     <circle cx="80" cy="108" r="8" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="80" cy="108" r="8" fill="none" stroke="url(#brass)" stroke-width="3.2"/>`,
  ],
  gyors: [
    '#4d7a3a',
    `<g stroke="#e9f3d0" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M10 40H44M4 60H38M12 80H42M22 98H40"/></g>
     <path d="M66 20H96V56C102 68 124 66 132 82 134 88 134 92 133 98H60C58 72 70 52 66 20Z" fill="url(#leather)" ${edge}/>
     <path d="M58 98H134V106C124 110 110 104 100 106H58Z" fill="url(#iron)" ${edge}/>
     <path d="M64 28H98M66 38H98M76 50 98 46M78 60 102 55M82 69 110 62" stroke="#e8d2a0" stroke-width="2.6" stroke-linecap="round"/>
     <path d="M62 66C48 62 36 50 32 34 44 42 52 42 62 42ZM60 82C48 82 38 76 34 64 44 68 52 66 61 62Z" fill="#efe6cf" ${edge}/>`,
  ],
  vamp: [
    '#6d1626',
    `<path d="M80 12C94 42 116 58 116 80A36 34 0 0 1 44 80C44 58 66 42 80 12Z" fill="url(#blood)" ${edge}/>
     <path d="M56 72C66 64 94 64 104 72 98 80 92 81 90 81L85 99 80 81H80L75 99 70 81C66 81 62 80 56 72Z" fill="${INK}"/>
     <path d="M69 71 81 72 75 97ZM91 71 79 72 85 97Z" fill="#f6ecd8"/>
     <path d="M60 60C62 50 68 44 74 36" fill="none" stroke="#ffc0ae" stroke-width="4" stroke-linecap="round" opacity=".75"/>`,
  ],
  lendulet: ['#a8500f', `${flame(38, 78, 0.6)}${flame(122, 78, 0.6)}${flame(80, 62, 1)}`],
  doktor: [
    '#2f7268',
    `<path d="M62 44V34C62 26 98 26 98 34V44" fill="none" stroke="${INK}" stroke-width="10"/><path d="M62 44V34C62 26 98 26 98 34V44" fill="none" stroke="url(#leather)" stroke-width="5"/>
     <path d="M34 48 42 42H118L126 48V102H34Z" fill="url(#leather)" ${edge}/><path d="M34 60H126" stroke="${INK}" stroke-width="2.4"/>
     <circle cx="80" cy="76" r="20" fill="#efe4cc" ${edge}/><path d="M75 62H85V71H94V81H85V90H75V81H66V71H75Z" fill="#b5281a"/>
     ${rivets([42, 54], [118, 54], [42, 95], [118, 95])}<rect x="73" y="38" width="14" height="10" fill="url(#brass)" ${edge}/>`,
  ],
  bomba: [
    '#8a6a1c',
    `${bomb(46, 66, 17)}${bomb(114, 64, 17)}${bomb(80, 62, 25)}
     <path d="M26 78C40 88 120 88 134 78 142 100 132 116 122 116H38C28 116 18 100 26 78Z" fill="url(#leather)" ${edge}/>
     <path d="M44 92C46 100 45 106 42 112M80 94V114M116 92C114 100 115 106 118 112" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".7"/>`,
  ],
  puska: ['#7a4a24', `${gun('shotgun', 80, 50, 5.4, -16)}${shell(52, 98, -24)}${shell(80, 101, 6)}${shell(108, 97, 30)}`],
  geppuska: [
    '#56622c',
    `${gun('machinegun', 80, 48, 5.6, -10)}<g>${Array.from({ length: 9 }, (_, i) => {
      const y = 86 + 9 * Math.sin((i / 8) * Math.PI);
      return `<path d="M${26 + i * 13} ${y - 9}q4-8 8 0v18h-8z" fill="url(#brass)" stroke="${INK}" stroke-width="1.6"/>`;
    }).join('')}</g>`,
  ],
  szegecs: [
    '#7d5a2a',
    `${gun('riveter', 66, 58, 5.2, -8)}${[
      [122, 22, 74],
      [134, 50, 86],
      [120, 80, 100],
    ]
      .map(
        ([x, y, turn]) =>
          `<g transform="translate(${x} ${y}) rotate(${turn})" ${edge}><path d="M-3-4H3V22L0 28-3 22Z" fill="url(#steel)"/><path d="M-9-4C-9-13 9-13 9-4Z" fill="url(#brass)"/></g>`,
      )
      .join('')}`,
  ],
  lang: ['#a23c10', `${flame(120, 62, 0.95)}${gun('flamer', 56, 66, 5, -6)}`],
};

const DEFS = `<linearGradient id="steel" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#e6edf2"/><stop offset=".45" stop-color="#8794a0"/><stop offset="1" stop-color="#333c45"/></linearGradient>
  <linearGradient id="iron" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#6a7078"/><stop offset=".5" stop-color="#33383f"/><stop offset="1" stop-color="#14161a"/></linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#ffe3a4"/><stop offset=".5" stop-color="#c08a42"/><stop offset="1" stop-color="#5b3513"/></linearGradient>
  <linearGradient id="leather" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#b57b46"/><stop offset=".6" stop-color="#6e4122"/><stop offset="1" stop-color="#351c0d"/></linearGradient>
  <radialGradient id="blood" cx=".38" cy=".45" r=".75"><stop stop-color="#ff6a4c"/><stop offset=".45" stop-color="#b91a1f"/><stop offset="1" stop-color="#4a0710"/></radialGradient>
  <radialGradient id="dusk" cx=".5" cy=".45" r=".72"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#060302" stop-opacity=".86"/></radialGradient>`;

// tizenkét széles sugár a kép közepéből
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const at = (a) => `${(80 + 130 * Math.cos(a)).toFixed(1)} ${(58 + 130 * Math.sin(a)).toFixed(1)}`,
    a = (i / 12) * Math.PI * 2 + 0.13;
  return `M80 58L${at(a)} ${at(a + 0.26)}Z`;
}).join('');

export function perkArt(id) {
  const [color, drawing] = ART[id];
  return `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${DEFS}</defs>
    <rect width="160" height="120" fill="${color}"/><path d="${RAYS}" fill="#fff2d0" opacity=".13"/><rect width="160" height="120" fill="url(#dusk)"/>${drawing}</svg>`;
}
