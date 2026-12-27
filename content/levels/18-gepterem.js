// Jelmagyarázat: content/levels/README.md
export default {
  name: '6-2. A gépterem',
  theme: 2, // fellegvár
  seed: 22, // ettől függ, hogyan szóródik szét a díszlet
  intro:
    'A trónterem zárait három gép táplálja. Feladat: semmisítsd meg mindet. Itt minden trükköt egyszerre kell tudni.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A lila kristály mélyen ül a résben. Guggolj!',
    'A kék időzár nyugaton, a kapuja keleten. Futás, aztán lövés, guggolva.',
    'A zöld kapcsoló a zöld híd előtt van, egy emelettel.',
    'A teher láncát csak a kapun túli peremről éred el.',
    'A bombaládát a lila kapu mögé zárták.',
    'Ha a gépek megállnak, a Felvigyázó vak lesz.',
    'Sose hittem, hogy valaki eljut idáig.',
    'A lila kristály mélyen ül a résben. Guggolj!',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Szikra',
      look: 'woman',
      lines: [
        'Én olajoztam ezeket a gépeket. Most megmutatom, hogyan halnak meg.',
        'Az egyikre rá kell ejteni a vasat, a másikat a hordók viszik el, a harmadikhoz bomba kell.',
      ],
      gift: 'potion',
      again: 'Vas, hordó, bomba. A zárakat pedig figyeld!',
    },
  ],

  map: `
#............... ..........#...## ................ ..........t....#
#..P.S.....G.... ............y.## ....!...B....... ...............#
######..######## ################ #..############# ####.........###
#............... ................ ................ ...............#
#....M.......... .....G.....M.... ..M............. ...............#
###..########### ########..###### ################ ##............##
#............... ................ ....#.......#### ...............#
#..+.....i...... .......N........ ...|...0.0.g#### .....G....gM...#
##########..#### ###..########### ################ ######..########

#............... ................ ................ ...............#
#......M....G... .......M........ ......J......... ........4......#
####..########## ########..###### #..############# ################
#............... ................ ................ ...............#
#..+.........M.. ................ ................ .......g.......#
################ ##..############ ####--------#### ################
#............... ................ ####........#### ################
#......M....X... ................ ####........#### ################
################ ################ ####^^^^^^^^#### ################
`,
};
