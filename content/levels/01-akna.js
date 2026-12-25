// Jelmagyarázat: content/levels/README.md
export default {
  name: 'I. Az akna',
  theme: 0, // bánya
  story: 'akna', // képes történet előtte: content/story/index.js
  intro: 'A felső tárnákban még csak őrök járnak. A kijárat rácsát kulcs nyitja: valahol lent, a mélyben tartják.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Korom? Azt mondták, kivégeztek. Ha lőnek, nyomd a ↓-t, és lapulj a falhoz!',
    'A kulcsot lent őrzik, a középső tárnában.',
    'A kijárat előtt szakadék van. A kék kapcsoló sugárhidat gyújt fölé.',
    'Egy társunk besétált a víz mögé, itt lent, és nem jött vissza. Nézz utána!',
    'Hátulról egyetlen lövés is elég nekik. És hozd ki a bátyámat az olvasztóból!',
    'A kulcsos tárna fölött van egy régi raktár. Létra nincs hozzá, de egy lebegtető felvisz.',
    'Mindenki csak a vizet látja. Te az utat is mögötte.',
  ],

  map: `
################ ################ ################ ################
################ ################ ################ ################
################ ################ ################ ################
#............... ................ ................ ...............#
#P..M........... .....S..G....... ...G......D..... .2.......G..X..#
########..###### ###..#####..#### ######..######## ###======#######
#..............# #..............# #..............# ###......#######
#.+......I.....# #.M.....C....B.# #..L.......M...# ###......#######
############..## ################ ####..########## ###^^^^^^#######

#..............# ##########.....# #..............# ################
#..............# ##########..+RR# #...........+..# ################
#####..######### ##########.##### ##########..#### ################
#..............# #..............# #..............# ################
#.M....G.......# #K....G......M.# #.M.....G....3.# ################
##########..#### #########...#### ####..########## ################
#............... ................ ...............# ###.........####
#..V..C......... ..S......G...... ........C..!.T.# ###v..+.R.M.####
################ ####^^########## ################ ################
`,
};
