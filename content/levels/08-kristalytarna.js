// Jelmagyarázat: content/levels/README.md
export default {
  name: '1-3. A kristálytárna',
  theme: 0, // bánya
  seed: 12, // ettől függ, hogyan szóródik szét a díszlet
  intro:
    'Három pecsét nyitja a tárna kapuját. A sugarakat a kristályok váltják: nem nyúlni kell hozzájuk, hanem meglőni őket.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Azt a kristályt odaát nem éred el. De a golyód igen.',
    'Három pecsét. Az őrmester hármat hordott, és mindig mást zárt el velük.',
    'Alacsony az a rés. Állva a sziklát lövöd, guggolva a kristályt.',
    'A lila kapu mögött tartják az egyik pecsétet.',
    'Amelyik kristályt egyszer meglőtted, azt még egyszer meglőheted.',
    'Sose lépj a sötét hídra, amíg nem ég!',
    'A zöld kristály a szakadék túlsó peremén ül. Onnan nézd, ahonnan látod.',
    'Ha megvan mind a három, lent keresd a kijáratot.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Parázs',
      look: 'woman',
      lines: [
        'Én csiszoltam ezeket a kristályokat. Ne nevess, valaminek élni kellett.',
        'Ha golyó éri őket, átváltják a saját színük hidját és kapuját, az egész tárnában.',
        'Ahol a kristály mélyen ül egy résben, guggolj le, úgy lőj!',
      ],
      gift: 'potion',
      again: 'Kék, lila, zöld. Mindegyik a maga színét váltja.',
    },
  ],

  map: `
#............... ................ ...............# ####...........#
#..P..M......... ..............x. .....G......p..# ####..........M#
#######..####### ####========#### ################ ######..########
#............... ####........#### ................ ...........#..##
#.....G......... ####........#### ......l.....M... .............y##
###..########### ####^^^^^^^^#### #########..##### ################
#............... ................ ................ ...............#
#.......M...C... .......G....N... .....S.......!.. .p.......+.....#
##########..#### #..############# ###..########### ################

#............... ................ ................ ...............#
#............... ..............z. ...M...G........ .....J..m......#
#####..######### ####........#### #..############# ################
#............... ................ ................ ...............#
#..M.....l...... .....G.......... ..S..........M.. ..........p....#
##########..#### #..############# ####--------#### ##..############
#............... ................ ####........#### ...............#
#..+............ ........C....... ####........#### ....X..........#
################ ################ ####^^^^^^^^#### ################
`,
};
