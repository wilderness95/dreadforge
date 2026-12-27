// Háttérhangok: a helyszín folyamatos zaja, időnként megszólaló hangjai, a közeli vízesés, tűz és sugárhíd zúgása, és
// hogy mennyire visszhangzik a terem. A helyszínek hangjai: content/sounds/places/
import { crackle, windBuffer } from './nature.js';
import { sound } from './state.js';
import { cutAfter, filter } from './synth.js';
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { clamp, rnd } from '../core/math.js';
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { view } from '../render/view.js';
import { cell } from '../world/grid.js';
import { soundscapeAt } from '../world/ground.js';

const TICK = 0.1; // másodperc
const LEVEL = 2.4; // a teljes csatorna erősítése
const LONGEST = 12; // másodperc: ennél egyik esemény sem szól tovább
const HEARD_FROM = 210; // játékpixel: ennyiről hallatszik egy forrás

let playing = null, // az éppen szóló helyszín: { place, out, stop, next: mikor szóljanak az események }
  sources = null, // { fall, fire, beam }: { gain, pan }
  size = 0,
  sizeOf = '';

export function startAmbience() {
  sources = {
    fall: source([
      ['lowpass', 900, 0.5, 0.5],
      ['bandpass', 2600, 0.7, 0.22],
    ]),
    fire: source([
      ['bandpass', 420, 0.8, 0.5],
      ['highpass', 3400, 0.6, 0.05],
    ]),
    beam: hum([110, 220.7, 331]),
  };
  setInterval(update, TICK * 1000);
}

export function update() {
  const { ctx } = sound,
    active = game.mode === 'play' && !document.hidden;
  sound.ambience.gain.setTargetAtTime(active ? LEVEL * settings.ambience : 0, ctx.currentTime, active ? 0.5 : 0.15);
  if (!active || ctx.state !== 'running') return;
  const place = soundscapeAt(game.player.x, game.player.y);
  if (playing?.place !== place) {
    playing?.stop();
    playing = startPlace(place);
  }
  playEvents();
  hearSources();
  const hall = place.hall * (0.5 + 1.1 * roomSize());
  sound.hall.gain.setTargetAtTime(hall, ctx.currentTime, 0.3);
  sound.slap.gain.setTargetAtTime(place.slap, ctx.currentTime, 0.3);
}

/* ---------- a helyszín ---------- */
function loop(to) {
  const node = sound.ctx.createBufferSource();
  node.buffer = windBuffer();
  node.loop = true;
  node.connect(to);
  node.start(0, rnd(5));
  return node;
}

function startPlace(place) {
  const { ctx } = sound,
    out = ctx.createGain(),
    nodes = [];
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
  out.connect(sound.ambience);
  for (const { type, freq, q, v, sway, every } of place.bed) {
    const level = ctx.createGain(),
      wave = ctx.createOscillator(),
      depth = ctx.createGain();
    level.gain.value = v * (1 - sway / 2);
    depth.gain.value = (v * sway) / 2;
    wave.frequency.value = 1 / every;
    wave.connect(depth).connect(level.gain);
    wave.start();
    level.connect(out);
    nodes.push(wave, loop(filter(type, freq, q, level)));
  }
  for (const [frequency, v] of place.hum) {
    const o = ctx.createOscillator(),
      level = ctx.createGain();
    o.frequency.value = frequency;
    level.gain.value = v;
    o.connect(level).connect(out);
    o.start();
    nodes.push(o);
  }
  return {
    place,
    out,
    next: place.events.map(({ every }) => ctx.currentTime + rnd(0.3, 1) * every[1]),
    stop() {
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      for (const node of nodes) node.stop(ctx.currentTime + 2.5);
      cutAfter(out, ctx.currentTime + 2.5);
    },
  };
}

function playEvents() {
  const now = sound.ctx.currentTime;
  playing.place.events.forEach(({ play, every, v }, i) => {
    if (now < playing.next[i]) return;
    // egyszerre legfeljebb egyszer szól, utána új szünet
    playing.next[i] = now + rnd(...every);
    play(now + 0.05, v, somewhere(playing.out));
  });
}

// Egy véletlen irány és távolság: ami messzebb van, halkabb és tompább.
function somewhere(to) {
  const { ctx } = sound,
    distance = rnd(),
    pan = ctx.createStereoPanner(),
    level = ctx.createGain();
  pan.pan.value = rnd(-0.85, 0.85);
  level.gain.value = 1 - 0.65 * distance;
  pan.connect(level).connect(to);
  cutAfter(level, ctx.currentTime + LONGEST);
  return filter('lowpass', 7000 * 0.14 ** distance, 0.5, pan);
}

/* ---------- a közeli források ---------- */
function source(layers) {
  const out = emitter();
  for (const [type, freq, q, v] of layers) {
    const level = sound.ctx.createGain();
    level.gain.value = v;
    level.connect(out.gain);
    loop(filter(type, freq, q, level));
  }
  return out;
}

function hum(frequencies) {
  const out = emitter();
  frequencies.forEach((f, i) => {
    const o = sound.ctx.createOscillator(),
      level = sound.ctx.createGain();
    o.type = i ? 'sine' : 'triangle';
    o.frequency.value = f;
    level.gain.value = 0.5 / (i + 1);
    o.connect(level).connect(out.gain);
    o.start();
  });
  return out;
}

function emitter() {
  const gain = sound.ctx.createGain(),
    pan = sound.ctx.createStereoPanner();
  gain.gain.value = 0;
  gain.connect(pan).connect(sound.ambience);
  return { gain, pan };
}

const LOUDNESS = { fall: 0.11, fire: 0.05, beam: 0.035 };

function hearSources() {
  const { rx, ry } = game.cam,
    room = view.rooms[rx + '_' + ry],
    ox = rx * ROOM_W,
    oy = ry * ROOM_H;
  const heard = {
    fall: (room?.falls ?? []).map(({ x, y1 }) => [ox + x, oy + y1]),
    fire: (room?.torch ?? []).map(({ x, y }) => [ox + x, oy + y]),
    beam: game.entities.filter((e) => ['bridge', 'barrier'].includes(e.k) && e.closed).map((e) => [e.x, e.y]),
  };
  for (const kind in heard) {
    let level = 0,
      side = 0;
    for (const [x, y] of heard[kind]) {
      const dx = x - game.player.x,
        near = clamp(1 - Math.hypot(dx, (y - game.player.y) * 1.4) / HEARD_FROM, 0, 1) ** 2;
      level += near;
      side += near * clamp(dx / 170, -0.8, 0.8);
    }
    const { gain, pan } = sources[kind],
      now = sound.ctx.currentTime;
    gain.gain.setTargetAtTime(Math.min(1.4, level) * LOUDNESS[kind], now, 0.12);
    pan.pan.setTargetAtTime(level ? side / level : 0, now, 0.12);
    if (kind === 'fire' && level > 0.04 && rnd() < 0.09) crackle(now, Math.min(1, level) * 0.06, pan);
  }
}

// 0–1: az oszlopok mekkora részében van legalább öt csempényi szabad magasság
function roomSize() {
  const { rx, ry } = game.cam,
    id = [game.level.name, rx, ry].join();
  if (id === sizeOf) return size;
  sizeOf = id;
  let tall = 0;
  for (let c = 0; c < 16; c++) {
    let run = 0,
      longest = 0;
    for (let r = 0; r < 9; r++) {
      run = cell(rx * 16 + c, ry * 9 + r) === '#' ? 0 : run + 1;
      longest = Math.max(longest, run);
    }
    if (longest >= 5) tall++;
  }
  return (size = tall / 16);
}
