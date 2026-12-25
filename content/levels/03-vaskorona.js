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

  map: `
######.........# ################ ################ ################
######..+..R...# ################ ################ ################
######.######### ################ ################ ################
#............... ................ ...............# ###.........####
#M......G...G... ..H.....D..S.... ..........O..X.# ###v..R..A..####
#####...######## ####..########## ################ ################
#..............# #............... ...............# ##............##
#.+.A.C..L..M..# #......6..G..... .+...A......M..# ##v...+...M...##
################ ################ ########..###### ################

#............... ................ ...............# ################
#.....G......... ...G........G... ..G...!........# ################
####..########## ####..####..#### ########E.###### ################
#..............# #......##......# #..............# #..............#
#.M....H.......# #.1.T..##....K.# #.M.V...C....B.# #..2.......H.3.#
##########..#### #####..##..##### ################ #..##======#####
#..............# #............... ................ ....#......#####
#P.I.S...C..V..# #..H.......H.M.. ....C....S...... ....#......#####
################ #######^^####### ################ #####^^^^^^#####
`,
};
