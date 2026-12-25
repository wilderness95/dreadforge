// A pályaszerkesztő saját szervere: npm run editor. Kiszolgálja a szerkesztőt és a játék fájljait, és ő írja a
// content/levels mappát. Csak erről a gépről érhető el, és csak pályafájlhoz nyúl.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { elementOf } from '../content/levels/elements.js';
import { THEMES } from '../content/themes/index.js';
import { levelText, readLevel } from './src/level/file.js';
import { LEVEL_FILE, orderText, readOrder } from './src/level/index-file.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, ''),
  LEVELS = path.join(ROOT, 'content', 'levels'),
  INDEX = path.join(LEVELS, 'index.js'),
  TRASH = path.join(ROOT, 'editor', 'kuka'),
  PORT = Number(process.env.PORT) || 8090,
  LIMIT = 4e6; // ennél nagyobb kérést nem fogad (bájt)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
};

class Refusal extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const versionOf = (text) => createHash('sha1').update(text).digest('hex').slice(0, 12);

/* ---------- pályák ---------- */

const API = {
  'GET /api/levels': async () => {
    const files = (await readdir(LEVELS)).filter((file) => LEVEL_FILE.test(file)).sort();
    const order = readOrder(await readFile(INDEX, 'utf8')).filter((file) => files.includes(file));
    const names = {},
      themes = {};
    for (const file of files) {
      const text = await readFile(path.join(LEVELS, file), 'utf8');
      names[file] = nameIn(text) ?? file;
      themes[file] = Number(/^\s*theme:\s*(\d+)/m.exec(text)?.[1] ?? 0);
    }
    return { order, drafts: files.filter((file) => !order.includes(file)), names, themes };
  },

  'GET /api/version': async (_, query) => ({
    version: versionOf(await readFile(levelPath(query.get('file')), 'utf8')),
  }),

  // version: amelyik állapotból a szerkesztő kiindult; null: új fájl
  'POST /api/save': async ({ file, level, version, force }) => {
    const target = levelPath(file),
      old = await readFile(target, 'utf8').catch(() => null);
    if (!force && version === null && old !== null) throw new Refusal(409, `Már van ilyen fájl: ${file}`);
    if (!force && version && old !== null && versionOf(old) !== version)
      throw new Refusal(409, 'A fájl időközben megváltozott a lemezen.');
    const text = levelText(checked(level));
    if (text !== old) await writeSafely(target, text);
    return { version: versionOf(text) };
  },

  'POST /api/order': async ({ order }) => {
    if (!Array.isArray(order) || !order.length) throw new Refusal(400, 'Legalább egy pálya kell a játékba.');
    if (new Set(order).size !== order.length) throw new Refusal(400, 'Egy pálya csak egyszer szerepelhet.');
    for (const file of order)
      await stat(levelPath(file)).catch(() => {
        throw new Refusal(400, `Nincs ilyen pálya: ${file}`);
      });
    const text = orderText(order);
    if (text !== (await readFile(INDEX, 'utf8'))) await writeSafely(INDEX, text);
    return { order };
  },

  // Nem töröl véglegesen: a fájl az editor/kuka mappába kerül.
  'POST /api/delete': async ({ file }) => {
    const source = levelPath(file);
    if (readOrder(await readFile(INDEX, 'utf8')).includes(file)) throw new Refusal(400, 'Előbb vedd ki a játékból.');
    await mkdir(TRASH, { recursive: true });
    const stamp = new Date().toISOString().slice(0, 19).replace(/\D/g, '');
    await rename(source, path.join(TRASH, `${stamp}-${file}`));
    return { trash: `editor/kuka/${stamp}-${file}` };
  },
};

