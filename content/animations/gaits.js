// Futás és séta lépésciklusa. A támaszfázisban a talp pontosan a testsebességgel halad hátra, ezért nem csúszik.
// c: egy teljes ciklus hossza, st: a támaszfázis aránya, a és b: a talp eleje és vége a földön,
// sw: a levegőben megtett út pontjai [előre, magasság, dőlés]
export const RUN_GAIT = {
  c: 58,
  st: 0.32,
  a: 9.2,
  b: -9.4,
  sw: [
    [-9.4, 1.2, -0.8],
    [-12, 7.5, -1.5],
    [-4.5, 10.5, -1.25],
    [6, 8.2, -0.35],
    [11.6, 3.6, 0.25],
    [9.2, 0, 0.15],
  ],
};

export const WALK_GAIT = {
  c: 30,
  st: 0.6,
  a: 9,
  b: -9,
  sw: [
    [-9, 0.8, -0.6],
    [-8.4, 3.2, -0.9],
    [-2, 3.6, -0.4],
    [4.5, 2.8, 0.1],
    [9.6, 1.6, 0.3],
    [9, 0, 0.2],
  ],
};
