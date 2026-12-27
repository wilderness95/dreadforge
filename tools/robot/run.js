// Próbarobot: npm test. Böngésző és kép nélkül, másodpercek alatt átvizsgálja a játékszabályokat.
//   1. minden pálya bejárható-e (a pályaszerkesztő szabályaival)
//   2. a Végtelen Akna véletlen mélységei bejárhatók-e
//   3. egy-egy beállított helyzetben az történik-e, aminek kell (rules.js)
//   4. minden terembe beteszi Koromot, és összevissza játszik vele: közben nem lehet hiba, elszállt szám, falba ragadás
// A részek egymástól független szálakon futnak. Kapcsolók: --mag=7 (más véletlen), --hossz=3 (háromszor annyi játék)
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import './stage.js';

const { LEVELS } = await import('../../content/levels/index.js');
const { PERKS } = await import('../../content/endless.js');
const { checkLevel } = await import('../../editor/src/rules/index.js');
const { checkReach } = await import('../../editor/src/rules/reach.js');
const { readLevel } = await import('../../editor/src/level/file.js');
const { generate, random } = await import('../../src/world/generate.js');
const { isFoe } = await import('../../src/core/characters.js');
const { game } = await import('../../src/core/state.js');
const { startEndless } = await import('../../src/game/endless.js');
const { unpackGuns } = await import('../../src/game/guns.js');
const { play } = await import('../../src/game/session.js');
const { tick } = await import('../../src/game/tick.js');
const { buildWorld } = await import('../../src/world/build.js');
const { setCam } = await import('../../src/world/camera.js');
const { loadLevel } = await import('../../src/world/level.js');
const { solidP, isGround } = await import('../../src/world/grid.js');
const { ROOM_W, TILE } = await import('../../src/core/constants.js');
const { newBot } = await import('./bot.js');
const { RULES } = await import('./rules.js');

const option = (name, or) => Number(process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? or);
const SEED = option('mag', 1),
  LENGTH = option('hossz', 1);

const faults = new Map(); // a hiba szövege -> hányszor, és hol először
function fault(text, where) {
  const known = faults.get(text);
  if (known) known.n++;
  else faults.set(text, { n: 1, where });
}
const nativeError = console.error;
console.error = (...args) => fault('konzolhiba: ' + args.map(String).join(' ').slice(0, 200), here());

let place = '';
const here = () => place + (game.player ? ` (${Math.round(game.player.x)}, ${Math.round(game.player.y)})` : '');

/* ---------- mi baj lehet egy lépés után ---------- */

const NUMBERS = ['x', 'y', 'vx', 'vy', 't', 'hp'];
const MOST = { particles: 4000, bullets: 400, bombs: 200, flashes: 400, popups: 200, marks: 2000, entities: 900 };

// a jelentéshez: mennyi minden történt (ha nulla, a robot csak ácsorgott)
let fallen = 0;
const countFallen = () => (fallen += game.entities.filter((e) => isFoe(e.k) && e.st === 'dead').length);

let buried = 0;
function inspect(step) {
  const p = game.player;
  for (const name of NUMBERS) if (!Number.isFinite(p[name] ?? 0)) fault(`Korom.${name} nem szám`, here());
  // ami egyszer elszállt, az úgy is marad: elég ritkábban ránézni
  for (const e of step % 10 ? [] : game.entities)
    for (const name of NUMBERS)
      if (e[name] !== undefined && !Number.isFinite(e[name]) && !(name === 'hp' && e.hp === -Infinity))
        fault(`${e.k}.${name} nem szám`, here());
  for (const list in MOST) if (game[list]?.length > MOST[list]) fault(`túl sok: ${list}`, here());
  if (p.x < -10 || p.x > game.cols * TILE + 10 || p.y > game.rows * TILE + 300) fault('Korom kiesett a pályáról', here());
  // a kőben áll; mászás, járat közben átmenetileg lehet
  buried = p.st === 'free' && solidP(p.x, p.y - 14) ? buried + 1 : 0;
  if (buried === 30) fault('Korom falba ragadt', here());
}

function playFor(seconds, bot) {
  const steps = seconds * 60;
  for (let i = 0; i < steps && ['play', 'end'].includes(game.mode); i++) {
    if (game.mode === 'end') return;
    bot.step();
    try {
      tick();
    } catch (error) {
      const line = error.stack.split('\n').find((l) => l.includes('/src/')) ?? '';
      return fault(`${error.message} ${line.trim().replace(/file:.*\/(src\/)/, '$1')}`, here());
    }
    inspect(i);
  }
}

/* ---------- a próbák ---------- */

function rulesHold() {
  for (const [name, check] of Object.entries(RULES))
    try {
      check((got, want, what) => got === want || fault(`${name}: ${what}: ${got}, pedig ${want} kellene`, ''));
    } catch (error) {
      fault(`${name}: ${error.stack.slice(0, 300)}`, '');
    }
  return `${Object.keys(RULES).length} szabály`;
}

const KIT = {
  gun: 'shotgun',
  guns: { shotgun: true, machinegun: true, riveter: true, flamer: true },
  levels: { shotgun: 2 },
  ammo: { machinegun: 60, riveter: 15, flamer: 90 },
};

function levelsAreOpen() {
  for (const level of LEVELS)
    for (const { level: how, text, c, r } of checkLevel(readLevel(level)))
      if (how === 'error') fault(`${level.name}: ${text}`, `${c}, ${r}`);
  return `${LEVELS.length} pálya`;
}

