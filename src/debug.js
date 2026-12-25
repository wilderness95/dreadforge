// Fejlesztői fogantyú a böngésző konzoljához: window.hamu
import { anim } from './animation/animator.js';
import { track } from './audio/recorded-track.js';
import { sound } from './audio/state.js';
import { game } from './core/state.js';
import { begin, play } from './game/session.js';
import { updateFilm } from './game/film.js';
import { updateGame } from './game/update.js';
import { draw } from './render/frame.js';
import { titleHero } from './render/scene/characters.js';
import { setScale } from './render/targets.js';
import { view } from './render/view.js';
import { keys, press, release, taps } from './ui/input.js';
import { setCam } from './world/camera.js';
import { cell, solid } from './world/grid.js';
import { LEVELS } from './world/levels.js';

window.hamu = {
  LV: LEVELS,
  step: (n) => {
    for (let i = 0; i < n && game.mode === 'play'; i++) updateGame(1 / 60);
  },
  draw,
  film: (dt) => updateFilm(dt, taps),
  press,
  rel: release,
  begin,
  play,
  K: keys,
  setQ: setScale,
  get ready() {
    return view.ready;
  },
  get Q() {
    return view.scale;
  },
  get time() {
    return game.time;
  },
  set time(v) {
    game.time = v;
  },
  get P() {
    return game.player;
  },
  get ents() {
    return game.entities;
  },
  get AC() {
    return sound.ctx;
  },
  get mus() {
    return sound.music;
  },
  get master() {
    return sound.master;
  },
  set mood(v) {
    sound.mood = v;
    sound.step = 0;
  },
  set sN(v) {
    sound.step = v;
  },
  get sN() {
    return sound.step;
  },
  set heat(v) {
    sound.heat = v;
  },
  get trk() {
    return track;
  },
  get lvl() {
    return game.levelIndex;
  },
  get mode() {
    return game.mode;
  },
  get cam() {
    return game.cam;
  },
  set bombN(v) {
    game.items.bomb = v;
  },
  get items() {
    return game.items;
  },
  get drone() {
    return game.drone;
  },
  get beams() {
    return game.beams;
  },
  cell,
  solid,
  get size() {
    return [game.cols, game.rows];
  },
  anim,
  hero0: titleHero,
  setCam,
};
