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
    'Hátulról kétszer akkorát üt rajtuk a golyó. És hozd ki a bátyámat az olvasztóból!',
    'A kulcsos tárna fölött van egy régi raktár. Létra nincs hozzá, de egy lebegtető felvisz.',
    'Mindenki csak a vizet látja. Te az utat is mögötte.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Salak',
      look: 'miner',
      lines: [
        'Korom? Élsz? Azt hittem, akit ide ledobnak, az lent is marad.',
        'Csak egy pisztolyod van? Az őrök sokat bírnak. Lőj, bújj el, lőj megint!',
        'Figyeld a falat! Ahol parázslik a kő, ott lakik benne valami. Ne állj meg előtte!',
      ],
      gift: 'bomb',
      again: 'Ahol parázslik a kő, ott ne állj meg!',
    },
    {
      name: 'Pernye',
      look: 'woman',
      lines: [
        'Halkan! Lent a hajcsár jár, hallom a korbácsát.',
        'Messzire elér vele. De ha leguggolsz, elsuhan fölötted.',
        'Vérebet is tartanak. Állva hiába lősz rá, alacsony. Guggolj le, úgy eltalálod!',
        'Ezt a bátyámnak tettem el. Neked most jobban kell.',
      ],
      gift: 'potion',
      again: 'Ha a bátyámat látod a láncon, mondd meg neki, hogy várom.',
    },
  ],

  map: `
################ ################ ################ ################
################ ################ ################ ################
################ ################ ################ ################
#............... ................ ................ ...............#
#P..M........... .....S..G....... ...G......D..... .2.......G..X..#
########..###### ###..#####..#### ######..######## ###======#######
#..............# #..............# #..............# ###......#######
#.+..N...B.....# #.M.....C....B.# #.......M..F.L.# ###......#######
############..## ################ ####..########## ###^^^^^^#######

#..............# ##########.....# #..............# ################
#.N............# ##########..+RR# #...........+..# ################
#####..######### ##########.##### ##########..#### ################
#..............# #..............# #..............# ################
#.M....G.......# #K....G......M.# #......M...J.3.# ################
##########..#### #########...#### ####..########## ################
#............... ................ ...............# ###.........####
#..V..C......... ..S......G...... ........Y..!.+.# ###v..+.R.M.####
################ ####^^########## ################ ################
`,
};
