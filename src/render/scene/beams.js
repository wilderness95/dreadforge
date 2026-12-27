// Sugárhidak, sugárkapuk és a kapcsolóik. e.v: mennyire ég (0–1); a szabályaik: src/game/beams.js
import { BEAMS, BEAM_TIME } from '../../../content/levels/beams.js';
import { TILE } from '../../core/constants.js';
import { smooth } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { sprite } from '../sprites.js';
import { addLight, addModel } from './collector.js';

const BRIDGE = 8,
  GATE = 9; // rajzok a sprite shaderben

const lampOf = (light) => light.map((v) => (v / 255) ** 1.6);

export function addBridge(e) {
  const { light } = BEAMS[e.color],
    half = (e.w * TILE) / 2;
  // kialudva a lencséi halványan pislognak, hogy látsszon, melyik kapcsolóhoz tartozik
  const em = Math.max(e.v * 1.7, 0.16 + 0.12 * Math.sin(game.time * 3));
  for (const d of [-1, 1])
    addModel('bridgeHead', placeModel(e.x + d * (half - 2.2), e.y, -3.5, { yaw: d < 0 ? 0 : Math.PI }), {
      lamp: lampOf(light),
      em,
      sd: d + 3,
    });
  if (e.v <= 0) {
    for (const d of [-1, 1]) sprite(e.x + d * (half - 7), e.y + 2.5, 6, 5, 5, 0, 0, light, em * 0.5);
    return;
  }
  sprite(e.x, e.y + 3, 5.5, half - 6.5, 9, 0, BRIDGE, light, e.v, e.c);
  const n = Math.max(2, Math.round(e.w / 2));
  for (let i = 0; i < n; i++) {
    const x = e.x + ((i + 0.5) / n - 0.5) * 2 * half;
    if (Math.abs(x - e.x) / half > 1 - e.v) addLight(x, e.y + 3, 62, light, 2.1 * e.v, 13);
  }
}

export function addBarrier(e) {
  const { light } = BEAMS[e.color],
    em = Math.max(e.v * 1.7, 0.16 + 0.12 * Math.sin(game.time * 3));
  for (const top of [0, 1])
    addModel('gateHead', placeModel(e.x, e.y - top * 48, -5.5, { roll: top * Math.PI }), {
      lamp: lampOf(light),
      em,
      sd: top + 5,
    });
  if (e.v <= 0) return;
  sprite(e.x, e.y - 24, 4, 11.5, 20, 0, GATE, light, e.v * (1 + (e.zap > 0.35 ? 0.9 : 0)), e.c);
  for (const y of [11, 37]) addLight(e.x, e.y - y, 58, light, 1.9 * e.v, 14);
}

// kalitkás kristály oszlopon: a színe mutatja, melyik sugarat váltja
export function addEye(e) {
  const { light } = BEAMS[e.color],
    { x, y } = e,
    on = game.beams[e.color],
    pulse = on ? 1.15 : 0.8 + 0.2 * Math.sin(game.time * 3.2 + x),
    hit = e.hit || 0;
  addModel('eye', placeModel(x, y, -8, { yaw: game.time * 0.7, roll: Math.sin(hit * 14) * hit * 0.09 }), {
    lamp: lampOf(light),
    em: 1.5 * pulse + hit * 2,
    sd: x % 30,
  });
  sprite(x, y - 22, -4, 14, 16, 0, 0, light, 0.3 * pulse + hit * 0.5);
  addLight(x, y - 22, 64, light, 2.1 * pulse + hit * 3, 8);
}

// kapcsoló, fölötte öt lámpa: ahogy fogy az idő, egyenként kialszanak
export function addTimer(e) {
  addSwitch(e);
  const { light } = BEAMS[e.color],
    lit = e.left > 0 ? Math.ceil((e.left / BEAM_TIME) * 5) : 0,
    blink = e.left > 0 && e.left < 2 ? 0.55 + 0.45 * Math.sin(game.time * 22) : 1;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.2 + 0.15 * i),
      x = e.x - Math.cos(a) * 17,
      y = e.y - 36 - Math.sin(a) * 9;
    sprite(x, y, -4, 3.4, 3.4, 0, 0, light, i < lit ? 1.3 * blink : 0.22);
  }
  if (lit) addLight(e.x, e.y - 46, 46, light, 1.3 * blink, 6);
}

export function addSwitch(e) {
  const { light } = BEAMS[e.color],
    { x, y } = e,
    on = game.beams[e.color];
  addModel('switchb', placeModel(x, y - 25, -13), { lamp: lampOf(light), em: on ? 1.9 : 0.55, sd: x });
  // lefelé lóg, amíg nem kapcsolták át; átbillenéskor a néző felé fordul
  addModel('switcha', placeModel(x, y - 25 + 5.2, -9.4, { pitch: 2.75 * (1 - smooth(e.v)) + 0.04, s: 0.96 }));
  const pulse = on ? 1 : 0.6 + 0.25 * Math.sin(game.time * 3.2);
  sprite(x, y - 37.4, -8, 6, 6, 0, 0, light, 0.8 * pulse);
  addLight(x, y - 36, 44, light, 1.7 * pulse, 0);
}
