// A felkelés: akinek szerszám volt a kezében, kiszabadítva nem mindig szalad el rögtön.
//   falbontó (csákány, pöröly): ha a közelben repedt fal van, odarohan, három csapással ledönti, és a résen át menekül
//   öntő: ha a közelben hajcsár van, a teli kanállal ráront, ráloccsantja az olvadt vasat, aztán menekül
import { FLEE_GAIT } from '../../content/animations/gaits.js';
import { JOBS } from '../../content/levels/jobs.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { CHARACTERS } from '../core/characters.js';
import { ROOM_W, TILE } from '../core/constants.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { isGround, isWall } from '../world/grid.js';
import { resumeEscape } from './escape.js';
import { dustPuff, spark } from './particles.js';
import { speak } from './speech.js';

const REACH = 8 * TILE; // ilyen messzi falig vagy hajcsárig megy el
const CHASE = 14 * TILE; // ennél messzebbre nem kergeti
const STAND = 32; // ennyire áll meg a fal közepétől, hogy a szerszám épp elérje
const SWING = 0.85; // egy csapás hossza másodpercben
const BLOWS = 3;
const FLING = 40; // ilyen közelről zúdítja rá a vasat
const READY = 0.45; // ennyi idő, míg lehull a lánc, és nekilódul
const SWUNG = 0.34; // a lendítés ennyinél engedi el a vasat (clips.js, fling)
const FLIGHT = 0.26; // ennyit repül
const AFTER = 0.6; // ennyivel az elengedés után ejti el a kanalat
const RUBBLE = '#8a776c';
const MOLTEN = ['#ffd27a', '#ffa23a', '#ff6a1e'];

// végig járható-e a padló x-ig
function pathClear(e, x) {
  const d = Math.sign(x - e.x) || 1;
  for (let n = 8; n < Math.abs(x - e.x) - 14; n += 8)
    if (!isGround(e.x + d * n, e.y) || isWall(e.x + d * n, e.y, 36)) return false;
  return true;
}

const within = (e, q, max) => Math.abs(q.y - e.y) < 6 && Math.abs(q.x - e.x) <= max;

// a legközelebbi, amelyikhez oda lehet érni
const nearest = (e, list) =>
  list.sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x)).find((q) => pathClear(e, q.x)) ?? null;

// A fal, amelyet ez a dolgozó le tud dönteni: még áll, egy szinten van vele, és a padlón oda lehet érni hozzá.
export function wallFor(e) {
  if (!JOBS[e.job]?.breaks) return null;
  const walls = game.entities.filter(
    (w) => w.k === 'W' && w.closed && Math.abs(w.y - e.y) < 4 && Math.abs(w.x - e.x) <= REACH,
  );
  return nearest(e, walls);
}

// Akire az öntő ráöntheti: élő hajcsár, vele egy teremben és egy szinten.
export function foeFor(e) {
  if (!JOBS[e.job]?.scalds) return null;
  const room = (q) => Math.floor(q.x / ROOM_W);
  const drivers = game.entities.filter(
    (q) => q.k === 'J' && q.st !== 'dead' && room(q) === room(e) && within(e, q, REACH),
  );
  return nearest(e, drivers);
}

// a kiszabadításkor dől el, van-e mit tennie
export function planRevolt(e) {
  const wall = wallFor(e),
    foe = foeFor(e),
    target = wall ?? foe;
  if (!target) return false;
  // az öntő el sem engedi a kanalat, a falbontó a feltápászkodás után veszi föl újra
  e.revolt = { wall, foe, dir: Math.sign(target.x - e.x) || 1, swing: 0, blows: 0, armed: !!foe };
  return true;
}

// A felkelés egy képkockája. Amikor célba ér, visszaadja, amit eltalált: a ledőlt falat vagy a leforrázott ellenfelet.
export const updateRevolt = (e, dt) => (e.revolt.foe ? updateScald(e, dt) : updateBreach(e, dt));

// fut a cél felé, legfeljebb gap képpontot
function dash(e, gap, clip, dt) {
  const { run } = CHARACTERS.M.movement;
  e.x += e.dir * Math.min(gap, run * dt);
  e.ph += (dt * run) / (FLEE_GAIT.c * CHARACTERS.M.model.scale);
  anim(e, clip, dt);
}

const dropTool = (e) => (e.toolAt = { x: e.x, dir: e.dir, t: game.time });

/* ---------- a falbontó ---------- */

