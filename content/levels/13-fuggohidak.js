// Jelmagyarázat: content/levels/README.md
export default {
  name: '4-1. A függőhidak',
  theme: 4, // kanyon
  story: 'kanyon', // képes történet előtte: content/story/index.js
  seed: 17, // ettől függ, hogyan szóródik szét a díszlet
  intro: 'A szurdok fölött három szín sugárhídjai feszülnek. Feladat: szerezd meg a három pecsétet a túloldalakról.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A kék híd kristálya a túlparton van. Lőj át!',
    'A lila kapu kapcsolója egy emelettel a kapu alatt van, de onnan nem látod.',
    'A zöld egyszerre gyújt hidat és old kaput.',
    'A skorpiónak elöl páncélja van. Gurulj mögé!',
    'Aki leesik a hídról, azt a tüskék fogadják.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Kavics',
      look: 'miner',
      lines: [
        'Én húztam ki ezeket a sugarakat, a korona parancsára.',
        'Ami kapu, azt a kapcsoló eloltja. Ami híd, azt meggyújtja. Egyszerre mindet, ami egy színű.',
      ],
      gift: 'potion',
      again: 'Egy szín, egy kapcsoló, az egész szurdokban.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P....S...C... ..............x. .....M......!... ...p...........#
######..######## ####========#### ################ ################
#............... ####........#### ................ ################
#....G.......... ####........#### ..q..........3.. ################
###..########### ####^^^^^^^^#### ##########..#### ################
#............... ................ ................ ...............#
#........M...... .......q.....N.. ....S........... ...G.V..+......#
##########..#### ################ #..############# ################

#............... ................ ................ ...............#
#...4.......M... ..........G..... ..M............. ...p.......X...#
################ ########..###### ####--------#### ################
#............... ................ ####........#### ################
#......q....M... ......:......... ####........#### ################
################ ##..############ ####^^^^^^^^#### ################
#............... ................ ################ ####........####
#..p.......+.... ................ ################ ####v..+*...####
################ ################ ################ ################
`,
};
