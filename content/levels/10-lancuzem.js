// Jelmagyarázat: content/levels/README.md
export default {
  name: '2-2. A láncüzem',
  theme: 1, // olvasztó
  seed: 14, // ettől függ, hogyan szóródik szét a díszlet
  intro:
    'Itt hajtják a lánckovácsoló gépeket. Feladat: állítsd le mind a három áramfejlesztőt. Mindegyikhez más út vezet.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Az egyik gép odaát áll, a szakadékon túl. Hordó is van mellette.',
    'A rács karja a legalsó szinten van, a felvonóval juthatsz le.',
    'Bombaláda a középső szinten. Ne pazarold, de ha elfogy, vehetsz még.',
    'Amelyik gép fölött vas lóg, azt nem kell közelről megközelíteni.',
    'Napi ezer láncszem. Mától nulla.',
    'A felvonó két szinttel lejjebb is megáll.',
    'Hallod? Már halkabban zúg.',
    'Ha mind áll, a kapu magától nyílik.',
    'Az egyik gép odaát áll, a szakadékon túl. Hordó is van mellette.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Zsarát',
      look: 'woman',
      lines: [
        'Három gép, három módszer. Én látom őket harminc éve.',
        'Az elsőhöz hordó kell, a másodikhoz egy lánc, a harmadikhoz bomba.',
      ],
      gift: 'potion',
      again: 'Hordó, lánc, bomba. Ebben a sorrendben is megy, de nem muszáj.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P...S....M... ............0g.. .......G........ ......M........#
#########..##### ####........#### #..############# #..#############
#............... ####........#### ................ ...............#
#....G.....+.... ####........#### ......M.....l... .....6......g..#
######..######## ####^^^^^^^^#### ##########..#### ################
#............... ................ ................ ...............#
#..........C.... .....N..G....... .S.......B...... ..J.....M......#
#######E.####### ##..############ ################ ###..###########

#............... ..........t..... ................ ...............#
#...M....G...... ................ ....M........... .......G.......#
#######..####### ####.........### #######..####### ########..######
#............... ................ ................ ...............#
#.1.....Y....... ..........g..... ...S.......M.... ....+..........#
################ ################ ################ ##..############
#............... ................ ................ ...............#
#..M....F....... ......+......... .....G.......... ....M.......X..#
################ ################ ################ ################
`,
};
