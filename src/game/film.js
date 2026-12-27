// Filmszerű pillanatok: a kép ráközelít valakire. Itt az van, mikor és meddig; a képet a render/passes.js nagyítja,
// a névtáblát a ui/film.js mutatja. A főnök belépője alatt áll a világ, bármelyik gombbal átugorható.
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { animBeast } from '../animation/beasts.js';
import { CHARACTERS } from '../core/characters.js';
import { smooth } from '../core/math.js';
import { game } from '../core/state.js';
import { hideTitle, showTitle } from '../ui/film.js';

// másodpercek: mennyi idő alatt közelít, meddig marad, mennyi idő alatt tér vissza; zoom: a nagyítás
const SHOTS = {
  entrance: { near: 0.55, stay: 2.2, back: 0.45, zoom: 1.62 },
  rage: { near: 0.14, stay: 0.6, back: 0.5, zoom: 1.28 },
  fall: { near: 0.3, stay: 1.5, back: 0.8, zoom: 1.45 },
  death: { near: 1.5, stay: Infinity, back: 0, zoom: 1.3 }, // Korom halála: az újraéledésig
};

export function film(kind, who) {
  if (game.film?.kind === 'entrance') return;
  game.film = { kind, who, t: 0 };
}

// Igaz, amíg a főnök belépője tart: ilyenkor a világ áll.
export const isStaged = () => game.film?.kind === 'entrance';

// Minden valódi képkockában lép, a lassítás és a megállás alatt is. taps: a friss gombnyomások (ui/input.js); azért
// kívülről jön, mert a szerkesztő is használja ezt a fájlt, a játék irányítása nélkül.
export function updateFilm(dt, taps) {
  const { film: now } = game;
  if (!isStaged()) hideTitle();
  if (!now || game.slide) return; // előbb a teremváltás ér véget
  const { near, stay, back } = SHOTS[now.kind],
    before = now.t;
  now.t += dt;
  if (now.kind === 'death' && game.player.st !== 'dead') return void (game.film = null);
  if (now.kind === 'entrance') stage(now, before, dt, taps);
  if (now.t >= near + stay + back) game.film = null;
}

function stage(now, before, dt, taps) {
  const { who } = now,
    { near, stay } = SHOTS.entrance,
    { boss, name, title, model } = CHARACTERS[who.k],
    reached = (t) => before < t && now.t >= t;
  game.time += dt;
  game.shake = Math.max(0, game.shake - dt);
  if (reached(dt)) {
    SFX.entrance();
    forget(taps); // ami a belépő előttről maradt, az ne ugorja át
    who.dir = game.player.x < who.x ? -1 : 1;
  }
  if (reached(near)) {
    showTitle(name, title);
    game.shake = 0.35;
  }
  who.sh = false; // a pajzsát leengedi
  if (now.t > 0.25) (model.skeleton === 'humanoid' ? anim : animBeast)(who, boss.entrance, dt * 0.8);
  // átugrás: gombnyomásra visszatér a kép
  if (now.t > 0.3 && now.t < near + stay && Object.values(taps).some((left) => left > 0)) {
    now.t = near + stay;
    forget(taps);
  }
  if (now.t >= near + stay) hideTitle();
}

const forget = (taps) => {
  for (const k in taps) taps[k] = 0;
};

// Hol tart a közelítés: mire néz (a teremben), mekkora a nagyítás, és 0–1 között mennyire van benne. Üres, ha nincs film.
export function filmNow() {
  const { film: now } = game;
  if (!now) return null;
  const { near, stay, back, zoom } = SHOTS[now.kind],
    k = smooth(now.t / near) * (back ? 1 - smooth((now.t - near - stay) / back) : 1),
    { who } = now;
  return {
    k,
    zoom: 1 + (zoom - 1) * k,
    x: who.x - game.cam.x,
    y: who.y - game.cam.top - (CHARACTERS[who.k]?.body.hitHeight ?? 40) * 0.6,
  };
}