function updateBreach(e, dt) {
  const r = e.revolt,
    { wall, dir } = r,
    job = JOBS[e.job];
  if (!wall.closed) return void resumeEscape(e, dir); // egy bomba megelőzte
  e.dir = dir;
  if (!r.armed) {
    r.armed = true; // újra a kezébe veszi a szerszámot
    speak(e, 'revolt', 1, 2.6);
  }
  const gap = (wall.x - dir * STAND - e.x) * dir;
  if (gap > 0.5) return void dash(e, gap, 'rush', dt);
  const at = (job.hit / job.period) * SWING,
    before = r.swing % SWING;
  r.swing += dt;
  const now = r.swing % SWING;
  e.clock = now * (job.period / SWING); // a munkamozdulata, csak sietősebben
  anim(e, job.clip, dt);
  if (!(before < at && now >= at && blow(e, job))) return null;
  dropTool(e); // a szerszámot a fal tövében hagyja
  resumeEscape(e, dir);
  return wall;
}

// egy csapás a falra; igazat ad, ha ettől ledőlt
function blow(e, job) {
  const r = e.revolt,
    { wall, dir } = r,
    face = wall.x - dir * 12;
  SFX[job.sound]();
  SFX.stoneHit();
  spark(face, e.y - job.at[1], 10, RUBBLE, 80, 220);
  dustPuff(face, e.y, 3);
  wall.jolt = game.time;
  wall.hits = ++r.blows;
  game.shake = Math.max(game.shake, 0.12);
  if (r.blows < BLOWS) return false;
  wall.closed = false;
  spark(wall.x, e.y - 24, 40, RUBBLE, 110);
  dustPuff(wall.x, e.y, 10, 1.4);
  SFX.rumble();
  game.shake = Math.max(game.shake, 0.4);
  return true;
}

/* ---------- az öntő ---------- */

function updateScald(e, dt) {
  const r = e.revolt,
    { foe } = r;
  // már elrepült a vas: kivárja a lendület végét
  if (r.flight !== undefined) {
    anim(e, 'fling', dt);
    const before = r.flight;
    r.flight += dt;
    const hit = before < FLIGHT && r.flight >= FLIGHT ? splash(e) : null;
    if (r.flight >= AFTER) leave(e);
    return hit;
  }
  // meghalt, vagy nem lehet utána menni: akkor csak menekül
  if (foe.st === 'dead' || !within(e, foe, CHASE) || !pathClear(e, foe.x)) return void leave(e);
  e.dir = Math.sign(foe.x - e.x) || e.dir;
  if (!r.shouted) {
    r.shouted = true;
    speak(e, 'scald', 1, 2.2);
  }
  if (e.t < READY) {
    e.clock = 0; // maga elé tartja a teli kanalat
    return void anim(e, JOBS[e.job].clip, dt);
  }
  const gap = Math.abs(foe.x - e.x) - FLING;
  if (gap > (r.windup ? 20 : 0)) {
    r.windup = 0;
    return void dash(e, gap, 'lug', dt);
  }
  r.windup = (r.windup || 0) + dt;
  anim(e, 'fling', dt);
  if (r.windup >= SWUNG) release(e);
  return null;
}

function leave(e) {
  dropTool(e);
  resumeEscape(e);
}

// kilöttyen a kanálból
function release(e) {
  const r = e.revolt,
    { foe } = r,
    from = [e.x + e.dir * 18, e.y - 30],
    to = [foe.x, foe.y - 30],
    g = 220;
  Object.assign(r, { flight: 0, span: FLIGHT, from, to });
  SFX.pourHiss();
  for (let i = 0; i < 46; i++) {
    const t = FLIGHT * rnd(0.85, 1.15),
      x = from[0] + rnd(-2, 2),
      y = from[1] + rnd(-2, 2),
      vx = (to[0] + rnd(-7, 7) - x) / t,
      vy = (to[1] + rnd(-9, 9) - y) / t - (g * t) / 2;
    game.particles.push({ x, y, vx, vy, l: t, c: MOLTEN[i % 3], g });
  }
}

// becsapódik; ha a hajcsár még ott van, őt adja vissza
function splash(e) {
  const { foe, to } = e.revolt;
  SFX.pourHiss();
  spark(to[0], to[1], 50, MOLTEN[1], 90, 260);
  spark(to[0], to[1] + 14, 20, MOLTEN[2], 50, 260);
  dustPuff(to[0], e.y, 6, 1.2);
  if (foe.st === 'dead' || Math.abs(foe.x - to[0]) > 24) return null;
  foe.scald = game.time;
  game.shake = Math.max(game.shake, 0.3);
  return foe;
}

// Folytatáskor: aki a lámpás előtt szabadult ki, az a falat azóta ledöntötte.
export function settleRevolts() {
  for (const e of game.entities) {
    const wall = e.k === 'M' && e.free && wallFor(e);
    if (wall) Object.assign(wall, { closed: false, open: 1 });
  }
}
