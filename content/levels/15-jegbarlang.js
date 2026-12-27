// Jelmagyarázat: content/levels/README.md
export default {
  name: '5-1. A jégbarlangok',
  theme: 5, // havas hegység
  story: 'havas', // képes történet előtte: content/story/index.js
  seed: 19, // ettől függ, hogyan szóródik szét a díszlet
  intro: 'A jég alatt minden zár visszacsapódik. Feladat: három pecsét, három időzár. A hórémek nem várnak rád.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Előbb tisztítsd meg a járatot, aztán indítsd az órát!',
    'A lila híd nem ég sokáig. Állj neki a futásnak!',
    'A zöld zár lent van, a kapuja fönt. Mássz, ahogy csak bírsz!',
    'A hórém a falnak rohan, és elszédül. Akkor lőj!',
    'Ha késtél, ne ugorj a kialvó hídra!',
    'A kapu nem csukódik rád, amíg alatta állsz.',
    'Fázom. Siess!',
    'Előbb tisztítsd meg a járatot, aztán indítsd az órát!',
    'A lila híd nem ég sokáig. Állj neki a futásnak!',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Zúzmara',
      look: 'woman',
      lines: [
        'A hegyiek órazárat szereltek mindenre, amit féltettek.',
        'Számold a ketyegést: a végén magasabban szól.',
      ],
      gift: 'potion',
      again: 'Nyolc ütem. Aki kettőt tétovázik, hatból gazdálkodhat.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P....S...i... ......h......... ........|.p..... .....M..2......#
######..######## ################ ################ ################
#............... ................ ................ ...............#
#.....G......... .....M.......... ......+......... ..G...........M#
###..########### ########..###### ################ ################
#............... ................ ................ ...............#
#..M............ j............... ................ ..p..3....M....#
##########..#### ################ ####~~~~~~~~#### ################

#............... ................ ####........#### ################
#..p..4..:..G... ......h......... ####........#### ################
################ ##..############ ####^^^^^^^^#### ################
#............... ................ ................ ...............#
#......M....N... .........n...... ....h....M...... ..+.........X..#
########..###### ################ #####..######### ################
#............... ................ ................ ...............#
#..B...M........ ................ ......G....0.... .......M.......#
################ ################ ################ ################
`,
};
