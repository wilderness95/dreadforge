// Utánzott böngésző a próbarobotnak: az oldal elemei és a videokártya helyett bábuk állnak itt, így a játékszabályok
// Node.js alatt, kép nélkül is lefutnak. A mentés csak a memóriában él.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// Bármi lehet belőle: hívható, példányosítható, minden mezője ugyanilyen; számként 0, szövegként üres.
function puppet() {
  const own = new Map();
  const it = new Proxy(function () {}, {
    get(_, key) {
      if (own.has(key)) return own.get(key);
      if (key === Symbol.toPrimitive) return (hint) => (hint === 'string' ? '' : 0);
      if (key === Symbol.iterator) return [][Symbol.iterator].bind([]);
      if (key === 'then') return undefined; // különben az await végtelenül várna rá
      if (['children', 'childNodes'].includes(key)) return [];
      if (['textContent', 'innerHTML', 'value', 'className'].includes(key)) return '';
      const child = puppet();
      own.set(key, child);
      return child;
    },
    set: (_, key, value) => (own.set(key, value), true),
    has: () => true,
    deleteProperty: (_, key) => own.delete(key) || true,
    apply: () => it,
    construct: () => puppet(),
  });
  return it;
}

function memoryStorage() {
  const kept = new Map();
  return {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => void kept.set(key, String(value)),
    removeItem: (key) => void kept.delete(key),
    clear: () => kept.clear(),
  };
}

const elements = new Map();
const byId = (id) => elements.get(id) ?? elements.set(id, puppet()).get(id);
byId('talk').children = [puppet(), puppet(), puppet()]; // név, szöveg, tovább-jel

const stage = {
  window: globalThis,
  document: Object.assign(Object.create(null), {
    getElementById: byId,
    createElement: puppet,
    createElementNS: puppet,
    querySelector: puppet,
    querySelectorAll: () => [],
    addEventListener() {},
    body: puppet(),
    documentElement: puppet(),
    hidden: false,
    activeElement: null,
    fullscreenElement: null,
  }),
  localStorage: memoryStorage(),
  location: new URL('http://robot/'),
  devicePixelRatio: 1,
  innerWidth: 1280,
  innerHeight: 720,
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  addEventListener() {},
  removeEventListener() {},
  requestAnimationFrame: () => 0,
  Image: class {},
  Audio: class {
    addEventListener() {}
  },
  ResizeObserver: class {
    observe() {}
  },
  open() {},
  __test: true,
};
for (const [name, value] of Object.entries(stage))
  Object.defineProperty(globalThis, name, { value, writable: true, configurable: true });

// a szereplők adatlapja és a modellek a lemezről jönnek
const webFetch = globalThis.fetch;
globalThis.fetch = async (url, ...rest) => {
  if (!String(url).startsWith('file:')) return webFetch(url, ...rest);
  return new Response(await readFile(fileURLToPath(url)));
};
