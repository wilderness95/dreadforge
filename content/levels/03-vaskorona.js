// Jelmagyarázat: content/levels/README.md
export default {
  name: 'III. A Vaskorona',
  theme: 2, // fellegvár
  intro:
    'A fellegvár. Itt lakik a Felvigyázó, aki a láncok kulcsát hordja. Az ő pajzsa csak támadás közben nyílik meg.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A kar és a kulcs is a középső csarnok kamráiban van.',
    'A Felvigyázó leengedi a pajzsát, mielőtt lő. Akkor lőj te is!',
    'Ha bombát dob, ne lapulj: gurulj!',
    'Mind veled megyünk, Korom.',
    'Nyisd ki a kaput, és mindenki hazamehet.',
    'Nem hittem, hogy valaki eljut idáig.',
  ],

  map: `
######.........# ################ ################
######..+..R...# ################ ################
######.######### ################ ################
#............... ................ ...............#
#M......G...G... ..H.....D..S.... ..........O..X.#
#####...######## ####..########## ################
#..............# #............... ...............#
#.+...C..L..M..# #......6..G..... .+..........M..#
################ ################ ########..######

#............... ................ ...............#
#.....G......... ...G........G... ......G........#
####..########## ####..####..#### ########E.######
#..............# #......##......# #..............#
#.M....H.......# #.1....##....K.# #.M.....C....B.#
##########..#### #####..##..##### ################
#..............# #..............# ################
#P...S...C.....# #..H.......H.M.# ################
################ #######^^####### ################
`,
};
