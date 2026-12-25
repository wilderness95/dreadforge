// Az alaphelyzet: minden póz ebből indul, és csak azt írja felül, ami eltér. A térd és a könyök helyét a gép számolja.
//   hx, hh      csípő (előre, magasság)
//   tl, tb      derék- és hátdőlés            hr, look   fej dőlése és oldalra nézése
//   tw          vállcsavar                    cv, rear   fedezékben / hátralövésben (0–1)
//   fx, fh, fr  közeli láb (előre, magasság, talpdőlés)
//   bx, bh, br  távoli láb
//   gx, gh, ga  fegyver a vállhoz képest (előre, magasság, szög); gz a mélysége,
//               gy oldalra fordulása (negatív: a cső a túlsó váll felé), pu a pumpálás
//   nw, ow      közeli / távoli kéz a fegyveren (1) vagy szabadon (0)
//   nx, nh      a szabad közeli kéz helye     ox, oh     a szabad távoli kéz helye
//   wide    ennyivel kerül oldalra mindkét szabad kéz (széttárt kar)
//   rt, ly, pv  az egész test fordulása, emelése, forgáspontja; yw, sd a ferdítése
export const BASE_POSE = {
  hx: 0,
  hh: 19.6,
  tl: 0.03,
  tb: 0.07,
  hr: 0,
  look: 0,
  tw: 0,
  cv: 0,
  rear: 0,
  fx: 3.6,
  fh: 0,
  fr: 0,
  bx: -3.8,
  bh: 0,
  br: 0,
  gx: 1.6,
  gh: -8.6,
  ga: -0.42,
  gz: 2.3,
  gy: 0,
  pu: 0,
  nw: 1,
  ow: 1,
  nx: 1,
  nh: -12,
  ox: 2,
  oh: -12,
  wide: 0,
  eb: 1,
  eo: 1,
  rt: 0,
  ly: 0,
  pv: 0,
  yw: 0,
  sd: 0,
};
