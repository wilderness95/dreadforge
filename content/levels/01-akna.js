// Jelmagyarázat: content/levels/README.md
export default {
  name: 'I. Az akna',
  theme: 0, // bánya
  intro: 'A felső tárnákban még csak őrök járnak. A kijárat rácsát kulcs nyitja: valahol lent, a mélyben tartják.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Korom? Azt mondták, kivégeztek. Ha lőnek, nyomd a ↓-t, és lapulj a falhoz!',
    'A kulcsot lent őrzik, a középső tárnában.',
    'Hátulról egyetlen lövés is elég nekik.',
    'Vigyázz a vakférgekkel, azok elől nem lehet elbújni.',
    'A bátyám az olvasztóban van. Hozd ki őt is.',
    'A kulcsos tárna fölött van egy régi raktár. Létra nincs hozzá, de egy lebegtető felvisz.',
  ],

  map: `
################ ################ ################
################ ################ ################
################ ################ ################
#............... ................ ...............#
#P..M........... .....S..G....... ...G......D..X.#
########..###### ###..#####..#### ######..########
#..............# #..............# #..............#
#.+......I.....# #.M.....C....B.# #..L.......M...#
############..## ################ ####..##########

#..............# ##########.....# #..............#
#..............# ##########..+RR# #...........+..#
#####..######### ##########.##### ##########..####
#..............# #..............# #..............#
#.M....G.......# #K....G......M.# #.M.....G......#
##########..#### #########...#### ####..##########
#............... ................ ...............#
#....C.......... ..S......G...... ........C....T.#
################ ####^^########## ################
`,
};