// A pálya neve a fájl szövegéből; futtatni nem futtatja.
function nameIn(text) {
  const [, , name] = /^\s*name:\s*(['"])(.*)\1,?\s*$/m.exec(text) ?? [];
  return name?.replace(/\\(.)/g, '$1');
}

function levelPath(file) {
  if (typeof file !== 'string' || !LEVEL_FILE.test(file)) throw new Refusal(400, `Nem pályafájl neve: ${file}`);
  return path.join(LEVELS, file);
}

// A beérkezett pályát újraolvassa: ami nem illik a formátumba, az nem jut a lemezre.
function checked(level) {
  try {
    const clean = readLevel(level);
    if (!THEMES[clean.theme]) throw new Error(`nincs ilyen helyszín: ${clean.theme}`);
    for (const key of ['seed', 'music'])
      if (clean[key] !== undefined && !Number.isInteger(clean[key])) throw new Error(`${key}: egész szám kell`);
    const unknown = [...clean.cells.join('')].find((sign) => !elementOf(sign));
    if (unknown) throw new Error(`ismeretlen jel a térképen: ${unknown}`);
    return clean;
  } catch (error) {
    throw new Refusal(400, `Hibás pálya: ${error.message}`);
  }
}

// Félbeszakadt írás ne hagyjon csonka fájlt.
async function writeSafely(target, text) {
  const temporary = target + '.tmp';
  await writeFile(temporary, text);
  await rename(temporary, target);
}

/* ---------- kiszolgálás ---------- */

// Idegen weboldal ne tudjon a böngészőn át a fájlokhoz nyúlni.
function guard(request) {
  const host = request.headers.host ?? '',
    { origin } = request.headers;
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) throw new Refusal(403, 'Csak helyi gépről érhető el.');
  if (origin && origin !== `http://${host}`) throw new Refusal(403, 'Idegen oldalról nem hívható.');
  if (request.method === 'POST' && !/^application\/json/.test(request.headers['content-type'] ?? ''))
    throw new Refusal(415, 'JSON kell.');
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    if ((size += chunk.length) > LIMIT) throw new Refusal(413, 'Túl nagy kérés.');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Refusal(400, 'Hibás JSON.');
  }
}

async function sendFile(pathname, response) {
  if (pathname === '/editor') return response.writeHead(302, { location: '/editor/' }).end();
  let file = path.normalize(path.join(ROOT, decodeURIComponent(pathname)));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) throw new Refusal(403, 'Tiltott hely.');
  if (
    path
      .relative(ROOT, file)
      .split(path.sep)
      .some((part) => part.startsWith('.'))
  )
    throw new Refusal(404, 'Nincs ilyen.');
  if (pathname.endsWith('/')) file = path.join(file, 'index.html');
  const data = await readFile(file).catch(() => {
    throw new Refusal(404, 'Nincs ilyen fájl.');
  });
  response
    .writeHead(200, {
      'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    })
    .end(data);
}

const server = createServer(async (request, response) => {
  const reply = (status, data) =>
    response
      .writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      .end(JSON.stringify(data));
  try {
    guard(request);
    const url = new URL(request.url, 'http://localhost'),
      handler = API[`${request.method} ${url.pathname}`];
    if (handler)
      return reply(200, await handler(request.method === 'POST' && (await readBody(request)), url.searchParams));
    if (request.method !== 'GET' || url.pathname.startsWith('/api/')) throw new Refusal(404, 'Nincs ilyen művelet.');
    if (url.pathname === '/') return response.writeHead(302, { location: '/editor/' }).end();
    await sendFile(url.pathname, response);
  } catch (error) {
    if (!(error instanceof Refusal)) console.error(error);
    if (response.headersSent) return response.end();
    reply(error.status ?? 500, { error: error.message });
  }
});

server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error(`A ${PORT}-es port foglalt. Lehet, hogy a szerkesztő már fut: http://localhost:${PORT}`);
  console.error(`Másik porton: PORT=8091 npm run editor`);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  const address = `http://localhost:${server.address().port}`;
  console.log(`Pályaszerkesztő: ${address}\nLeállítás: Ctrl+C`);
  if (!process.argv.includes('--no-open')) openBrowser(address);
});

// Ha nem sikerül, a cím akkor is ott van a konzolon.
function openBrowser(address) {
  const [command, ...args] = {
    win32: ['cmd', '/c', 'start', '', address],
    darwin: ['open', address],
  }[process.platform] ?? ['xdg-open', address];
  spawn(command, args, { stdio: 'ignore', detached: true })
    .on('error', () => {})
    .unref();
}
