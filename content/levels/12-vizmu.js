// Jelmagyarázat: content/levels/README.md
export default {
  name: '3-2. A vízmű',
  theme: 3, // mocsár
  seed: 16, // ettől függ, hogyan szóródik szét a díszlet
  intro: 'A vízmű zsilipjei mögött három pecsét hever. Kristály, időzár, sugárhíd: mindegyikhez más kell.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Guggolj le a keleti résnél! Állva csak a követ látod.',
    'A zöld zár ketyeg, a vízben meg lassú a láb. Ne ácsorogj!',
    'A kék kristály a szakadék túlfelén ül.',
    'A híd nyugati végén hagytak egy pecsétet.',
    'A vízben lakó csak ott támad, ahol fény pislákol.',
    'Három pecsét, három zsilip. Régen ez volt a falu kútja.',
    'Guggolj le a keleti résnél! Állva csak a követ látod.',
    'A zöld zár ketyeg, a vízben meg lassú a láb. Ne ácsorogj!',
    'A kék kristály a szakadék túlfelén ül.',
    'A híd nyugati végén hagytak egy pecsétet.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Hínár',
      look: 'woman',
      lines: [
        'A vízművet nem lehet erővel bevenni. Gondolkodni kell.',
        'Az időzár nyolc ütemet ad. A vízben gázolva ez alig elég.',
      ],
      gift: 'potion',
      again: 'Előbb tudd, merre futsz, aztán húzd meg a zárat.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P...S....G... ..M....N........ .....!..p...C... .......M.......#
########..###### ###..########### ################ ################
#............... ................ ................ .......#....####
#..M....G....... .......b........ .S........G..... ..........y.####
#####..######### wwwwwwwww####### ################ ################
#............... ................ ................ ...............#
#.....m......... ............:... ..p..4....M..... ...............#
########wwwwwwww ##..############ ################ ################

#............... ................ ................ ...............#
#..G.....S...... .....M.......... .........J..M... .............x.#
######..######## ################ #######..####### ####........####
#..............# ................ ................ ####........####
#..M......F....# .p.............. .....G......M... ####........####
########..###### ####========#### ##########..#### ####^^^^^^^^####
#............... ####........#### ................ ...............#
#......+.....M.. ####........#### ......M...G..... .X.............#
################ ####^^^^^^^^#### ################ ################
`,
};
