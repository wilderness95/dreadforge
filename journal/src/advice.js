// Mit érdemes átnézni a pályán: a számokból egyszerű szabályok írnak javaslatot. Új szabály: egy függvény a RULES listába.
// Egy javaslat: { weight, room?, title, text }; a nagyobb weight kerül előre. Az egy teremhez tartozók összevonva jelennek meg.
import { causeName, clock, isBoss, isFoe, number, percent } from './names.js';
import { countBy, isOpen, isSecret, ranked, roomName, total } from './summary.js';

// innentől szól
const LIMITS = {
  deaths: 3, // ennyi halál egy teremben
  lost: 120, // másodperc: ennyi utat kellett átlagosan újrajárni egy halál után
  idle: 90, // másodperc egy teremben menetenként, harc nélkül
  slower: 3, // és ennyiszer több, mint a pálya szokásos terme
  visits: 8, // ennyiszer lépett be menetenként ugyanoda
  share: 0.4, // a sebzés ekkora része egyetlen fajtától
  hurt: 10, // és legalább ennyi életerő
};

function remedyFor(cause) {
  if (isBoss(cause)) return 'Tegyél a csarnok elé lámpást és gyógyitalt, vagy vedd vissza a főnök erejét az adatlapon.';
  if (isFoe(cause)) return 'Vegyél ki innen egy ellenfelet, vagy tegyél elé gyógyitalt.';
  if (cause === 'bomb') return 'Szűk a hely a bombázáshoz: tágíts rajta, vagy tedd arrébb a repedt falat.';
  return 'Talán nem látszik előre a veszély: jelezd fáklyával, vagy szűkítsd a rést.';
}

const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;

const RULES = [
  function stuck({ rooms }) {
    return rooms
      .filter((room) => (room.back.menu ?? 0) >= 2)
      .map((room) => ({
        weight: 100 + room.back.menu,
        room,
        title: `${room.back.menu} visszakérés a lámpáshoz`,
        text: 'A szünetmenüből léptél vissza. Lehet, hogy innen nem vezet ki út.',
      }));
  },

  function hardRooms({ rooms }) {
    return rooms
      .filter((room) => room.deaths.length >= LIMITS.deaths)
      .map((room) => {
        const [[cause, n]] = ranked(countBy(room.deaths, 'by'));
        return {
          weight: 50 + room.deaths.length * 3,
          room,
          title: `${room.deaths.length} halál`,
          text: `Leggyakrabban: ${causeName(cause)} (${n}). ` + remedyFor(cause),
        };
      });
  },

  function farLamps({ rooms }) {
    return rooms
      .map((room) => [room, total(room.deaths.map(({ lost }) => lost)) / room.deaths.length])
      .filter(([room, lost]) => room.deaths.length >= 2 && lost >= LIMITS.lost)
      .map(([room, lost]) => ({
        weight: 40 + lost / 30,
        room,
        title: 'messze a lámpás',
        text: `Egy-egy halál után átlagosan ${clock(lost)} percnyi utat kellett újrajárni. Tegyél közelebb egy lámpást.`,
      }));
  },

  function lostRooms({ rooms }) {
    const seen = rooms.filter((room) => room.runs),
      usual = median(seen.map((room) => room.t / room.runs));
    return seen
      .filter((room) => {
        const t = room.t / room.runs;
        return t >= LIMITS.idle && t >= usual * LIMITS.slower && !total(room.kills) && !total(room.hurt);
      })
      .map((room) => ({
        weight: 35,
        room,
        title: `${clock(room.t / room.runs)} perc harc nélkül`,
        text: 'Talán nem egyértelmű, merre tovább. Egy rab mondata vagy egy fáklya eligazíthat.',
      }));
  },

  function loops({ rooms }) {
    return rooms
      .filter((room) => room.runs && room.in / room.runs >= LIMITS.visits)
      .map((room) => ({
        weight: 20,
        room,
        title: `menetenként ${number(room.in / room.runs)} belépés`,
        text: 'Ha nem elosztó csarnok, akkor sok itt az ide-oda járás. Egy rövidítés segíthet.',
      }));
  },

  function oneCause({ hurt }) {
    const all = total(hurt),
      [cause, n] = ranked(hurt)[0] ?? [];
    if (!cause || !isFoe(cause) || n < LIMITS.hurt || n / all < LIMITS.share) return [];
    return [
      {
        weight: 45,
        title: `${causeName(cause)}: a sebzés ${percent(n, all)}-a`,
        text: 'Tegyél le belőle kevesebbet, vagy vedd vissza az erejét az adatlapon: content/characters/characters.json.',
      },
    ];
  },

  function fewPotions({ got, used, deaths }) {
    if (deaths.length < LIMITS.deaths || (used.potion ?? 0) < (got.potion ?? 0)) return [];
    return [
      {
        weight: 42,
        title: 'Kevés a gyógyital',
        text: `${got.potion ?? 0} felvett italból egy sem maradt, és így is ${deaths.length} halál volt.`,
      },
    ];
  },

  function tooEasy({ done, runs, deaths, used, ends }) {
    if (!done || done < runs || deaths.length || (used.potion ?? 0) > done) return [];
    const left = total(ends.map(({ items }) => items?.potion ?? 0)) / done;
    return [
      {
        weight: 48,
        title: 'Könnyű ez a pálya',
        text: `Egyszer sem estél el, és átlagosan ${number(left)} gyógyital megmaradt. Elbír több ellenfelet.`,
      },
    ];
  },

  function unseen({ done, rooms }) {
    const missed = rooms.filter((room) => isOpen(room) && !room.runs),
      secret = missed.filter(isSecret).length;
    if (!done || !missed.length) return [];
    return [
      {
        weight: 15,
        title: `${missed.length} teremben nem jártál`,
        text:
          `Kijutottál nélkülük: ${missed.map(({ rx, ry }) => `${rx + 1}/${ry + 1}`).join(', ')}.` +
          (secret ? ` Közülük titkos kamra: ${secret}.` : ''),
      },
    ];
  },
];

// [{ room?, title, texts }], fontosság szerint
export function adviceFor(summary) {
  if (!summary.runs) return [];
  const groups = new Map();
  for (const { room, weight, title, text } of RULES.flatMap((rule) => rule(summary)).sort(
    (a, b) => b.weight - a.weight,
  )) {
    const group = groups.get(room ?? title) ?? { room, weight: 0, titles: [], texts: [] };
    group.weight = Math.max(group.weight, weight) + 1; // több jel ugyanott: kicsit előrébb
    group.titles.push(title);
    group.texts.push(text);
    groups.set(room ?? title, group);
  }
  return [...groups.values()]
    .sort((a, b) => b.weight - a.weight)
    .map(({ room, titles, texts }) => ({
      room,
      title: (room ? `${roomName(room)}: ` : '') + titles.join(', '),
      texts,
    }));
}
