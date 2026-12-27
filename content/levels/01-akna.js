// Jelmagyarázat: content/levels/README.md
export default {
  name: '1-1. Az akna',
  was: 'I. Az akna', // a régi neve: a játéknapló ez alapján is megtalálja
  theme: 0, // bánya
  seed: 0, // a díszlet mintája: maradjon a régi, akkor is, ha a sorrend változik
  story: 'akna', // képes történet előtte: content/story/index.js
  intro:
    'Lent, ahová senkit sem küldenek vissza. Kiút csak keleten van, de előtte egy rézajtó és egy szakadék áll. A főaknából minden járat elérhető.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Korom? Azt mondták, kivégeztek! Kiút csak keleten van, a tárnák végén.',
    'Ha lőnek, nyomd a {down}-t, és lapulj a falhoz! Aztán lőj, amikor töltenek.',
    'Nyolcan alszunk egy priccsen. Aludnánk, ha hagynának.',
    'A hajcsár odaát van. Előbb hallod a korbácsát, mint a lépteit.',
    'Messzire elér a korbácsával. De ha leguggolsz, elsuhan fölötted.',
    'Onnan túlról már meleg jön. Az az olvasztó. A fiamat is oda vitték.',
    'Vérebet is tartanak. Alacsony dög: állva fölé lősz. Guggolj le, úgy eltalálod!',
    'Ahol parázslik a kő, ott lakik benne valami. Ne állj meg előtte!',
    'Befalaztak, mert megláttam, mi világít odabent. Kristály. Abból csinálják a koronájukat.',
    'Átjöttél a fényen? Mi hordtuk alá a követ, és sose mertünk rálépni.',
    'Az ott a rézkulcs. A keleti ajtóé.',
    'Egy társunk besétált itt a víz mögé, és nem jött vissza. Nézz utána!',
    'Innen minden járat elérhető. Nyugaton a kristály, lent a víz, keleten a rézajtó.',
    'Az az ajtó rézkulcsot kér. A kijárat felé nincs másik út.',
    'Itt pihennek az őrök. A fejük fölött egyetlen láncon lóg egy mázsa vas. Csak mondom.',
    'Nem a víz zúg így. A víz mögött zúg valami.',
    'Mindenki csak a vizet látja. Te az utat is mögötte.',
    'Hallottam, ahogy lőttök odakint. Azt hittem, engem kerestek.',
    'Amikor betört a víz, lezárták a szintet. Minket bent felejtettek.',
    'Az a kapcsoló hidat gyújt a szakadék fölé. A kapu is attól alszik ki odaát, rövidebb arra vissza.',
    'A futó lépteket meghallják. De aki halkan megy mögéjük, annak egyetlen ütés is elég.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Salak',
      look: 'miner',
      lines: [
        'Korom? Élsz? Azt hittem, akit ide ledobnak, az lent is marad.',
        'Csak egy pisztolyod van? Az őrök sokat bírnak. Lőj, bújj el, lőj megint! Hátulról kétszer annyit ér a golyó.',
        'A vörös hordókban olaj van. Lőj bele, és állj odébb! Ami mellette áll, azt elviszi.',
        'A főaknába rács zárja az utat. A karja odébb van, a szállás végén, a hajcsárnál.',
      ],
      gift: 'bomb',
      again: 'A kar a szállás végén van. Az húzza föl a rácsot.',
    },
    {
      name: 'Pernye',
      look: 'woman',
      lines: [
        'Két dolog kell ahhoz, hogy kijuss. A rézajtót keleten egy kulcs nyitja: a kristálytárna alján őrzik.',
        'Az ajtón túl szakadék van. A kék kapcsoló sugárhidat gyújt fölé, de az lent van, az elöntött szinten.',
        'Ezt a bátyámnak tettem el. Neked most jobban kell.',
      ],
      gift: 'potion',
      again: 'A kulcs nyugaton, a kék kapcsoló lent. Ha a bátyámat látod a láncon, mondd meg neki, hogy várom.',
    },
    {
      name: 'Meddő',
      look: 'miner',
      lines: [
        'Hallod? Odafönt már az olvasztó dübörög. Oda visznek minden ércet, amit kifejtünk.',
        'Ott páncélosok járnak. Pisztollyal nehéz lesz. De a Kohómesternek puskája van.',
        'Vidd ezt, és hozd ki őket is!',
      ],
      gift: 'potion',
      again: 'A Kohómester puskája, azt szerezd meg!',
    },
  ],

  map: `
################ ################ ################ ################ ################ ################
################ ################ ################ ################ ################ ################
################ ################ ################ ################ ################ ################
#..............# #..............# #..............# #............... ...............# #..............#
#..P.......M...# #.m............# #.N........G...# #..M........+... W.1.m...J...m..# #.+.....0G..M..#
#####..######### ####..########## #######..####### ##########..#### #####..######### #####..#########
#............... ................ ................ ................ ...............# #..............#
#....ll..+...... .........G.0.... ..S.......G..l.. ......G...Q...l. .........C...l.# #..X....G......#
################ ################ ################ ##..############ ################ ###########..###

################ ################ ################ #..............# ################ #...t..........#
################ ################ ###..........### #........Y...M.# ################ #.........Y....#
################ ################ ###..........### ######..######## ################ ###..###########
#..............# #............... ................ ...............# #............... ...............#
#.+....F....M..# #.......M..W.... ..G............. .6...........B.# #............... ......G....M...#
####..########## ####..########## ####........#### ################ ###..##======### ################
#............... ...............# #..............# ################ #....##......### ################
#...S....G..0... ..ll..C.....L..# #..............# ################ #....##^^^^^^### ################
#..############# ################ ##..########..## ################ #..############# ################

#........t.....# ##########.....# #..............# ################ #......t.......# ################
#.......C......# ##########..+RR# #.........G....# ################ #........G.....# ################
#########..##### ##########.##### ####..########## ################ ######..######## ################
#..............# #..............# #..............# #..............# #..............# #..............#
#.K....J....m..# #..V.........M.# #.N.........M..# #..M....G...+.l# #.......J.m....# #..V......N..M.#
####..########## #########...#### #########..##### #####..######### ####..########## #######..#######
#............... ................ ................ ................ ................ ...............#
#...0..G........ ..ll..Y....0.W.. ....S........... ......G.0..D.... .Q.ll...G..0.... ....S.......l.B#
################ ################ #######..####### ##..############ ################ ################

################ ################ #..............# #..............# ################ ################
################ ################ #........0..G..# #......|.......# ################ ################
################ ################ ####..########## ###########..### ################ ################
####........#### #............... ................ ................ ...............# ####........####
####v..+..M.#### #.....G.....l... ..l............. ...S..l...C..... ......Y........# ####v..R..m.####
################ ##..##wwwwwww### ###wwwwwwwwww### #####wwwww###### #########..##### ################
################ #..............# ################ ################ #..............# ################
################ #.....M...F..+.# ################ ################ #.2.l.J....m.M.# ################
################ ################ ################ ################ ################ ################
`,

  // szabadon elhelyezett díszek; a fajtáik: content/levels/props.js
  props: [
    { prop: 'crystalHeart', x: 960, y: 324 }, // a nagy terem
    { prop: 'bunks', x: 1204, y: 120, yaw: 0.1 },
    { prop: 'torch', x: 1240, y: 120, yaw: -1.4 },
    { prop: 'bunks', x: 1276, y: 120, yaw: -0.03 },
    { prop: 'bunks', x: 1374, y: 120, yaw: 0.1 },
    { prop: 'torch', x: 1404, y: 120, yaw: 1.8 },
    { prop: 'bunks', x: 1444, y: 120, yaw: 0.1 },
    { prop: 'bunks', x: 1302, y: 192, yaw: -0.01 },
    { prop: 'torch', x: 1338, y: 192, yaw: 0.6 },
    { prop: 'barrel', x: 1362, y: 192, yaw: -0.2 },
    { prop: 'bunks', x: 1482, y: 192, yaw: -0.01 },
    { prop: 'torch', x: 1620, y: 120, yaw: -0.6 },
    { prop: 'bunks', x: 1654, y: 120, yaw: -0.08 },
    { prop: 'tools', x: 1696, y: 120, yaw: 0.02 },
    { prop: 'bunks', x: 1758, y: 120, yaw: 0.1 },
    { prop: 'torch', x: 1866, y: 120, yaw: 0.2 },
    { prop: 'bunks', x: 1596, y: 192, yaw: -0.01 },
    { prop: 'torch', x: 1636, y: 192, yaw: -0.2 },
    { prop: 'bunks', x: 1826, y: 192, yaw: -0.01 },
    { prop: 'crates', x: 1874, y: 192, yaw: -0.18 },
    { prop: 'cavein', x: 46, y: 120, yaw: 0.05 },
    { prop: 'tools', x: 170, y: 120, yaw: 0.02 },
    { prop: 'minecart', x: 306, y: 120, yaw: 0.1 },
    { prop: 'minecart', x: 150, y: 192, yaw: -0.02 },
    { prop: 'crates', x: 300, y: 192, yaw: -0.02 },
    { prop: 'torch', x: 534, y: 120, yaw: 0.2 },
    { prop: 'winch', x: 584, y: 120, yaw: 0.01 },
    { prop: 'crates', x: 654, y: 120, yaw: 0.02 },
    { prop: 'minecart', x: 714, y: 120, yaw: 0.02 },
    { prop: 'tools', x: 444, y: 192, yaw: -0.02 },
    { prop: 'minecart', x: 534, y: 192, yaw: -0.02 },
    { prop: 'cavein', x: 704, y: 192, yaw: -0.01 },
    { prop: 'crates', x: 868, y: 120, yaw: 0.02 },
    { prop: 'torch', x: 908, y: 120, yaw: 0.2 },
    { prop: 'minecart', x: 992, y: 120, yaw: -0.06 },
    { prop: 'tools', x: 1098, y: 120, yaw: 0.02 },
    { prop: 'torch', x: 858, y: 192, yaw: -0.2 },
    { prop: 'winch', x: 898, y: 192, yaw: -0.01 },
    { prop: 'minecart', x: 1108, y: 192, yaw: -0.02 },
    { prop: 'bones', x: 1212, y: 264, yaw: 0.06 },
    { prop: 'torch', x: 1248, y: 264, yaw: 1.4 },
    { prop: 'cage', x: 1332, y: 217, yaw: 0.06 },
    { prop: 'torch', x: 1402, y: 264, yaw: 0.6 },
    { prop: 'bones', x: 1482, y: 264, yaw: 0.06 },
    { prop: 'crates', x: 1222, y: 336, yaw: 0.02 },
    { prop: 'minecart', x: 1332, y: 336, yaw: 0.02 },
    { prop: 'torch', x: 1378, y: 336, yaw: 1 },
    { prop: 'cavein', x: 1482, y: 336, yaw: 0.01 },
    { prop: 'winch', s: 1.75, z: -16, x: 960, y: 408 },
    { prop: 'glow', r: 120, color: [255, 170, 100], a: 0.9, z: 0, x: 960, y: 326 },
    { prop: 'glow', r: 80, color: [120, 160, 220], a: 0.6, x: 878, y: 276 },
    { prop: 'glow', r: 80, color: [120, 160, 220], a: 0.6, x: 1048, y: 276 },
    { prop: 'chain', n: 22, z: -14, x: 918, y: 240 },
    { prop: 'chain', n: 14, z: -16, x: 1014, y: 240 },
    { prop: 'torch', x: 798, y: 336, yaw: 0.2 },
    { prop: 'torch', x: 1122, y: 336, yaw: -0.6 },
    { prop: 'post', x: 838, y: 408, yaw: -0.02 },
    { prop: 'post', x: 1082, y: 408, yaw: -0.1 },
    { prop: 'minecart', x: 818, y: 408, yaw: -0.02 },
    { prop: 'torch', x: 874, y: 408, yaw: 0.6 },
    { prop: 'torch', x: 1054, y: 408, yaw: 0.6 },
    { prop: 'crates', x: 1108, y: 408, yaw: -0.02 },
    { prop: 'minecart', x: 828, y: 480, yaw: 0.06 },
    { prop: 'torch', x: 918, y: 480, yaw: 0.6 },
    { prop: 'crates', x: 958, y: 480, yaw: 0.06 },
    { prop: 'tools', x: 1098, y: 480, yaw: 0.06 },
    { prop: 'torch', x: 852, y: 552, yaw: -0.6 },
    { prop: 'winch', x: 928, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 1098, y: 552, yaw: 0.2 },
    { prop: 'torch', x: 828, y: 624, yaw: -0.2 },
    { prop: 'minecart', x: 958, y: 624, yaw: -0.02 },
    { prop: 'torch', x: 1028, y: 624, yaw: -0.2 },
    { prop: 'crates', x: 1098, y: 624, yaw: -0.02 },
    { prop: 'seam', x: 436, y: 336, yaw: 0.1 },
    { prop: 'seam', x: 574, y: 336, yaw: 0.01 },
    { prop: 'torch', x: 668, y: 336, yaw: -0.6 },
    { prop: 'crates', x: 714, y: 336, yaw: 0.02 },
    { prop: 'seam', x: 444, y: 408, yaw: -0.01 },
    { prop: 'minecart', x: 614, y: 408, yaw: -0.02 },
    { prop: 'torch', x: 644, y: 408, yaw: -0.2 },
    { prop: 'tools', x: 714, y: 408, yaw: -0.02 },
    { prop: 'seam', x: 54, y: 336, yaw: -0.03 },
    { prop: 'tools', x: 120, y: 336, yaw: 0.02 },
    { prop: 'seam', x: 222, y: 336, yaw: 0.1 },
    { prop: 'seam', x: 330, y: 336, yaw: 0.01 },
    { prop: 'torch', x: 140, y: 408, yaw: -0.2 },
    { prop: 'seam', x: 184, y: 408, yaw: -0.05 },
    { prop: 'minecart', x: 290, y: 408, yaw: -0.02 },
    { prop: 'torch', x: 330, y: 408, yaw: -0.2 },
    { prop: 'seam', x: 60, y: 480, yaw: 0.03 },
    { prop: 'tools', x: 130, y: 480, yaw: 0.06 },
    { prop: 'seam', x: 180, y: 480, yaw: 0.03 },
    { prop: 'seam', x: 330, y: 480, yaw: 0.03 },
    { prop: 'torch', x: 80, y: 552, yaw: 0.2 },
    { prop: 'seam', x: 130, y: 552, yaw: 0.01 },
    { prop: 'bones', x: 210, y: 552, yaw: 0.02 },
    { prop: 'seam', x: 250, y: 552, yaw: 0.01 },
    { prop: 'seam', x: 60, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 100, y: 624, yaw: -0.2 },
    { prop: 'minecart', x: 210, y: 624, yaw: -0.02 },
    { prop: 'seam', x: 300, y: 624, yaw: -0.01 },
    { prop: 'seam', x: 524, y: 552, yaw: 0.01 },
    { prop: 'tools', x: 574, y: 552, yaw: 0.02 },
    { prop: 'torch', x: 444, y: 624, yaw: -0.2 },
    { prop: 'minecart', x: 494, y: 624, yaw: -0.02 },
    { prop: 'seam', x: 614, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 674, y: 624, yaw: -0.2 },
    { prop: 'torch', x: 918, y: 696, yaw: 0.6 },
    { prop: 'cavein', x: 978, y: 696, yaw: 0.03 },
    { prop: 'crates', x: 1098, y: 696, yaw: 0.06 },
    { prop: 'torch', x: 804, y: 768, yaw: 1 },
    { prop: 'post', x: 828, y: 768, yaw: 0.02 },
    { prop: 'lintel', x: 858, y: 723, yaw: 0.01 },
    { prop: 'post', x: 1098, y: 768, yaw: 0.02 },
    { prop: 'torch', x: 1118, y: 768, yaw: 0.2 },
    { prop: 'torch', x: 494, y: 768, yaw: 0.2 },
    { prop: 'post', x: 514, y: 768, yaw: 0.02 },
    { prop: 'post', x: 722, y: 768, yaw: -0.14 },
    { prop: 'cavein', x: 484, y: 840, yaw: -0.01 },
    { prop: 'torch', x: 584, y: 840, yaw: -0.2 },
    { prop: 'crates', x: 684, y: 840, yaw: -0.02 },
    { prop: 'crates', x: 1232, y: 696, yaw: 0.06 },
    { prop: 'torch', x: 1272, y: 696, yaw: 0.6 },
    { prop: 'minecart', x: 1402, y: 696, yaw: 0.06 },
    { prop: 'post', x: 1202, y: 768, yaw: 0.02 },
    { prop: 'torch', x: 1252, y: 768, yaw: 0.2 },
    { prop: 'post', x: 1414, y: 768, yaw: 0.18 },
    { prop: 'cavein', x: 1482, y: 768, yaw: 0.01 },
    { prop: 'cavein', x: 1596, y: 768, yaw: 0.01 },
    { prop: 'minecart', x: 1726, y: 768, yaw: 0.02 },
    { prop: 'tools', x: 1866, y: 768, yaw: 0.02 },
    { prop: 'torch', x: 1620, y: 840, yaw: -1 },
    { prop: 'crates', x: 1736, y: 840, yaw: -0.02 },
    { prop: 'torch', x: 1826, y: 840, yaw: -0.2 },
    { prop: 'crates', x: 1876, y: 840, yaw: -0.02 },
    { prop: 'torch', x: 1262, y: 552, yaw: 0.2 },
    { prop: 'minecart', x: 1312, y: 552, yaw: 0.02 },
    { prop: 'crates', x: 1402, y: 552, yaw: 0.02 },
    { prop: 'torch', x: 1482, y: 552, yaw: 0.2 },
    { prop: 'tools', x: 1232, y: 624, yaw: -0.02 },
    { prop: 'winch', x: 1348, y: 624, yaw: 0.03 },
    { prop: 'torch', x: 1388, y: 624, yaw: 0.6 },
    { prop: 'crates', x: 1482, y: 624, yaw: -0.02 },
    { prop: 'bunks', x: 1596, y: 480, yaw: 0.03 },
    { prop: 'torch', x: 1636, y: 480, yaw: 0.6 },
    { prop: 'bunks', x: 1786, y: 480, yaw: 0.03 },
    { prop: 'torch', x: 1826, y: 480, yaw: 0.6 },
    { prop: 'crates', x: 1876, y: 480, yaw: 0.06 },
    { prop: 'torch', x: 1636, y: 552, yaw: 0.2 },
    { prop: 'bunks', x: 1716, y: 552, yaw: 0.01 },
    { prop: 'barrel', x: 1826, y: 552, yaw: 0.2 },
    { prop: 'torch', x: 1866, y: 552, yaw: 0.2 },
    { prop: 'crates', x: 1596, y: 624, yaw: -0.02 },
    { prop: 'bunks', x: 1666, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 1776, y: 624, yaw: -0.2 },
    { prop: 'bunks', x: 1836, y: 624, yaw: -0.01 },
    { prop: 'cavein', x: 2120, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 2250, y: 552, yaw: 0.2 },
    { prop: 'torch', x: 1980, y: 624, yaw: -0.2 },
    { prop: 'winch', x: 2120, y: 624, yaw: -0.01 },
    { prop: 'tools', x: 2190, y: 624, yaw: -0.02 },
    { prop: 'minecart', x: 2230, y: 624, yaw: -0.02 },
    { prop: 'crates', x: 2060, y: 264, yaw: 0.06 },
    { prop: 'torch', x: 2120, y: 264, yaw: 0.6 },
    { prop: 'minecart', x: 2220, y: 264, yaw: 0.06 },
    { prop: 'torch', x: 1980, y: 336, yaw: 0.2 },
    { prop: 'cavein', x: 2120, y: 336, yaw: 0.01 },
    { prop: 'bones', x: 2250, y: 336, yaw: 0.02 },
    { prop: 'tools', x: 2090, y: 120, yaw: 0.02 },
    { prop: 'torch', x: 2180, y: 120, yaw: 0.2 },
    { prop: 'crates', x: 2250, y: 120, yaw: 0.02 },
    { prop: 'torch', x: 1960, y: 192, yaw: -0.2 },
    { prop: 'torch', x: 2036, y: 192, yaw: 0.6 },
    { prop: 'winch', x: 2150, y: 192, yaw: -0.01 },
    { prop: 'minecart', x: 2250, y: 192, yaw: -0.02 },
    { prop: 'torch', x: 1570, y: 336 },
    { prop: 'post', x: 1620, y: 336 },
    { prop: 'lintel', x: 1634, y: 291 },
    { prop: 'post', z: -17, x: 1648, y: 336 },
    { prop: 'torch', x: 1676, y: 336 },
    { prop: 'torch', x: 1886, y: 336 },
    { prop: 'post', x: 1858, y: 336 },
    { prop: 'crates', x: 1596, y: 408 },
    { prop: 'moss', w: 90, len: 18, x: 1656, y: 288 },
    { prop: 'glow', r: 90, color: [90, 160, 255], a: 0.7, x: 1771, y: 366 },
    { prop: 'rock1', x: 1716, y: 406 },
    { prop: 'rock0', x: 1798, y: 406 },
    { prop: 'chain', n: 9, x: 1742, y: 288 },
  ],

  // ezekben a termekben nincs magától szétszórt díszlet (oszlop,sor, 0-tól)
  bareRooms: ['4,1'],
};
