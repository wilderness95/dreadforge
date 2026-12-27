// Jelmagyarázat: content/levels/README.md
export default {
  name: '4-2. A kőbánya',
  theme: 4, // kanyon
  seed: 18, // ettől függ, hogyan szóródik szét a díszlet
  intro:
    'Az érczúzókat három áramfejlesztő hajtja. Feladat: tedd tönkre mindet. Lánc, olajoshordó, bomba: ami kéznél van.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A lánc a perem magasságában van. Alattunk a gép.',
    'Egyik hordó robbantja a másikat. Az elsőt elég meglőni.',
    'A hordós résbe nem férsz be. De a golyód befér, ha guggolsz.',
    'Az utolsó gép rács mögött áll, a karja feljebb van.',
    'Bombaládát a nyugati oldalon hagytak.',
    'A felvonó visz le a gépterem aljára.',
    'Három éve nem volt ilyen csönd.',
    'Vigyázz, a skorpiók a zajra jönnek!',
    'A lánc a perem magasságában van. Alattunk a gép.',
    'Egyik hordó robbantja a másikat. Az elsőt elég meglőni.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Görgeteg',
      look: 'miner',
      lines: [
        'Robbantómester voltam. Most seprek.',
        'Ha hordók állnak sorban, az elsőt lődd meg, a többit bízd rájuk. De ne állj közel!',
      ],
      gift: 'bomb',
      again: 'Messziről, és guggolva. Úgy nőhet meg az ember öregnek.',
    },
  ],

  map: `
#............... ................ ..........t..... ...............#
#..P....S...C... ......G......... ................ ......M........#
######..######## ##########..#### ####.........### ################
#............... ................ ................ ...............#
#......M........ .....q......N... ..........g..... ..G........+...#
###..########### ##..############ ################ #########..#####
#............... ......#.......## ................ ...............#
#.B............. .......0.0.0.g## ......M......... ....G.....M....#
##########..#### ################ ################ #####..#########

#............... ................ ................ ...............#
#...M....G...... ......M......... ....S........... .......q...M.1.#
#####..######### ###..########### ######..######## ######E.########
#............... ................ ................ ...............#
#.....q......... ....l....M...... .......G........ ..M..........+.#
################ ##..############ ################ ######..########
#............... ................ ...............# ...............#
#..M....+....... .......G........ ..0.......q....# .g...6......X..#
################ ################ ################ ################
`,
};
