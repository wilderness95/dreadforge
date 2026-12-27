// Jelmagyarázat: content/levels/README.md
export default {
  name: '3-1. A cölöpfalu',
  theme: 3, // mocsár
  story: 'mocsar', // képes történet előtte: content/story/index.js
  seed: 15, // ettől függ, hogyan szóródik szét a díszlet
  intro:
    'A lápi falu népét cölöpök közé láncolták. Feladat: senki sem maradhat láncon. A kijárat a jádeajtó mögött van.',
  rescue: true,

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A rézkulcsot lent hagyták, a víz fölött.',
    'A jádekulcs a rézajtó mögött van. Sose tartanak mindent egy helyen.',
    'Ne hagyj itt senkit! Tizenöten vagyunk.',
    'A férjem lejjebb van. Keresd meg!',
    'A fények a vízen nem szentjánosbogarak.',
    'A vízesés mögött szokott elbújni a kisfiú, amíg megvolt.',
    'Alattunk is van egy szint. Ott a legrosszabb.',
    'Köszönöm. Azt hittem, itt nőnek rám a gyökerek.',
    'A hajcsár a hídon jár. Csak a korbácsát ne!',
    'Még alattam is kopognak.',
    'A rubin fénye nincs itt. Ide réz és jáde kell.',
    'Amíg egy is láncon van, a kapu nem enged.',
    'Voltunk húszan.',
    'Vigyél ki innen, mielőtt feljön a víz.',
    'Én vagyok az utolsó? Nem? Akkor siess!',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Iszap',
      look: 'miner',
      lines: [
        'Senkit sem hagyunk itt. Ez nálunk törvény.',
        'A rézkulcs nyugaton, egy emelettel lejjebb. Azzal jutsz el a jádéhoz, a jádéval a kijárathoz.',
        'De előbb járd be a falut, mind a hat szintjét!',
      ],
      gift: 'potion',
      again: 'Réz, jáde, kijárat. És közben minden láncot oldj el!',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P....S....... ..M.........G... ......D......M.. .....k......+..#
#########..##### ###..########### ################ ################
#............... ................ ................ ...............#
#..K....M....... ......G....C.... ..l.....M....d.. ..M.....X......#
####..########## ########..###### #####..######### ################
#............... ................ ................ ...............#
#......b........ ..M.......N..... .......Y........ ....V..M.......#
##wwwwwwwww##### ############..## ###..########### ################

#............... ................ ................ ...............#
#.M.......G..... ............M... .S.......l...... ..G.........M..#
############..## ######..######## ####wwwwwww##### #########..#####
#............... ................ ................ ...............#
#..C..M......... .......J...m.... .b.........M.... ........+......#
################ ####..########## wwwwwww##..##### ################
####........#### ................ ................ ...............#
####v..+*...#### .......+........ .........M...... ..M............#
################ ################ ################ ################
`,
};
