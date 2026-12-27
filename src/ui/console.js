// A konzol: felülről gördül le, és a csalókódokat fogadja (src/game/cheats.js). Az 1-estől balra lévő billentyű nyitja
// (magyar kiosztáson a 0), vagy a Beállítások lap. Amíg nyitva van, a játék áll.
import { $ } from '../core/dom.js';
import { cheat, isCheating } from '../core/cheats.js';
import { game } from '../core/state.js';
import { allOff, CODES, plain, runCode } from '../game/cheats.js';
import { play } from '../game/session.js';
import { showFps } from './fps.js';
import { focusMenu, isMenuOpen, refreshMenu } from './menu.js';
import { isStoryOpen } from './story.js';

const OPENER = 'Backquote',
  MOST = 200; // ennyi sort tart meg

const box = $('console'),
  log = $('consoleLog'),
  line = $('consoleLine'),
  hints = $('consoleHints');

let wasPlaying = false,
  greeted = false,
  at = 0; // hol jár a korábban beírtak között
const typed = [];

export const isConsoleOpen = () => !box.hidden;

/* ---------- nyitás, zárás ---------- */

export function openConsole() {
  if (isConsoleOpen() || isStoryOpen() || $('ov').classList.contains('loading')) return;
  wasPlaying = game.mode === 'play';
  if (wasPlaying) game.mode = 'pause';
  document.body.classList.remove('playing');
  box.hidden = false;
  if (!greeted) {
    greeted = true;
    print('Hamuakna konzol. Írd be, hogy „kódok”, és nyomj Entert. Az ékezet nem számít.');
  }
  line.value = '';
  suggest();
  line.focus();
}

export function closeConsole() {
  if (!isConsoleOpen()) return;
  box.hidden = true;
  line.blur();
  if (wasPlaying && game.mode === 'pause') play();
  else if (isMenuOpen()) {
    refreshMenu();
    focusMenu();
  }
}

/* ---------- beírás ---------- */

const OWN = [
  { name: 'kódok', also: ['help', 'segitseg', '?'], note: 'az összes kód', run: listCodes },
  { name: 'állapot', also: ['status'], note: 'ami épp be van kapcsolva', run: status },
  { name: 'ki', also: ['off'], note: 'minden kapcsolót kikapcsol', run: () => (allOff(), print('Minden kikapcsolva.', 'good')) },
  { name: 'fps', also: [], note: 'képkocka másodpercenként, a sarokban', run: () => print(`fps: ${showFps() ? 'be' : 'ki'}`, 'good') },
  { name: 'törlés', also: ['clear', 'cls'], note: 'üres konzol', run: () => log.replaceChildren() },
  { name: 'bezár', also: ['quit'], note: 'vissza a játékba', run: closeConsole },
];

const ALL = [...CODES, ...OWN];

function enter(text) {
  const [word, ...args] = plain(text).split(/\s+/);
  if (!word) return;
  if (typed.at(-1) !== text) typed.push(text);
  at = typed.length;
  print(text, 'typed');
  // a pálya kódjai előbb: az „exit” a kijárathoz visz
  const wasClean = !isCheating(),
    answer = runCode(word, args);
  if (!answer) {
    const own = OWN.find(({ name, also }) => plain(name) === word || also.includes(word));
    return own ? own.run() : print(`Nincs ilyen kód: ${word}. A „kódok” felsorolja őket.`, 'bad');
  }
  print(answer.text, answer.kind);
  if (wasClean && isCheating()) print('Mostantól a játék nem ment, és nem ír rekordot. A főmenüben visszakapod a csalás előtti állást.');
  if (answer.leave) {
    closeConsole();
    answer.leave();
  }
}

function print(text, kind = '') {
  if (!text) return;
  log.append(Object.assign(document.createElement('p'), { textContent: text, className: kind }));
  while (log.children.length > MOST) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
}

// a sorra kattintva a kód a beviteli mezőbe kerül
function listCodes() {
  const list = document.createElement('div');
  list.className = 'codes';
  for (const { name, args, flag, note } of ALL) {
    const row = document.createElement('button');
    row.tabIndex = -1;
    row.className = flag && cheat[flag] ? 'on' : '';
    row.append(
      Object.assign(document.createElement('b'), { textContent: args ? `${name} ${args}` : name }),
      Object.assign(document.createElement('span'), { textContent: note }),
    );
    row.onclick = () => fill(name, args);
    list.append(row);
  }
  log.append(list);
  log.scrollTop = list.offsetTop - log.offsetTop; // az elejétől olvassa
}

function status() {
  const on = CODES.filter(({ flag }) => flag && cheat[flag]).map(({ name }) => name);
  print(on.length ? `Bekapcsolva: ${on.join(', ')}.` : 'Semmi nincs bekapcsolva.');
  print(isCheating() ? 'Ebben a menetben volt csalás: a játék nem ment, és nem ír rekordot.' : 'Tiszta játék: a mentés és a rekordok élnek.');
}

/* ---------- kiegészítés ---------- */

const matches = () => {
  const start = plain(line.value);
  return start && !/\s/.test(line.value.trim()) ? ALL.filter(({ name }) => plain(name).startsWith(start)) : [];
};

function fill(name, args) {
  line.value = args ? `${name} ` : name;
  suggest();
  line.focus();
}

function suggest() {
  hints.replaceChildren(
    ...matches()
      .slice(0, 6)
      .map(({ name, args }) => {
        const chip = Object.assign(document.createElement('button'), { type: 'button', textContent: name, tabIndex: -1 });
        chip.onclick = () => fill(name, args);
        return chip;
      }),
  );
}

line.oninput = suggest;
$('consoleClose').onclick = closeConsole;
$('consoleForm').onsubmit = (e) => {
  e.preventDefault();
  const text = line.value.trim();
  line.value = '';
  enter(text);
  suggest();
};

// Igaz, ha a billentyűt a konzol elhasználta.
export function consoleKey(e) {
  if (!isConsoleOpen()) {
    if (e.code !== OPENER) return false;
    e.preventDefault();
    if (!e.repeat) openConsole();
    return true;
  }
  // magyar kiosztáson a nyitó billentyű a 0: ha már írt valamit, akkor számot akar
  if (e.code === 'Escape' || (e.code === OPENER && !line.value)) {
    e.preventDefault();
    if (!e.repeat) closeConsole();
  } else if (e.code === 'Tab') {
    e.preventDefault();
    const [first] = matches();
    if (first) fill(first.name, first.args);
  } else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
    e.preventDefault();
    at = Math.max(0, Math.min(typed.length, at + (e.code === 'ArrowUp' ? -1 : 1)));
    line.value = typed[at] ?? '';
    suggest();
  } else if (document.activeElement !== line) line.focus();
  return true;
}
