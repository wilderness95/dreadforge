// Ütemező: a játék feszültségéhez igazítja a zenét.
import { SONGS } from '../../content/sounds/songs/index.js';
import { CHORDS, NOTE_CODES, PLACES, TRACKS, VASER } from '../../content/sounds/songs/moods.js';
import { playVaser } from '../../content/sounds/songs/vaser.js';
import { taiko } from './acoustic.js';
import { driveLevel, playDrive } from './drive.js';
import { DRUMS, bass, bell, choir, guitar, hit, lead, strings } from './instruments.js';
import { own } from './own-music.js';
import { startTrack, trackMissing } from './recorded-track.js';
import { sound } from './state.js';
import { cutSilent, envelope, noteHz, osc } from './synth.js';
import { isFoe } from '../core/characters.js';
import { clamp, hash } from '../core/math.js';
import { game } from '../core/state.js';
import { fightingBoss } from '../world/bosses.js';
import { inRoom } from '../world/grid.js';

const LOOK_AHEAD = 0.24, // ennyivel előre írja meg a hangokat
  VASER_STEP = 15 / 96;

let nextTime = 0;

export function sequence() {
  if (!sound.ctx) return;
  cutSilent();
  sound.heat = clamp(
    sound.heat +
      (game.mode === 'play' && game.entities.some((e) => isFoe(e.k) && !['dead', 'pat'].includes(e.st) && inRoom(e))
        ? 0.06
        : -0.006),
    0,
    1,
  );
  if (sound.mood === 0 && !own) startTrack();
  if (
    own ||
    (sound.mood === 0 && !trackMissing) ||
    sound.muted ||
    game.mode === 'pause' ||
    sound.ctx.state !== 'running'
  ) {
    nextTime = 0;
    return;
  }
  if (nextTime < sound.ctx.currentTime) nextTime = sound.ctx.currentTime + 0.06;
  const until = sound.ctx.currentTime + LOOK_AHEAD,
    place = game.level.music ?? game.level.theme;
  if (sound.mood === VASER || sound.mood === PLACES) {
    while (nextTime < until) nextTime += playScene(nextTime, SONGS[place] ?? SONGS[0]);
    return;
  }
  playMood(TRACKS[place] ?? TRACKS[0], until);
}

// Mi történik most: ettől függ, hogyan szól a zene.
function sceneNow() {
  if (game.mode === 'title' || game.mode === 'end') return 'theme';
  if (game.mode !== 'play') return 'explore';
  if (fightingBoss()) return 'boss';
  return sound.heat > 0.3 || game.player.aim > 0 || game.player.back > 0 ? 'fight' : 'explore';
}

let song = null, // ami épp szól, és ahogyan
  scene = 'explore';

// Egy lépés a Vasérból vagy a helyszín zenéjéből; visszaadja, milyen hosszú volt.
function playScene(t, local) {
  if (sound.winSteps) {
    playVaser(t, 16 - sound.winSteps--, VASER_STEP, 'win');
    return VASER_STEP;
  }
  const wanted = sceneNow(),
    inCover = game.mode === 'play' && game.player.st === 'cover';
  if (sound.mood === VASER || wanted === 'theme') {
    song = null;
    dress(false);
    playDrive(t, sound.step % 16, 4);
    playVaser(t, sound.step++, VASER_STEP, game.mode !== 'play' ? 'theme' : inCover ? 'cover' : wanted);
    return VASER_STEP;
  }
  if (song !== local) {
    song = local;
    scene = wanted;
    sound.step = 0;
  }
  const beat = song.beat ?? 4;
  // csak lüktetésre vált, hogy ne essen ki az ütemből
  if (wanted !== scene && sound.step % beat === 0) {
    if (wanted !== 'explore' && scene !== 'boss') clash(t);
    scene = wanted;
  }
  const step = 60 / song.tempo[scene] / beat,
    i = sound.step % (beat * 4);
  dress(inCover, scene === 'explore' ? song.loudness : 1);
  if (inCover && (i === 0 || i === beat - 1)) hit(t, 78, 42, 0.34, i ? 0.13 : 0.3, 0); // szívdobogás
  playDrive(t, i, beat);
  song.play(t, sound.step++, step, scene);
  return step;
}

// Kitör a harc.
function clash(t) {
  taiko(t, 0.7, 0.85);
  DRUMS.g(t, 0.4);
}

// Fedezékben tompább a zene; a halkabb hangszerelésű részeket a loudness emeli meg.
function dress(inCover, loudness = 1) {
  const now = sound.ctx.currentTime;
  const isSlow = game.focus > 0.25; // kitérés után, amíg lassú a világ (game/dodge.js)
  sound.muffle.frequency.setTargetAtTime(isSlow ? 480 : inCover ? 620 : 20000, now, isSlow ? 0.03 : inCover ? 0.12 : 0.05);
  sound.trim.gain.setTargetAtTime(loudness, now, 0.2);
}

