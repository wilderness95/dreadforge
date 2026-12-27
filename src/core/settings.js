// A játékos beállításai: a böngésző megjegyzi őket. A menüben a Beállítások lap állítja (src/ui/pages.js).
const KEY = 'hamuakna-beallitasok';

export const settings = {
  volume: 0.8, // hangerő (0–1)
  music: 0.8, // a zene aránya ehhez képest (0–1)
  ambience: 0.8, // a háttérhangok aránya (0–1)
  retro: false, // kevés szín, nagy képpontok, szaggatott mozgás
  sharp: true, // a kép mindig legalább a kijelző felbontásában készül; kikapcsolva gyenge gépen gyorsabb, de elmosódhat
  difficulty: 'normal', // content/difficulty.js
  shake: true, // képremegés robbanáskor, találatkor
  hints: true, // E jel a használható dolgok fölött
};

try {
  const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
  for (const name in settings) if (typeof saved[name] === typeof settings[name]) settings[name] = saved[name];
} catch {}

export function setSetting(name, value) {
  settings[name] = value;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {}
}
