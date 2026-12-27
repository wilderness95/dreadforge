// Jelmagyarázat: content/levels/README.md
export default {
  name: '2-1. A salakcsatorna',
  theme: 1, // olvasztó
  story: 'olvaszto', // képes történet előtte: content/story/index.js
  seed: 13, // ettől függ, hogyan szóródik szét a díszlet
  intro: 'A salakcsatorna zsilipjeit időzár hajtja: meghúzod, és futnod kell. Feladat: gyűjtsd össze a három pecsétet.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Az időzár ketyeg. Ha elkéstél, húzd meg újra!',
    'A fal repedezett, a hordó meg tele van olajjal. Érted, ugye?',
    'Amikor gyorsul a ketyegés, már ne indulj neki.',
    'A vérebet előbb intézd el, aztán húzd a kart.',
    'A lila zár egy emelettel lejjebb van, mint a kapuja. Mászni is kell.',
    'A pecséteket a salakmesterek elosztották egymás közt.',
    'Az időzár ketyeg. Ha elkéstél, húzd meg újra!',
    'A fal repedezett, a hordó meg tele van olajjal. Érted, ugye?',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Kormos',
      look: 'miner',
      lines: [
        'Itt a zsilipek maguktól visszacsapódnak. Nyolc ütésnyi időd van.',
        'Előbb tisztítsd meg az utat, csak azután indítsd a zárat!',
      ],
      gift: 'bomb',
      again: 'Előbb az út, aztán a zár, aztán a lábad.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P....S....... ....N.G......... ..M............. .....G......+..#
######..######## ##..############ ################ ################
#............... ................ ................ ...............#
#......M........ ..l....0W....... ......G......... ...l....M....p.#
###..########### ################ ################ ################
#............... ................ ................ ...............#
#.....i......... .......Y....|... ..p..2....M..... ...............#
##########..#### ###..########### ################ ################

#............... ................ ................ ...............#
#..S............ .......G........ .....M.......... ........!..3.p.#
####..########## ###########..### ######..######## #####..#########
#............... ................ ................ ...............#
#..0.....C...... ........l....... ..j....H....+... .......M.......#
###########..### #####..######### ##########..#### ################
#............... ................ ................ ...............#
#.M......+...... .......F........ ..0...........G. ....M.......X..#
################ ################ ################ ################
`,
};
