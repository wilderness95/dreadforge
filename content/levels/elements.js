// A pályatérkép jelei. Az editor palettája és ellenőrzése ebből épül fel, a játék ez alapján szól az ismeretlen jelre.
//
//   sign         a jel a térképen
//   name, group  a neve és a csoportja az editorban; hint: egy mondat róla
//   w, h         hány csempét foglal; a jel mindig a bal alsó csempén van (alapból 1×1)
//   on           mi kell hozzá: floor = padló alatta; gap = a padló sorában lévő rés; ceiling = mennyezet fölötte
//   paint        true: húzva is festhető
//   once         true: egy van belőle a pályán
//   fields       mit lehet hozzá megadni: captiveLine = a rab mondata, survivor = a túlélő neve, külseje, mondatai, ajándéka
//
// Új elem: ide egy bejegyzés, a világba: src/world/build.js, a rajza: src/render/scene/objects.js
import { BEAMS, BEAM_TIME } from './beams.js';
import { BOX, DRUM, GENERATOR, LOAD, SEAL } from './breakables.js';
import { LOCKS } from './locks.js';

const capital = (text) => text[0].toUpperCase() + text.slice(1);

const beamElements = ({ name, switch: lever, bridge, gate, eye, timer }) => [
  {
    sign: eye,
    name: `${capital(name)} kapcsolókristály`,
    h: 2,
    on: 'floor',
    hint: 'Ha Korom meglövi, átváltja az összes ilyen színű hidat és kaput.',
  },
  {
    sign: timer,
    name: `${capital(name)} időzáras kapcsoló`,
    h: 2,
    on: 'floor',
    hint: `Átvált, de ${BEAM_TIME} másodperc múlva visszabillen.`,
  },
  {
    sign: lever,
    name: `${capital(name)} kapcsoló`,
    h: 2,
    on: 'floor',
    hint: `Átváltja az összes ${name} hidat és kaput, akárhányszor.`,
  },
  {
    sign: bridge,
    name: `${capital(name)} sugárhíd`,
    on: 'gap',
    paint: true,
    hint: 'A padló sorába kerül, legalább 6 csempe szélesen. A pálya elején nem ég.',
  },
  {
    sign: gate,
    name: `${capital(name)} sugárkapu`,
    h: 2,
    on: 'floor',
    hint: 'Elzárja az utat, a lövést is felfogja. A pálya elején ég.',
  },
];

const inGroup = (group, list) => list.map((element) => ({ w: 1, h: 1, ...element, group }));

