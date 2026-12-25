// Jelmagyarázat: content/levels/README.md
export default {
  name: 'III. A Vaskorona',
  theme: 2, // fellegvár
  story: 'vaskorona', // képes történet előtte: content/story/index.js
  intro:
    'A fellegvár. Itt lakik a Felvigyázó, aki a láncok kulcsát hordja. A csarnokába sugárkapun át visz az út. Az ő pajzsa csak támadás közben nyílik meg.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Ha a Felvigyázó bombát dob, ne lapulj: gurulj!',
    'Mind veled megyünk, Korom. Nyisd ki a kaput!',
    'A Felvigyázó leengedi a pajzsát, mielőtt lő. Akkor lőj te is!',
    'Az első nap óta itt vagyok, a víz mögött. Ide az őrök sem jönnek.',
    'A kar és a kulcs is a középső csarnok kamráiban van.',
    'Nem hittem, hogy valaki eljut idáig.',
    'A lila kapcsoló keleten van, a hídon túl. Ha őr áll a hídon, oltsd ki alatta!',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Üszök',
      look: 'miner',
      lines: [
        'Innen lentről fényesnek látszik a korona. Közelről csak vas.',
        'A Felvigyázó nevet, ha eltalál. Amíg nevet, nincs előtte a pajzs. Az a te pillanatod!',
      ],
      gift: 'potion',
      again: 'Amíg nevet, nincs előtte a pajzs!',
    },
    {
      name: 'Zsarátnok',
      look: 'woman',
      lines: [
        'Három napja ülök itt a tüskék mellett. Ide egyik őr sem jön le.',
        'Fölöttem van a kék kapcsoló. A hídja a túloldalra visz, ott a lila.',
        'Ha a Felvigyázó meghal, ne állj meg ünnepelni. Hozd ki őket!',
      ],
      gift: 'drone',
      again: 'Mindenkit hozz ki, Korom!',
    },
  ],

  map: `
######.........# ################ ################ ################
######..+..R...# ################ ################ ################
######.######### ################ ################ ################
#............... ................ ...............# ###.........####
#M......G...G... ..H.....D..S.... ..........O..X.# ###v..R..A..####
#####...######## ####..########## ################ ################
#..............# #............... ...............# ##............##
#.+.A.J..L..M..# #......6..G..... .+...A......M..# ##v...+...M...##
################ ################ ########..###### ################

#............... ................ ...............# ################
#.....G......... ...G........Y... ..G...!........# ################
####..########## ####..####..#### ########E.###### ################
#..............# #......##......# #..............# #..............#
#.M....H.......# #.1.T..##....K.# #.M.V...C....B.# #..2.......H.3.#
##########..#### #####..##..##### ################ #..##======#####
#..............# #............... ................ ....#......#####
#P.A.S.N....V..# #..H......FH.M.. ....F....S...... .N..#......#####
################ #######^^####### ################ #####^^^^^^#####
`,
};
