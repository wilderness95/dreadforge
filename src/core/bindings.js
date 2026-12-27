// Melyik billentyű mit csinál. A játékos átállíthatja (Irányítás → Billentyűk), a böngésző megjegyzi. Egy tetthez több
// billentyű is tartozhat; az első az, amelyet a játék kiír.
const KEY = 'hamuakna-gombok',
  MOST = 3;

const DEFAULTS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  fire: ['Space', 'KeyJ', 'KeyX'],
  back: ['KeyC', 'KeyK'],
  melee: ['KeyV', 'KeyH'],
  hook: ['KeyB'],
  cover: ['ShiftLeft', 'ShiftRight'],
  crouch: ['KeyG'],
  walk: ['KeyF'],
  use: ['KeyE', 'Enter'],
  gun: ['KeyT'],
  item: ['KeyQ', 'KeyL'],
  next: ['KeyR'],
};

// ezeknek állandó dolguk van (src/ui/input.js), nem lehet mást tenni rájuk
const FIXED = /^(Escape|Tab|Backquote|KeyP|KeyM|Digit[1-5]|Numpad[1-5]|F\d+|Meta.*|Control.*|Alt.*|ContextMenu)$/;
export const isFixed = (code) => FIXED.test(code);

const NAMES = {
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Space: 'Szóköz',
  ShiftLeft: 'bal Shift',
  ShiftRight: 'jobb Shift',
  NumpadEnter: 'Num Enter',
  Backspace: 'Törlés',
};

let codes = structuredClone(DEFAULTS),
  labels = {}; // amit a játékos billentyűzete ír oda: magyaron a KeyY a Z

try {
  const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
  for (const action in DEFAULTS)
    if (Array.isArray(saved.codes?.[action]) && saved.codes[action].length) codes[action] = saved.codes[action].map(String);
  labels = saved.labels ?? {};
} catch {}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ codes, labels }));
  } catch {}
}

export const actionOf = (code) => Object.keys(codes).find((action) => codes[action].includes(code));

const nameOf = (code) => NAMES[code] ?? labels[code] ?? code.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ');

export const keyName = (action) => nameOf(codes[action][0]);
export const keyNames = (action) => codes[action].map(nameOf).join(', ');

// A billentyű ezentúl ezt csinálja, és ez lesz az első. Amelyik tettől elvette, az ha üresen maradna, megkapja helyette
// azt, ami itt eddig az első volt.
export function rebind(action, { code, key = '' }) {
  const from = actionOf(code),
    [first] = codes[action];
  if (key.trim().length === 1) labels[code] = key.toUpperCase();
  codes[action] = [code, ...codes[action].filter((c) => c !== code)].slice(0, MOST);
  if (from && from !== action) {
    codes[from] = codes[from].filter((c) => c !== code);
    if (!codes[from].length) {
      codes[from] = [first];
      codes[action] = codes[action].filter((c) => c !== first);
    }
  }
  save();
}

export function resetBindings() {
  codes = structuredClone(DEFAULTS);
  labels = {};
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

export const isDefault = () => JSON.stringify(codes) === JSON.stringify(DEFAULTS);

// a szövegekben {hook}, {melee}… áll: a helyére az kerül, ahogyan a játékos éppen beállította
export const withKeys = (text) => text.replace(/\{(\w+)\}/g, (all, action) => (codes[action] ? keyName(action) : all));
