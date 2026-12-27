// A sugarak színei. Egy kapcsoló a saját színének minden hídját és kapuját átváltja: ami égett, kialszik, ami nem,
// kigyullad. A pálya elején a hidak nem égnek, a kapuk igen.
// switch, bridge, gate: a három jel a pályatérképen; light: a sugár színe (piros, zöld, kék, 0–255)
// eye: kapcsolókristály, a golyó billenti át; timer: időzáras kapcsoló, BEAM_TIME másodperc múlva visszabillen
export const BEAM_TIME = 8;

export const BEAMS = {
  blue: { name: 'kék', switch: '2', bridge: '=', gate: '|', eye: 'x', timer: 'i', light: [64, 158, 255] },
  violet: { name: 'lila', switch: '3', bridge: '~', gate: '!', eye: 'y', timer: 'j', light: [196, 84, 255] },
  green: { name: 'zöld', switch: '4', bridge: '-', gate: ':', eye: 'z', timer: 'm', light: [70, 255, 128] },
};
