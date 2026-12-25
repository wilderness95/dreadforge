// A sugarak színei. Egy kapcsoló a saját színének minden hídját és kapuját átváltja: ami égett, kialszik, ami nem,
// kigyullad. A pálya elején a hidak nem égnek, a kapuk igen.
// switch, bridge, gate: a három jel a pályatérképen; light: a sugár színe (piros, zöld, kék, 0–255)
export const BEAMS = {
  blue: { name: 'kék', switch: '2', bridge: '=', gate: '|', light: [64, 158, 255] },
  violet: { name: 'lila', switch: '3', bridge: '~', gate: '!', light: [196, 84, 255] },
  green: { name: 'zöld', switch: '4', bridge: '-', gate: ':', light: [70, 255, 128] },
};
