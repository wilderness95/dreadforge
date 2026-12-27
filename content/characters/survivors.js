// A szabad túlélők külseje és ajándékai. Hogy ki hol áll és mit mond, az a pályafájl survivors mezőjében van.
// Új alak: egy modell (content/models) és egy sor ide.
export const LOOKS = {
  miner: { name: 'Öreg bányász', mesh: 'N' },
  woman: { name: 'Asszony', mesh: 'N2' },
};

export const GIFTS = {
  potion: 'Gyógyital',
  bomb: 'Bomba',
  levitator: 'Lebegtető',
  drone: 'Vasdongó',
  glider: 'Siklóbomba',
  key: 'Rézkulcs',
  jadeKey: 'Jádekulcs',
  rubyKey: 'Rubinkulcs',
  part: 'Fegyveralkatrész (jobb puska)',
  machinegun: 'Gépfegyver',
  riveter: 'Szegecselő',
  flamer: 'Lángszóró',
  ammo: 'Lőszer',
};

export const meshOf = (e) => (LOOKS[e.look] ?? LOOKS.miner).mesh;
