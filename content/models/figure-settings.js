// Modellbeállítások. A betűk: G őr, H páncélos, O Felvigyázó, M rab, hero Korom.

// méretszorzó
export const FIGURE_SCALE = { hero: 1.0, G: 1.0, H: 1.1, O: 1.14, M: 0.97 };

// mennyire fordul a néző felé (radián)
export const FIGURE_YAW = { hero: 0.18, G: 0.3, H: 0.34, O: 0.4, M: 0.45 };

// a fa és fém rajzolatának iránya: [x, y, z]
export const GRAIN_AXIS = {
  lintel: [1, 0, 0],
  brace: [1, 0, 0],
  deck: [1, 0, 0],
  lift: [1, 0, 0],
  crate: [1, 0, 0],
  post: [0, 1, 0],
  door: [0, 1, 0],
  lantern: [0, 1, 0],
  shotgun: [1, 0, 0],
};