// Feszült, lopakodó, zúzós: ugyanaz a hangszerelés minden helyszínen, más hangjegyekkel.
function playMood(q, until) {
  const st = 15 / q.bpm;
  dress(false);
  while (nextTime < until) {
    const n = sound.step,
      i = n % 16,
      bar = Math.floor(n / 16),
      b8 = bar % 8,
      sec = Math.floor(bar / 8) % 5,
      t = nextTime,
      hot = sound.heat > 0.3 || driveLevel() > 1,
      am = sound.mood === 2,
      hv = sound.mood === 3;
    playDrive(t, i, 4);
    // tagolás: 0 bevezető, 1 téma, 2 dallam, 3 kórus (szellős), 4 minden
    const P2 = (sec === 2 || sec === 3 ? q.B : q.A)[b8],
      rt = parseInt(P2),
      ch = CHORDS[P2.slice(-1)],
      R = q.root + rt,
      drums = (sec === 1 || sec === 2 || sec === 4 || hv || hot) && (!am || hot),
      full = sec === 4 || hv || hot;
    const vc = ch.map((x) => R + 12 + x + (R + 12 + x < 51 ? 12 : 0));
    if (i === 0 && !(sec === 1 && b8 % 2)) {
      const L = st * (sec === 1 ? 32 : 16);
      strings(t, sec === 3 ? vc.map((x) => x + 12) : vc, L * 0.96, sec === 0 ? 0.05 : 0.042, sec === 4 ? 2600 : 1500);
      if (sec === 0 || am)
        osc('triangle', noteHz(R - 12 + (R < 38 ? 12 : 0)), t, t + L, envelope(t, 0.24, 0.6, L - 0.9, 0.4));
    }
    if ((i === 0 && (sec === 3 || sec === 4 || (am && sec % 2))) || (i === 0 && q.choir && sec))
      choir(t, [vc[0], vc[2], vc[1] + 12], st * 15.5, 0.085);
    const bp = (b8 % 4 === 3 ? q.b2 : q.b1)[i];
    if (bp !== '.' && (sec !== 0 || hot) && (sec !== 3 || hot || hv) && (!am || hot || i % 8 === 0)) {
      const m = R - 12 + (NOTE_CODES[bp] ?? +bp),
        k = m < 28 ? m + 12 : m;
      bass(t, k, st * (i % 4 ? 1.35 : 1.8), 0.4, i % 4 === 0);
      if (hv || (hot && sec === 4)) guitar(t, k + 12, st * (i % 8 === 0 ? 2.2 : 0.95), 0.3);
    }
    if (drums) {
      if (q.k[i] === 'x') DRUMS.k(t);
      if (q.s[i] === 'x' && (full || b8 % 4 === 3 || sec === 2)) DRUMS.s(t, i === 15 ? 0.55 : 0.9);
      if (q.t[i] !== '.' && (b8 % 2 || full)) DRUMS.t(t, +q.t[i], 0.85);
      if (i % 2 === 0 && (sec !== 1 || b8 > 3)) DRUMS.h(t, i % 4 === 2 ? 1 : 0.55);
      if (hot || hv) {
        if (i % 2) DRUMS.h(t, 0.45);
        if (i % 8 === 6) DRUMS.o(t);
      }
      if (b8 === 7 && i > 11) DRUMS.t(t, 2 - (i % 3), 1);
    } else if (!am || b8 % 2 === 0) {
      if (sec !== 1 && (i === 0 || (i === 6 && b8 % 2) || (i === 10 && b8 === 3))) DRUMS.t(t, 0, 0.8);
    }
    if (q.m[i] === 'x' && (drums || b8 % 4 === 2)) DRUMS.m(t, am ? 0.6 : 1);
    if (i === 0 && b8 === 0) DRUMS.g(t, sec === 0 || sec === 3 ? 1 : 0.7);
    if (sec === 2 || sec === 4)
      for (const [a, no, l] of q.le) if (a === n % 128) lead(t, q.root + 12 + no, st * l, 0.07);
    if (sec === 3 || sec === 0 || am) {
      if (i % 4 === 0) {
        const z = q.ar[(bar * 4 + i / 4) % 8];
        if (hash(bar, i, game.level.theme + 9) > 0.3) bell(t, noteHz(q.root + 36 + z), 1.5, 0.055, 3.5, 2.2);
      }
    }
    if ((sec === 1 && i % 2 === 0 && b8 > 3) || (sec === 4 && i % 2 === 0))
      bell(t, noteHz(R + 24 + ch[(i / 2) % 3] + (i % 8 === 6 ? 12 : 0)), 0.22, 0.034, 2, 3);
    sound.step++;
    nextTime += st;
  }
}