function depthsAreOpen() {
  const each = Math.round(60 * LENGTH);
  let n = 0;
  for (let depth = 1; depth <= 14; depth++)
    for (let i = 0; i < each; i++, n++) {
      const seed = SEED * 7919 + i * 104729 + depth,
        level = readLevel(generate(depth, seed));
      if (!level.cells.some((row) => row.includes('P'))) fault('nincs kezdőhely', `mélység ${depth}, mag ${seed}`);
      if (!level.cells.some((row) => row.includes('X'))) fault('nincs kijárat', `mélység ${depth}, mag ${seed}`);
      for (const { level: how, text } of checkReach(level))
        if (how === 'error') fault(`Végtelen Akna: ${text}`, `mélység ${depth}, mag ${seed}`);
    }
  return `${n} mélység`;
}

function playLevel(i) {
  const rand = random(SEED + i * 31);
  let rooms = 0;
  loadLevel(i);
  for (let ry = 0; ry < game.rows / 9; ry++)
    for (let rx = 0; rx < game.cols / 16; rx++) {
      loadLevel(i);
      unpackGuns(KIT);
      const spot = standIn(rx, ry, rand);
      if (!spot) continue;
      place = `${LEVELS[i].name}, ${rx + 1}/${ry + 1}. terem`;
      Object.assign(game.player, { ...spot, fallY: spot.y, g: true });
      setCam();
      play();
      const bot = newBot(rand);
      playFor(25 * LENGTH, bot);
      bot.letGo();
      countFallen();
      rooms++;
    }
  return `${rooms} terem, ${fallen} leterített ellenfél`;
}

function playDepths(part) {
  const rand = random(SEED + 100 + part),
    runs = Math.round(20 * LENGTH);
  for (let i = 0; i < runs; i++) {
    startEndless();
    game.endless.perks = PERKS.filter(() => rand() < 0.4).map(({ id }) => id);
    game.endless.depth = 1 + Math.floor(rand() * 12);
    const { endless } = game,
      level = generate(endless.depth, Math.floor(rand() * 2 ** 32));
    game.levelIndex = level.theme;
    buildWorld(level);
    game.endless = endless;
    unpackGuns(KIT);
    game.cam = { rx: -1, ry: -1 };
    setCam();
    place = `mélység ${endless.depth}`;
    play();
    const bot = newBot(rand);
    playFor(45, bot);
    bot.letGo();
    countFallen();
  }
  return `${runs} menet, ${fallen} leterített ellenfél`;
}

function standIn(rx, ry, rand) {
  const spots = [];
  for (let r = ry * 9 + 2; r <= ry * 9 + 9; r++)
    for (let c = rx * 16 + 1; c < rx * 16 + 15; c++) {
      const x = c * TILE + 12,
        y = r * TILE;
      if (isGround(x, y) && !solidP(x, y - 6) && !solidP(x, y - 30) && Math.floor(x / ROOM_W) === rx) spots.push({ x, y });
    }
  return spots[Math.floor(rand() * spots.length)];
}

/* ---------- a szálak ---------- */

// a leghosszabbak előre, hogy a szálak egyszerre végezzenek
const LONG_FIRST = LEVELS.map((level, i) => [level.map.length, i]).sort((a, b) => b[0] - a[0]);
const PARTS = [
  ...LONG_FIRST.map(([, i]) => [`összevissza játék: ${LEVELS[i].name}`, () => playLevel(i)]),
  ['a szabályok', rulesHold],
  ['minden pálya bejárható', levelsAreOpen],
  ['a Végtelen Akna bejárható', depthsAreOpen],
  ['összevissza játék: Végtelen Akna', () => playDepths(0)],
  ['összevissza játék: Végtelen Akna, másik fele', () => playDepths(1)],
];

if (!isMainThread) {
  const from = performance.now(),
    said = PARTS[workerData][1]();
  parentPort.postMessage({ said, faults: [...faults], seconds: ((performance.now() - from) / 1000).toFixed(1) });
}

async function runAll() {
  console.error = nativeError;
  const all = new Map(),
    queue = PARTS.map((_, i) => i);
  const work = async () => {
    for (let i; (i = queue.shift()) !== undefined; ) {
      const result = await inThread(i);
      console.log(`${result.faults.length ? 'HIBA' : 'jó  '} ${PARTS[i][0]}: ${result.said} (${result.seconds} mp)`);
      for (const [text, { n, where }] of result.faults) {
        const known = all.get(text);
        if (known) known.n += n;
        else all.set(text, { n, where });
      }
    }
  };
  // néhány mag maradjon a gép többi dolgának
  await Promise.all(Array.from({ length: Math.min(6, Math.max(1, availableParallelism() - 2)) }, work));
  for (const [text, { n, where }] of all) console.log(`  ! ${text}\n    ${n}×, először: ${where}`);
  console.log(all.size ? `\n${all.size} féle hiba` : '\nMinden rendben.');
  process.exit(all.size ? 1 : 0);
}

const inThread = (i) =>
  new Promise((resolve) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) });
    worker.once('message', (result) => (resolve(result), worker.terminate()));
    worker.once('error', (error) =>
      resolve({ said: 'leállt', seconds: '?', faults: [[error.stack.slice(0, 400), { n: 1, where: '' }]] }),
    );
  });

if (isMainThread) await runAll();