export const ELEMENTS = [
  ...inGroup('Alap', [
    { sign: '#', name: 'Kő', paint: true, hint: 'Fal, padló, mennyezet. A padló a terem 3., 6. és 9. sorában legyen.' },
    { sign: '.', name: 'Üres', paint: true, hint: 'Barlang, folyosó.' },
    {
      sign: 'w',
      name: 'Mocsárvíz',
      on: 'gap',
      paint: true,
      hint: 'A padló sorába kerül. Lábalni lehet benne, de lassít. A lápi rém ebben él.',
    },
    { sign: '^', name: 'Tüske', paint: true, hint: 'Aki beleesik, meghal. Az akna aljára való.' },
  ]),
  ...inGroup('Szereplők', [
    { sign: 'P', name: 'Kezdőhely', h: 2, on: 'floor', once: true, hint: 'Itt kezd Korom.' },
    {
      sign: 'M',
      name: 'Rab',
      h: 2,
      on: 'floor',
      fields: ['captiveLine'],
      hint: 'Láncon térdel. Kiszabadítható, van egy mondata. Az őrök golyója is megöli.',
    },
    {
      sign: 'm',
      name: 'Dolgozó rab',
      h: 2,
      on: 'floor',
      fields: ['captiveLine'],
      hint: 'A pálya stílusa szerint fejt, követ tör, önt, kovácsol, ás vagy fát hasít. A hajcsár veri. Kiszabadítható.',
    },
    {
      sign: 'N',
      name: 'Túlélő',
      h: 2,
      on: 'floor',
      fields: ['survivor'],
      hint: 'Szabad ember: beszélni lehet vele, és ajándékot adhat.',
    },
    { sign: 'G', name: 'Őr', h: 2, on: 'floor', hint: 'Fedezékbe húzódik, onnan lő.' },
    { sign: 'H', name: 'Páncélos', h: 2, on: 'floor', hint: 'Sokat bír, sorozatot lő.' },
    { sign: 'C', name: 'Vakféreg', on: 'floor', hint: 'Lépésre ébred, és harap.' },
    { sign: 'Q', name: 'Riadógong', h: 2, on: 'floor', hint: 'Aki meglát, odafut és megkongatja. Puskatussal leverhető.' },
    { sign: 'J', name: 'Hajcsár', h: 2, on: 'floor', hint: 'Korbáccsal jár, a közeli dolgozó rabokat veri.' },
    { sign: 'Y', name: 'Véreb', h: 2, on: 'floor', hint: 'Gyors és alacsony. Hosszú, sík padlóra való.' },
    {
      sign: 'F',
      name: 'Falrém',
      h: 2,
      on: 'floor',
      hint: 'A hátsó falból tör ki. Szabadtéri stílusban csak barlangba való.',
    },
    {
      sign: 'b',
      name: 'Lápi rém',
      h: 2,
      on: 'floor',
      hint: 'Mocsárvíz fölé kell tenni, legalább 5 csempe szélesen. Onnan támad, és csak ott mozog.',
    },
    { sign: 'q', name: 'Skorpió', h: 2, on: 'floor', hint: 'Elölről páncélos. Hosszú, sík padlóra való.' },
    {
      sign: 'h',
      name: 'Hórém',
      h: 2,
      on: 'floor',
      hint: 'Rohamoz, és jeget hajít. Hosszú, fallal végződő padlóra való.',
    },
    {
      sign: '7',
      name: 'A Lápanya',
      h: 3,
      on: 'floor',
      hint: 'Főnök. Legalább 8 csempe széles mocsárvíz fölé, magas csarnokba.',
    },
    { sign: '8', name: 'A Skorpiókirálynő', h: 3, on: 'floor', hint: 'Főnök. Hosszú, magas csarnokba való.' },
    { sign: '9', name: 'A Jégszarvú', h: 3, on: 'floor', hint: 'Főnök. Hosszú, magas csarnokba, fallal a két végén.' },
    { sign: '5', name: 'A Kohómester', h: 2, on: 'floor', hint: 'Főnök. A puskáját Korom felveheti, ha elesett.' },
    {
      sign: 'O',
      name: 'A Felvigyázó',
      h: 2,
      on: 'floor',
      hint: 'Főnök. Falak közé, hosszú padlóra. Amíg él, a kijárat zárva.',
    },
    {
      sign: 'o',
      name: 'A Felvigyázó, első találkozás',
      h: 2,
      on: 'floor',
      hint: 'Ha megsebesül, elmenekül oda, ahol az O áll.',
    },
  ]),
  ...inGroup('Utak', [
    { sign: 'X', name: 'Kijárat', h: 2, on: 'floor', hint: 'Itt ér véget a pálya.' },
    { sign: 'S', name: 'Lámpás', h: 2, on: 'floor', hint: 'Mentés: innen éled újra Korom.' },
    {
      sign: 'E',
      name: 'Felvonó',
      w: 2,
      on: 'gap',
      hint: 'Két csempe széles rés a padló sorában. Szintről szintre jár.',
    },
    { sign: '6', name: 'Rács', h: 2, on: 'floor', hint: 'Bármelyik kar felhúzza.' },
    { sign: '1', name: 'Kar', h: 2, on: 'floor', hint: 'Felhúzza a pálya összes rácsát.' },
    { sign: 'W', name: 'Repedt fal', h: 2, on: 'floor', hint: 'Bomba, siklóbomba vagy Vasdongó töri át.' },
    {
      sign: 'V',
      name: 'Vízesés, kívül',
      w: 2,
      h: 2,
      on: 'floor',
      hint: 'Mögé lehet lépni. Az első V az első v-hez vezet.',
    },
    { sign: 'v', name: 'Vízesés, belül', w: 2, h: 2, on: 'floor', hint: 'A titkos kamra felőli oldal.' },
  ]),
  ...inGroup(
    'Zárak',
    Object.values(LOCKS).flatMap(({ name, key, door }) => [
      { sign: key, name: `${capital(name)}kulcs`, on: 'floor', hint: `Egy ${name} ajtót nyit.` },
      { sign: door, name: `${capital(name)} ajtó`, h: 2, on: 'floor', hint: `Egy ${name}kulcs nyitja, és el is fogy.` },
    ]),
  ),
  ...inGroup(
    'Sugarak',
    Object.values(BEAMS).flatMap((beam) => beamElements(beam)),
  ),
  ...inGroup('Robban, törik, zuhan', [
    {
      sign: DRUM,
      name: 'Olajoshordó',
      h: 2,
      on: 'floor',
      hint: 'Lövésre kigyullad, és felrobban. Rabtól legalább 3 csempére álljon. A repedt falat is áttöri.',
    },
    { sign: BOX, name: 'Láda', on: 'floor', hint: 'Lövésre, ütésre széttörik. Megfogja a golyót; lehet benne valami.' },
    {
      sign: LOAD,
      name: 'Függő teher',
      w: 1,
      on: 'ceiling',
      hint: 'A mennyezet alá. Ha a láncát ellövik, lezuhan. Csarnokba vagy a padló rése fölé való.',
    },
  ]),
  ...inGroup('Feladatok', [
    { sign: SEAL, name: 'Pecsét', on: 'floor', hint: 'A kijárat csak akkor nyílik, ha mind megvan.' },
    {
      sign: GENERATOR,
      name: 'Áramfejlesztő',
      h: 2,
      on: 'floor',
      hint: 'Csak robbanás vagy lezuhanó teher teszi tönkre. A kijárat addig zárva, amíg egy is áll.',
    },
  ]),
  ...inGroup('Tárgyak', [
    { sign: 'B', name: 'Bombaláda', on: 'floor', hint: 'Bombák.' },
    { sign: '+', name: 'Gyógyital', on: 'floor', hint: '3 életerő.' },
    { sign: 'L', name: 'Lebegtető', on: 'floor', hint: 'Letehető, egyszemélyes felvonó.' },
    { sign: 'R', name: 'Vasdongó', on: 'floor', hint: 'Repülő, irányítható bomba.' },
    { sign: 'Z', name: 'Siklóbomba', on: 'floor', hint: 'Vízszintesen siklik, szakadék fölött is.' },
    { sign: 'I', name: 'Puska', on: 'floor', hint: 'Ha Koromnál már van, nem jelenik meg.' },
    { sign: '*', name: 'Fegyveralkatrész', on: 'floor', hint: 'Egy fokozattal jobb lesz tőle a puska.' },
    { sign: 'T', name: 'Gépfegyver', on: 'floor', hint: '40 lövéssel.' },
    { sign: 'r', name: 'Szegecselő', on: 'floor', hint: '10 szegeccsel. Pajzson is átüt, a falhoz szögez.' },
    { sign: 'f', name: 'Lángszóró', on: 'floor', hint: '70 lobbanással. Rövidre lő, de terjed a tüze.' },
    { sign: 'A', name: 'Lőszer', on: 'floor', hint: 'Egy tárnyi minden fegyverbe, amelyiknek fogy a lőszere.' },
  ]),
];

export const elementOf = (sign) => ELEMENTS.find((element) => element.sign === sign);

// amin állni lehet, és amin nem lehet átmenni: a kő és a mocsárvíz medre
export const isRock = (sign) => sign === '#' || sign === 'w';
