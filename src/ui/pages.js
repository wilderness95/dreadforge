// A menü lapjai: főmenü, pályák, beállítások, irányítás, szünet, pályabevezető, befejezés.
import { MOOD_NAMES } from '../../content/sounds/songs/moods.js';
import { chooseOwn, own, removeOwn } from '../audio/own-music.js';
import { nextMood } from '../audio/mood.js';
import { sound } from '../audio/state.js';
import { applyVolume } from '../audio/volume.js';
import { DIFFICULTIES } from '../../content/difficulty.js';
import { isDefault, isFixed, keyName, keyNames, rebind, resetBindings } from '../core/bindings.js';
import { isCheating } from '../core/cheats.js';
import { $ } from '../core/dom.js';
import { difficulty } from '../core/difficulty.js';
import { setSetting, settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { PERKS } from '../../content/endless.js';
import { endlessOver, record, startEndless } from '../game/endless.js';
import { respawn } from '../game/player.js';
import { gradeOf } from '../game/grade.js';
import { bestOf, canContinue, reachedLevel, savedLevel } from '../game/save.js';
import { beginTrial, continueGame, newGame, play, startFrom, toTitle } from '../game/session.js';
import { applyQuality } from '../render/quality.js';
import { view } from '../render/view.js';
import { LEVELS, trial } from '../world/levels.js';
import { openConsole } from './console.js';
import { missingText, openTasks } from '../game/tasks.js';
import { isFullscreen, toggleFullscreen } from './fullscreen.js';
import { hasPad, PAD_HELP } from './gamepad.js';
import { mapPage } from './map.js';
import { bookNote, buildBook } from './feat-book.js';
import { enterPage, listen, refreshMenu } from './menu.js';
import { perkArt } from './perk-art.js';
import { buildDepth, buildSummary, clock, strengthNote } from './summary.js';

const bookPage = () => ({
  look: 'long',
  title: 'Fogások',
  text: 'Aki egy sorozaton belül más és más fogással dolgozik, annak kétszer olyan gyorsan nő a lendülete.',
  body: buildBook,
  items: () => [],
});

const COMMON = [
  { label: 'Fogások', note: () => bookNote(), run: () => enterPage(bookPage()) },
  { label: 'Beállítások', run: () => enterPage(settingsPage()) },
  { label: 'Irányítás', run: () => enterPage(controlsPage()) },
];

export const titlePage = () => ({
  look: 'title',
  title: 'Hamuakna',
  text: 'A Vaskorona láncra verte a bánya népét.\nEgy ember visszajött értük.',
  items: () => [
    canContinue() && { id: 'cont', label: 'Folytatás', note: LEVELS[savedLevel()]?.name, run: continueGame },
    { id: 'go', label: 'Új játék', run: () => enterPage(difficultyPage()) },
    { label: 'Pályák', run: () => enterPage(levelsPage()) },
    !trial && {
      label: 'Végtelen Akna',
      note: record() ? `rekord: ${record().depth}. mélység` : 'új',
      run: () => startEndless(),
    },
    ...COMMON,
  ],
});

const GRADES = Object.keys(DIFFICULTIES);

// Új játék előtt: a legutóbb választott fokozaton áll.
const difficultyPage = () => ({
  title: 'Nehézség',
  text: 'Játék közben is átállíthatod, a Beállítások között.',
  at: GRADES.indexOf(settings.difficulty),
  items: () =>
    GRADES.map((id) => ({
      id: id === settings.difficulty ? 'go' : '',
      label: DIFFICULTIES[id].name,
      note: DIFFICULTIES[id].note,
      run() {
        setSetting('difficulty', id);
        newGame();
      },
    })),
});

const levelsPage = () => ({
  title: 'Pályák',
  look: 'levels',
  text: 'Minden pálya azzal a felszereléssel indul, amivel először odaértél.',
  items: () =>
    LEVELS.map(({ name }, i) => ({
      label: name,
      disabled: i > reachedLevel(),
      note: i > reachedLevel() ? 'zárva' : bestOf(i) ? gradeOf(bestOf(i).score).name : '',
      run: () => (i ? startFrom(i) : newGame()),
    })),
});

const onOff = (label, get, change) => ({ label, value: () => (get() ? 'be' : 'ki'), change });
const toggle = (label, name) =>
  onOff(
    label,
    () => settings[name],
    () => setSetting(name, !settings[name]),
  );
const slider = (label, name) => ({
  label,
  share: () => settings[name],
  set(share) {
    setSetting(name, share);
    sound.muted = false;
    applyVolume();
  },
});

const settingsPage = () => ({
  title: 'Beállítások',
  wide: true,
  items: () => [
    {
      label: 'Nehézség',
      value: () => difficulty().name,
      change(d) {
        const n = GRADES.length;
        setSetting('difficulty', GRADES[(GRADES.indexOf(settings.difficulty) + d + n) % n]);
      },
    },
    onOff('Teljes képernyő', isFullscreen, toggleFullscreen),
    onOff(
      'Éles kép',
      () => settings.sharp,
      () => {
        setSetting('sharp', !settings.sharp);
        if (view.ready) applyQuality();
      },
    ),
    toggle('Retró mód', 'retro'),
    toggle('Képremegés', 'shake'),
    toggle('Jel a használható tárgyak fölött', 'hints'),
    slider('Hangerő', 'volume'),
    slider('Zene', 'music'),
    slider('Háttérhangok', 'ambience'),
    own
      ? { label: 'Saját zene', note: own.f[Math.max(0, own.i)].name, run: removeOwn }
      : { label: 'Zeneszám', value: () => MOOD_NAMES[sound.mood], change: nextMood },
    !own && { label: 'Saját zene', note: 'fájl választása', run: chooseOwn },
    { label: 'Konzol, csalókódok', note: 'az 1-estől balra', run: openConsole },
    !trial && { label: 'Játéknapló', note: 'új lapon', run: () => window.open('journal/', 'hamuakna-naplo') },
  ],
});

// [tettek, mit csinálnak]; aminek nincs tette, az állandó
const HELP = [
  ['left right', 'futás'],
  ['fire', 'lövés'],
  ['walk +left right', 'séta'],
  ['back', 'lövés hátrafelé'],
  ['up', 'ugrás, mászás'],
  ['melee', 'ütés, rúgás'],
  ['hook', 'láncos kampó'],
  ['down', 'fedezék, leereszkedés'],
  ['gun', 'fegyverváltás'],
  ['down +left right', 'gurulás'],
  ['use', 'használat, beszéd'],
  ['crouch', 'guggolás be/ki'],
  ['item', 'tárgy használata'],
  [null, 'térkép', 'Tab'],
  [null, 'szünet', 'Esc, P'],
  ['next', 'tárgyválasztás', '1–5'],
  [null, 'némítás', 'M'],
  [null, 'konzol', '0 (az 1 mellett)'],
];

const keysOf = (actions, also) =>
  [actions && actions.replace(/\+/g, '+ ').replace(/[a-z]+/g, (action) => keyName(action)), also].filter(Boolean).join(', ');

const controlsPage = () => ({
  title: 'Irányítás',
  body() {
    const list = document.createElement('dl');
    for (const [key, what] of hasPad() ? PAD_HELP : HELP.map(([actions, what, also]) => [keysOf(actions, also), what]))
      list.append(
        Object.assign(document.createElement('dt'), { textContent: key }),
        Object.assign(document.createElement('dd'), { textContent: what }),
      );
    return list;
  },
  items: () => [{ label: 'Billentyűk átállítása', run: () => enterPage(bindingsPage()) }],
});

const ACTIONS = {
  left: 'Futás balra',
  right: 'Futás jobbra',
  up: 'Ugrás, mászás',
  down: 'Fedezék, leereszkedés',
  fire: 'Lövés',
  back: 'Lövés hátrafelé',
  melee: 'Ütés, rúgás',
  hook: 'Láncos kampó',
  crouch: 'Guggolás be/ki',
  walk: 'Séta',
  use: 'Használat, beszéd',
  gun: 'Fegyverváltás',
  item: 'Tárgy használata',
  next: 'Tárgyválasztás',
  cover: 'Csak fedezék',
};

const ASK = 'Válassz egy sort, és nyomd le hozzá az új billentyűt.';

const bindingsPage = () => ({
  look: 'long',
  title: 'Billentyűk',
  text: ASK,
  items: () => [
    ...Object.entries(ACTIONS).map(([action, label]) => ({ label, note: keyNames(action), run: () => askKey(action, label) })),
    { label: 'Eredeti billentyűk', note: isDefault() ? 'ez van beállítva' : '', run: () => (resetBindings(), refreshMenu()) },
  ],
});

// A következő leütés lesz az új billentyű; az Esc meghagyja a régit.
function askKey(action, label) {
  const row = document.activeElement,
    value = row.querySelector('b');
  row.classList.add('asking');
  value.textContent = 'nyomj le egyet…';
  $('op').textContent = `${label}: melyik legyen? Esc: marad a régi.`;
  listen((e) => {
    if (!e.isTrusted) return refreshMenu(); // a kontroller gombja nem billentyű
    if (e.code !== 'Escape' && isFixed(e.code)) {
      value.textContent = 'ez foglalt, másikat';
      return;
    }
    if (e.code !== 'Escape') rebind(action, e);
    refreshMenu();
  });
}

export const pausePage = () => ({
  title: 'Szünet',
  text() {
    if (game.endless) {
      const names = game.endless.perks.map((id) => PERKS.find((p) => p.id === id).name);
      return `${game.level.name}${names.length ? '\nKépességek: ' + names.join(', ') + '.' : ''}`;
    }
    const captives = game.entities.filter((e) => e.k === 'M'),
      secrets = game.entities.filter((e) => e.secret);
    const todo = openTasks().length ? `\nMég hiányzik: ${missingText()}.` : '';
    return `${game.level.name}\nKiszabadítva: ${captives.filter((e) => e.free).length} / ${captives.length}. Titkos helyek: ${secrets.filter((e) => e.found).length} / ${secrets.length}.${todo}`;
  },
  leave: play,
  items: () => [
    { id: 'go', label: 'Folytatás', run: play },
    { label: 'Térkép', note: 'Tab', run: () => enterPage(mapPage()) },
    !game.endless && {
      label: 'Vissza a lámpáshoz',
      run() {
        play();
        respawn();
      },
    },
    game.endless && { label: 'Menet feladása', run: endlessOver },
    !game.endless && { label: 'Pálya elölről', run: () => (trial ? beginTrial() : startFrom(game.levelIndex)) },
    ...COMMON,
    !trial && { label: 'Főmenü', run: toTitle },
  ],
});

export const cardPage = (start) => ({
  title: game.level.name,
  text: game.level.intro,
  items: () => [{ id: 'go', label: 'Indulás', run: start }],
});

const NO_RECORD = 'Csalókóddal játszottál: ez a menet nem számít a rekordok közé.';

// Végtelen Akna: két mélység között.
export const perkPage = (depth, perks, choose) => ({
  title: `${depth}. mélység: kész`,
  text: 'Válassz egy képességet, mielőtt lejjebb mész.',
  look: 'cards',
  row: true,
  calm: 0.6,
  items: () =>
    perks.map(({ id, name, note, max, gun }) => {
      const has = game.endless.perks.filter((p) => p === id).length;
      return {
        label: name,
        note,
        art: perkArt(id),
        tag: gun ? 'fegyver' : max > 1 ? `${has + 1}. / ${max}` : 'képesség',
        run: () => choose(id),
      };
    }),
});

export const overPage = (result, best) => ({
  title: 'Elnyelt az akna',
  look: 'result',
  calm: 0.6,
  text: isCheating()
    ? NO_RECORD
    : result.isRecord
    ? 'Új rekord!'
    : best?.score
      ? `A rekord ${best.score} pont: még ${best.score - result.score + 1} kell hozzá.`
      : '',
  body: () => buildDepth(result, best),
  leave: toTitle,
  items: () => [
    { id: 'go', label: 'Még egy menet', run: () => startEndless() },
    { label: 'Főmenü', run: toTitle },
  ],
});

// Egy pálya végén: result a mostani eredmény, best az eddigi legjobb.
export const summaryPage = (result, best, goOn) => ({
  title: game.level.name,
  look: 'result',
  text: isCheating() ? NO_RECORD : strengthNote(),
  body: () => buildSummary(result, isCheating() ? undefined : best),
  leave: goOn,
  items: () => [
    { id: 'go', label: 'Tovább', run: goOn },
    // ha van még mit javítani, ezt mondja is
    {
      label: result.score < 90 ? 'Még egyszer, jobb éremért' : 'Még egyszer, jobb időért',
      run: () => startFrom(game.levelIndex),
    },
  ],
});

function results() {
  const { saved, total, killed, secrets, secretsTotal, t, deaths } = game.stats;
  return [
    `Kiszabadítva: ${saved} / ${total}`,
    killed && `Általad halt meg: ${killed}`,
    `Titkos helyek: ${secrets} / ${secretsTotal}`,
    `Idő: ${clock(t)}`,
    `Elesett: ${deaths} alkalommal`,
    `Nehézség: ${difficulty().name}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export const endPage = () => ({
  title: 'Fény',
  text:
    `${results()}\n\n` +
    (game.stats.killed
      ? 'Akik kijutottak, nem néznek a szemedbe.'
      : game.stats.saved === game.stats.total
        ? 'Senki nem maradt lent.'
        : 'Akik lent maradtak, még várnak.'),
  leave: toTitle,
  items: () => [
    { id: 'go', label: 'Főmenü', run: toTitle },
    { label: 'Új játék', run: newGame },
  ],
});

export const trialEndPage = (result) => ({
  title: 'Kijutottál',
  look: 'result',
  text: game.level.name,
  body: () => buildSummary(result),
  items: () => [{ id: 'go', label: 'Újra', run: beginTrial }],
});
