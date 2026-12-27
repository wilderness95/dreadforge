// Melyik csalókód él épp. A kódok a konzolban írhatók be: src/game/cheats.js, src/ui/console.js
export const cheat = {
  god: false, // semmi nem sebzi
  ammo: false, // nem fogy a lőszer és a tárgy
  strong: false, // minden találata halálos
  fast: false, // gyorsabban fut
  jump: false, // nagyobbat ugrik
  ghost: false, // repül, a falon is át
  unseen: false, // nem veszik észre
  slow: false, // lassú a világ, ő nem
  heads: false, // óriási fejek
};

let used = false;

// Igaz, ha ebben a menetben volt csalás: ilyenkor semmi nem íródik a mentésbe, a rekordok és a fogáskönyv közé.
export const isCheating = () => used;
export const setCheating = (value) => (used = value);

// a főmenüben tiszta lappal indul
export function stopCheating() {
  used = false;
  for (const name in cheat) cheat[name] = false;
}
