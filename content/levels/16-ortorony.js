// Jelmagyarázat: content/levels/README.md
export default {
  name: '5-2. Az őrtorony',
  theme: 5, // havas hegység
  seed: 20, // ettől függ, hogyan szóródik szét a díszlet
  intro:
    'A hágó őrtornyában tartják a foglyokat. Feladat: oldd el mindet. A rubinkulcs olyan peremen van, ahová nem lehet felmászni.',
  rescue: true,

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A lebegtető a rézajtó mögött van.',
    'A rézkulcs egy emelettel a bejárat fölött lóg.',
    'Van egy akna, amiben semmi kapaszkodó. Oda lebegtetni kell.',
    'A rubinajtó mögött a kijárat.',
    'Mind le akarunk jutni. Mind!',
    'A toronyból látni a tábortüzeiteket.',
    'A lebegtetőt fel is veheted, ha szilárd talajon állsz.',
    'Fönt még vannak hárman.',
    'A hórém éjjel-nappal fel-alá jár.',
    'Azt mondták, innen csak lefelé vezet út. Ugorva.',
    'Te tényleg visszajöttél értünk?',
    'Ne hagyd itt a lánckulcsot!',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Dér',
      look: 'miner',
      lines: [
        'Én kezeltem a torony lebegtetőit, amíg volt mit.',
        'Az utolsó a rézajtó mögött maradt. Ott, ahol az akna nyílik: tedd le, és állj rá!',
      ],
      gift: 'potion',
      again: 'Réz, lebegtető, rubin. Ebben a sorrendben.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..M.........M.. ..G............. ........M....... .....M.....G...#
#########..##### ###..########### ######..######## ##..############
#............... ................ ................ ...............#
#.....h......... .......M........ ......G......... ....U......X...#
####..########## ##########..#### ########..###### ################
#............... ................ ................ ...............#
#......M........ .......h........ .......+........ ........M......#
##########..#### #####..######### ################ ####..##########

#............... ................ ######.......### ...............#
#.G......M...... ..........G..... ######..u....### .......l.......#
###..########### ########..###### ######.######### ################
#............... ................ #####...######## ################
#..K......M..... .......J........ #####...######## ################
########..###### ################ #####...######## ################
#............... ................ ................ ...............#
#..P.S..N....M.. ..........D..... .....M.L........ .......M.......#
################ ################ ################ ################
`,
};
