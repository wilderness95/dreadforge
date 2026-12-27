// Jelmagyarázat: content/levels/README.md
export default {
  name: '1-2. A dinamóház',
  theme: 0, // bánya
  seed: 11, // ettől függ, hogyan szóródik szét a díszlet
  intro: 'A korona gépei hajtják a kijárat zárját. Feladat: rombold le mindkét áramfejlesztőt. Golyó nem fogja őket.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A kijáratot két gép tartja zárva. Amíg zúgnak, senki sem jut ki.',
    'Az egyik a rács mögött zúg. Golyóval hiába próbálod, bomba kell neki.',
    'A hajcsár a kart őrzi. Azzal megy fel odafönt a rács.',
    'Bombát a bányászok ládájában találsz, egy emelettel lejjebb.',
    'Láttad a vasat a lánc végén? A másik gép pont alatta zúg.',
    'A láncot csak a peremről éred el, alulról nem.',
    'Ne állj a teher alá, amikor meglövöd!',
    'Menj, mielőtt valaki újraindítja őket.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Csákány',
      look: 'miner',
      lines: [
        'Te vagy az, aki nem lőtt? Akkor figyelj.',
        'Két áramfejlesztő zárja a kijáratot. Az egyik a rács mögött van, a rács karja a hajcsárnál.',
        'A másik fölött lóg egy teher. Ha a láncát a peremről ellövöd, elintézi helyetted.',
      ],
      gift: 'potion',
      again: 'Kar, rács, bomba. A másikhoz elég egy jól célzott golyó.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P.....S..M... ...N....G....... ....6.......g... .......M.....+.#
######..######## ###########..### ################ ################
#............... ................ ................ ...............#
#......G........ .B...l.......... ........C....... ...1..J...m....#
###..########### #########..##### ######..######## ################
#............... ................ ................ ...............#
#.....M...C..... .......G........ ....S........... ......H....+...#
########..###### ################ ################ ###..###########

#............... ................ ...........t.... ...............#
#......G........ ........M....... ................ .....l....G....#
###########..### ######..######## ######.......... ##..############
#............... ................ ................ ...............#
#.M.....C....... ..l.....M....... .S.........g.... .......+.......#
####..########## ###########..### ################ ################
#............... ................ ................ ...............#
#........F...... .......G........ ..M............. .X.............#
################ ################ ################ ################
`,
};
