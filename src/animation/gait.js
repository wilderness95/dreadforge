// Lépésciklus: a támaszfázisban a talp pontosan a testsebességgel halad hátra, ezért nem csúszik.
import { catmullRom, lerp } from '../core/math.js';

export const footCycle = (G, f) => {
  f = ((f % 1) + 1) % 1;
  if (f < G.st) {
    const v = f / G.st;
    return [
      lerp(G.a, G.b, v),
      v < 0.65 ? 0 : ((v - 0.65) / 0.35) * G.sw[0][1],
      v < 0.2 ? lerp(0.2, 0, v * 5) : v > 0.65 ? lerp(0, G.sw[0][2], (v - 0.65) / 0.35) : 0,
    ];
  }
  return catmullRom(G.sw, (f - G.st) / (1 - G.st));
};
