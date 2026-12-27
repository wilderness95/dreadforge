// Jelmagyarázat: content/levels/README.md
export default {
  name: '2-3. Az olvasztó',
  was: 'II. Az olvasztó', // a régi neve: a játéknapló ez alapján is megtalálja
  theme: 1, // olvasztó
  seed: 1, // a díszlet mintája: maradjon a régi, akkor is, ha a sorrend változik
  intro:
    'Itt öntik a láncokat. A három szárnyat egymás kapcsolói nyitják: előbb a láncműhely, aztán a pörölyök, aztán a hengerek. A kohó tetején a Kohómester vár. Puskája van. Szerezd meg!',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Azt hittem, a kopogás is csak víz.',
    'Egy éve fekszem itt a víz mögött. Itt legalább hűvös van.',
    'Hallod a lélegzetét? Az nem a fújtató.',
    'Vízzel hűtik a hengereket. Nekünk nem jut belőle.',
    'Hónapok óta csak a felvonót hallottam. Mindig elment mellettem.',
    'Két henger közé bármi befér egyszer.',
    'A Kohómester odafönt lakik. Ha a tégelye fölé nyúl, gurulj: salakot hajít!',
    'A kék kapcsoló hidat gyújt az izzó akna fölé. Azon túl lakik a Kohómester.',
    'A hengerek szárnyát lila sugár zárja. A kapcsolója a pörölyöknél van.',
    'Te voltál a húgom szakaszában! Ő él még?',
    'Rács van a végén. Innen belülről se nyílt, amíg föl nem húztad.',
    'Egész nap a vasat öntöm. Ha megállok, jön a korbács.',
    'Az a lila kapcsoló! A hengerekhez nyit utat, meg egy rövidebbet a láncműhely felé.',
    'Innen egyenest a felvonóhoz mehetnél, ha az a lila fény nem volna.',
    'Ne állj a tégely alá! Egy csepp is átégeti a csizmát.',
    'Süket vagyok már tőle. Beszélj hangosabban!',
    'A kar odafönt van, a hajcsár háta mögött.',
    'Minden szemet kétszer számolnak meg. Minket egyszer se.',
    'A páncélosok nem bújnak el, de lassan töltenek.',
    'Ha a nagy pöröly leáll, mindenki a lépteket figyeli. Szerencséd, hogy sosem áll le.',
    'Ide vetett le, mert elrontottam egy láncszemet. Egyetlenegyet.',
    'A felvonón a ↑ és a ↓ visz. De fönt minden járat zárva van.',
    'Az a hűtővíz. Aki mögé lépett, azt sosem találták meg az őrök.',
    'A mieinket veri, mert lassan hűl a vas. Mintha rajtunk múlna.',
    'Hátulról, Korom! Mindig hátulról!',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Kova',
      look: 'miner',
      lines: [
        'Átjöttél az izzó akna fölött? Itt minden kő meleg, ne támaszkodj sehova!',
        'A Kohómester puskája mellett a tiéd játékszer. Vedd el tőle!',
        'Odafönt nincs hová bújni. De a párkányról ellőheted a láncot, amin az öntvény lóg. Várd ki, amíg alá áll!',
      ],
      gift: 'potion',
      again: 'Láncon lóg az öntvény a feje fölött. A puskáját meg hozd el!',
    },
    {
      name: 'Hamvas',
      look: 'woman',
      lines: [
        'Hallod a pörölyt? Éjjel-nappal veri. Húsz láncszem egy perc.',
        'A rács mögött van, jobbra. Balra a láncműhely, onnan jutsz a karhoz.',
        'Ezt a hengerek mellől loptam. Repül, és nagyot szól.',
      ],
      gift: 'drone',
      again: 'A felvonó legtetején két befalazott kamra van. A bomba leesik onnan, de ami repül, az odaér.',
    },
    {
      name: 'Rozsda',
      look: 'woman',
      lines: [
        'Csitt! A páncélos félig süket, de a szeme jó. Pisztollyal sokáig tart, úgyhogy kerülj a háta mögé!',
        'Fönt három szárny van. Nyugaton láncot öntenek: ott a kar, ami a rácsokat húzza.',
        'A keletiben a pörölyök járnak, az északiban a hengerek. Mindenütt van egy kapcsoló, ami a következőt nyitja.',
      ],
      gift: 'potion',
      again: 'Előbb nyugat, a kar. Aztán kelet, aztán észak. Aztán a Kohómester.',
    },
  ],

  map: `
################ ################ ################ ################ ################
################ ################ ################ ###..t....t..### ################
################ ################ ################ ###..........### ################
####........#### ################ ####........#### #..............# #..............#
####v..+..M.#### ################ ####v.R.+.M.#### #..............# #.+.0...G...m..#
################ ################ ################ ###..........### #####..#########
################ ################ ################ #............... ...............#
################ ################ ################ #.X...5......... .....S.....l...#
################ ################ ################ ################ #########..#####

#..............# ################ #..............# ################ #..............#
#..M....G...0..# ################ #.M..W....W.+R.# ################ #........H..0..#
##########..#### ################ ######....###### ################ #####..#########
#............... ................ ................ ................ ...............#
#.....H......... .......G..M..!.. ...G............ ................ ..S......N..M.l#
####..########## ####..########## #######..####### ####========#### #######..#######
#..............# #..............# #..............# ####........#### #..............#
#.2..l....J..m.# #.+.....C.l.B..# #.........0H...# ####^^^^^^^^#### #..V..l..F...B.#
################ ################ #######..####### ################ ################

################ ################ #..............# ################ ################
################ ################ #..H........M..# ################ ################
################ ################ #######..####### ################ ################
#............... ...............# #............... ...............# #..............#
#.1...J...m..... .Q.0.G.....B...# #...G........6.. ...0..G....M...# #.3.m..J....M..#
####..########## ########..###### #######..####### ########..###### ##########..####
#..............# #............... ...............# #............... ...............#
#.ll......C..+.# #...M....Y...... ...!.l....C..S.# #...Y........l.. ......H..0....+#
######..######## ################ #######..####### ################ ###..###########

#..............# ################ #..............# ################ #..............#
#.......G..0...# ################ #..N........+..# ################ #..J..m....M...#
###..########### ################ #######..####### ################ #########..#####
#..............# #............... ................ .....t....t....# #....t.........#
#......H....M..# #......M..G..0.Q ...........6.... ...............# #..H......F....#
##########..#### ####..########## #######..####### ###..........### ####..##########
#............... ...............# #..............# #............... ...............#
#..+..F....S..l. ......Y.....M..# #..l......0.G..# #..G.....H...m.. .....G....S....#
################ ################ #######..####### ################ ################

################ ################ #..............# ################ ################
################ ################ #...........G..# ################ ################
################ ################ #######..####### ################ ################
#..............# #..............# #..............# #..............# #......t.......#
#..M.......C.l.# #......G....+..# #.N.........M..# #..V.....0G..M.# #..B....F....m.#
########..###### ####..########## #######E.####### #######..####### ######..########
#............... ................ ................ ................ ...............#
#.P...ll........ ..........G..0.Q ..S......0..H... ..l..C......+... ......J....m...#
################ ################ ################ #######wwwww#### ################
`,

  // szabadon elhelyezett díszek; a fajtáik: content/levels/props.js
  props: [
    { prop: 'coal', x: 110, y: 984, yaw: 0.01 },
    { prop: 'torch', x: 150, y: 984, yaw: 0.2 },
    { prop: 'coal', x: 330, y: 984, yaw: 0.01 },
    { prop: 'coal', x: 90, y: 1056, yaw: -0.01 },
    { prop: 'torch', x: 130, y: 1056, yaw: -0.2 },
    { prop: 'barrel', x: 180, y: 1056, yaw: -0.2 },
    { prop: 'coal', x: 240, y: 1056, yaw: -0.01 },
    { prop: 'torch', x: 300, y: 1056, yaw: -0.2 },
    { prop: 'torch', x: 424, y: 984, yaw: 0.2 },
    { prop: 'coal', x: 444, y: 984, yaw: 0.01 },
    { prop: 'coal', x: 584, y: 984, yaw: 0.01 },
    { prop: 'torch', x: 634, y: 984, yaw: 0.2 },
    { prop: 'coal', x: 444, y: 1056, yaw: -0.01 },
    { prop: 'torch', x: 494, y: 1056, yaw: -0.2 },
    { prop: 'coal', x: 544, y: 1056, yaw: -0.01 },
    { prop: 'minecart', x: 584, y: 1056, yaw: -0.02 },
    { prop: 'boiler', x: 704, y: 1056, yaw: -0.02 },
    { prop: 'torch', x: 828, y: 912, yaw: 0.6 },
    { prop: 'crates', x: 868, y: 912, yaw: 0.06 },
    { prop: 'coal', x: 1018, y: 912, yaw: 0.03 },
    { prop: 'torch', x: 1098, y: 912, yaw: 0.6 },
    { prop: 'boiler', x: 858, y: 984, yaw: 0.02 },
    { prop: 'torch', x: 898, y: 984, yaw: 0.2 },
    { prop: 'torch', x: 1018, y: 984, yaw: 0.2 },
    { prop: 'barrel', x: 1098, y: 984, yaw: 0.2 },
    { prop: 'torch', x: 868, y: 1056, yaw: -0.2 },
    { prop: 'coal', x: 908, y: 1056, yaw: -0.01 },
    { prop: 'torch', x: 1004, y: 1056, yaw: 0.6 },
    { prop: 'chainHeap', x: 1108, y: 1056, yaw: -0.01 },
    { prop: 'torch', x: 1282, y: 984, yaw: 0.2 },
    { prop: 'boiler', x: 1302, y: 984, yaw: 0.02 },
    { prop: 'torch', x: 1372, y: 984, yaw: 0.2 },
    { prop: 'furnace', x: 1502, y: 984, yaw: 0.02 },
    { prop: 'pipes', x: 1212, y: 1017, yaw: -0.01 },
    { prop: 'furnace', x: 1242, y: 1056, yaw: -0.02 },
    { prop: 'torch', x: 1292, y: 1056, yaw: -0.2 },
    { prop: 'boiler', x: 1502, y: 1056, yaw: -0.02 },
    { prop: 'torch', x: 1666, y: 984, yaw: 0.2 },
    { prop: 'coal', x: 1746, y: 984, yaw: 0.01 },
    { prop: 'chainHeap', x: 1806, y: 984, yaw: 0.01 },
    { prop: 'torch', x: 1876, y: 984, yaw: 0.2 },
    { prop: 'chainHeap', x: 1596, y: 1056, yaw: -0.01 },
    { prop: 'torch', x: 1636, y: 1056, yaw: -0.2 },
    { prop: 'boiler', x: 1736, y: 1056, yaw: -0.02 },
    { prop: 'torch', x: 1776, y: 1056, yaw: -0.2 },
    { prop: 'coal', x: 1876, y: 1056, yaw: -0.01 },
    { prop: 'torch', x: 808, y: 696, yaw: 0.6 },
    { prop: 'chainHeap', x: 878, y: 696, yaw: 0.03 },
    { prop: 'torch', x: 1008, y: 696, yaw: 0.6 },
    { prop: 'boiler', x: 1098, y: 696, yaw: 0.06 },
    { prop: 'torch', x: 808, y: 768, yaw: 0.2 },
    { prop: 'boiler', x: 848, y: 768, yaw: 0.02 },
    { prop: 'torch', x: 898, y: 768, yaw: 0.2 },
    { prop: 'gears', x: 998, y: 743, yaw: 0.02 },
    { prop: 'torch', x: 1118, y: 768, yaw: 0.2 },
    { prop: 'furnace', x: 828, y: 840, yaw: -0.02 },
    { prop: 'torch', x: 878, y: 840, yaw: -0.2 },
    { prop: 'gears', x: 1018, y: 815, yaw: -0.02 },
    { prop: 'torch', x: 1098, y: 840, yaw: -0.2 },
    { prop: 'furnace', x: 808, y: 480, yaw: 0.06 },
    { prop: 'boiler', x: 878, y: 480, yaw: 0.06 },
    { prop: 'torch', x: 1008, y: 480, yaw: 0.6 },
    { prop: 'gears', x: 1098, y: 455, yaw: 0.06 },
    { prop: 'torch', x: 808, y: 552, yaw: 0.2 },
    { prop: 'chainHeap', x: 908, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 998, y: 552, yaw: 0.2 },
    { prop: 'hammer', x: 1038, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 888, y: 624, yaw: -0.2 },
    { prop: 'boiler', x: 918, y: 624, yaw: -0.02 },
    { prop: 'barrel', x: 978, y: 624, yaw: -0.2 },
    { prop: 'torch', x: 1048, y: 624, yaw: -0.2 },
    { prop: 'torch', x: 828, y: 264, yaw: 0.6 },
    { prop: 'torch', x: 1098, y: 264, yaw: 0.6 },
    { prop: 'gears', x: 808, y: 311, yaw: 0.02 },
    { prop: 'torch', x: 878, y: 336, yaw: 0.2 },
    { prop: 'boiler', x: 918, y: 336, yaw: 0.02 },
    { prop: 'torch', x: 998, y: 336, yaw: 0.2 },
    { prop: 'furnace', x: 1038, y: 336, yaw: 0.02 },
    { prop: 'boiler', x: 1098, y: 336, yaw: 0.02 },
    { prop: 'furnace', x: 818, y: 408, yaw: -0.02 },
    { prop: 'torch', x: 858, y: 408, yaw: -0.2 },
    { prop: 'gears', x: 908, y: 383, yaw: -0.02 },
    { prop: 'boiler', x: 998, y: 408, yaw: -0.02 },
    { prop: 'torch', x: 1088, y: 408, yaw: -0.2 },
    { prop: 'moulds', x: 444, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 526, y: 768, yaw: 1.8 },
    { prop: 'chainHeap', x: 594, y: 768, yaw: 0.01 },
    { prop: 'coal', x: 674, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 714, y: 768, yaw: 0.2 },
    { prop: 'chainHeap', x: 444, y: 840, yaw: -0.01 },
    { prop: 'boiler', x: 514, y: 840, yaw: -0.02 },
    { prop: 'torch', x: 574, y: 840, yaw: -0.2 },
    { prop: 'moulds', x: 624, y: 840, yaw: -0.01 },
    { prop: 'torch', x: 724, y: 840, yaw: -0.2 },
    { prop: 'chainHeap', x: 40, y: 696, yaw: 0.03 },
    { prop: 'torch', x: 100, y: 696, yaw: 0.6 },
    { prop: 'moulds', x: 150, y: 696, yaw: 0.03 },
    { prop: 'chainHeap', x: 240, y: 696, yaw: 0.03 },
    { prop: 'torch', x: 290, y: 696, yaw: 0.6 },
    { prop: 'lintel', x: 340, y: 651, yaw: 0.03 },
    { prop: 'chainHeap', x: 60, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 110, y: 768, yaw: 0.2 },
    { prop: 'boiler', x: 196, y: 768, yaw: 0.1 },
    { prop: 'torch', x: 246, y: 768, yaw: 1 },
    { prop: 'chainHeap', x: 330, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 50, y: 840, yaw: -0.2 },
    { prop: 'gears', x: 110, y: 815, yaw: -0.02 },
    { prop: 'chainHeap', x: 220, y: 840, yaw: -0.01 },
    { prop: 'moulds', x: 330, y: 840, yaw: -0.01 },
    { prop: 'torch', x: 90, y: 552, yaw: 0.2 },
    { prop: 'chainHeap', x: 190, y: 552, yaw: 0.01 },
    { prop: 'moulds', x: 226, y: 552, yaw: 0.05 },
    { prop: 'torch', x: 280, y: 552, yaw: 0.2 },
    { prop: 'boiler', x: 340, y: 552, yaw: 0.02 },
    { prop: 'chainHeap', x: 60, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 110, y: 624, yaw: -0.2 },
    { prop: 'moulds', x: 224, y: 624, yaw: -0.05 },
    { prop: 'torch', x: 290, y: 624, yaw: -0.2 },
    { prop: 'chainHeap', x: 424, y: 552, yaw: 0.01 },
    { prop: 'moulds', x: 480, y: 552, yaw: 0.05 },
    { prop: 'torch', x: 554, y: 552, yaw: 0.2 },
    { prop: 'gears', x: 634, y: 527, yaw: 0.02 },
    { prop: 'torch', x: 714, y: 552, yaw: 0.2 },
    { prop: 'torch', x: 454, y: 624, yaw: -0.2 },
    { prop: 'chainHeap', x: 534, y: 624, yaw: -0.01 },
    { prop: 'moulds', x: 644, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 684, y: 624, yaw: -0.2 },
    { prop: 'chainHeap', x: 724, y: 624, yaw: -0.01 },
    { prop: 'hammer', s: 2.15, z: -17, x: 1344, y: 840 },
    { prop: 'crucible', s: 1.1, x: 1262, y: 720 },
    { prop: 'crucible', s: 1.1, x: 1428, y: 720 },
    { prop: 'chain', n: 12, x: 1298, y: 720 },
    { prop: 'chain', n: 9, x: 1392, y: 720 },
    { prop: 'torch', x: 1186, y: 768 },
    { prop: 'torch', x: 1502, y: 768 },
    { prop: 'coal', x: 1216, y: 840 },
    { prop: 'torch', x: 1256, y: 840 },
    { prop: 'chainHeap', x: 1434, y: 840 },
    { prop: 'glow', r: 110, color: [255, 120, 50], a: 0.9, z: 0, x: 1344, y: 768 },
    { prop: 'hammer', x: 1586, y: 696, yaw: 0.03 },
    { prop: 'torch', x: 1646, y: 696, yaw: 0.6 },
    { prop: 'hammer', x: 1686, y: 696, yaw: 0.03 },
    { prop: 'chainHeap', x: 1856, y: 696, yaw: 0.03 },
    { prop: 'torch', x: 1886, y: 696, yaw: 0.6 },
    { prop: 'hammer', x: 1576, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 1666, y: 768, yaw: 0.2 },
    { prop: 'hammer', x: 1716, y: 768, yaw: 0.01 },
    { prop: 'hammer', x: 1846, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 1886, y: 768, yaw: 0.2 },
    { prop: 'chainHeap', x: 1596, y: 840, yaw: -0.01 },
    { prop: 'hammer', x: 1636, y: 840, yaw: -0.01 },
    { prop: 'torch', x: 1686, y: 840, yaw: -0.2 },
    { prop: 'boiler', x: 1816, y: 840, yaw: -0.02 },
    { prop: 'torch', x: 1856, y: 840, yaw: -0.2 },
    { prop: 'torch', x: 1620, y: 552, yaw: -0.6 },
    { prop: 'hammer', x: 1656, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 1756, y: 552, yaw: 0.2 },
    { prop: 'hammer', x: 1786, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 1876, y: 552, yaw: 0.2 },
    { prop: 'hammer', x: 1676, y: 624, yaw: -0.01 },
    { prop: 'chainHeap', x: 1736, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 1776, y: 624, yaw: -0.2 },
    { prop: 'hammer', x: 1826, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 1192, y: 552, yaw: 0.2 },
    { prop: 'hammer', x: 1232, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 1332, y: 552, yaw: 0.2 },
    { prop: 'hammer', x: 1382, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 1482, y: 552, yaw: 0.2 },
    { prop: 'hammer', x: 1212, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 1292, y: 624, yaw: -0.2 },
    { prop: 'chainHeap', x: 1322, y: 624, yaw: -0.01 },
    { prop: 'boiler', x: 1422, y: 624, yaw: -0.02 },
    { prop: 'torch', x: 1472, y: 624, yaw: -0.2 },
    { prop: 'rollers', x: 434, y: 336, yaw: 0.01 },
    { prop: 'torch', x: 524, y: 336, yaw: 0.2 },
    { prop: 'rollers', x: 584, y: 336, yaw: 0.01 },
    { prop: 'gears', x: 664, y: 311, yaw: 0.02 },
    { prop: 'torch', x: 734, y: 336, yaw: 0.2 },
    { prop: 'torch', x: 444, y: 408, yaw: -0.2 },
    { prop: 'rollers', x: 514, y: 408, yaw: -0.01 },
    { prop: 'barrel', x: 594, y: 408, yaw: -0.2 },
    { prop: 'rollers', x: 634, y: 408, yaw: -0.01 },
    { prop: 'torch', x: 714, y: 408, yaw: -0.2 },
    { prop: 'rollers', x: 110, y: 264, yaw: 0.03 },
    { prop: 'torch', x: 160, y: 264, yaw: 0.6 },
    { prop: 'boiler', x: 220, y: 264, yaw: 0.06 },
    { prop: 'torch', x: 320, y: 264, yaw: 0.6 },
    { prop: 'rollers', x: 50, y: 336, yaw: 0.01 },
    { prop: 'torch', x: 90, y: 336, yaw: 0.2 },
    { prop: 'rollers', x: 210, y: 336, yaw: 0.01 },
    { prop: 'torch', x: 270, y: 336, yaw: 0.2 },
    { prop: 'rollers', x: 320, y: 336, yaw: 0.01 },
    { prop: 'torch', x: 80, y: 408, yaw: -0.2 },
    { prop: 'rollers', x: 140, y: 408, yaw: -0.01 },
    { prop: 'torch', x: 200, y: 408, yaw: -0.2 },
    { prop: 'rollers', x: 280, y: 408, yaw: -0.01 },
    { prop: 'torch', x: 330, y: 408, yaw: -0.2 },
    { prop: 'torch', x: 1176, y: 336 },
    { prop: 'torch', x: 1512, y: 336 },
    { prop: 'scol', x: 1222, y: 336 },
    { prop: 'scol', x: 1466, y: 336 },
    { prop: 'crucible', s: 1.15, x: 1292, y: 288 },
    { prop: 'crucible', s: 1.15, x: 1398, y: 288 },
    { prop: 'gears', s: 1.1, z: -18, x: 1344, y: 328 },
    { prop: 'chain', n: 8, x: 1332, y: 288 },
    { prop: 'chain', n: 5, x: 1356, y: 288 },
    { prop: 'glow', r: 120, color: [255, 90, 30], a: 1.6, z: 0, x: 1344, y: 388 },
    { prop: 'furnace', x: 1586, y: 264, yaw: 0.06 },
    { prop: 'torch', x: 1626, y: 264, yaw: 0.6 },
    { prop: 'boiler', x: 1706, y: 264, yaw: 0.06 },
    { prop: 'gears', x: 1796, y: 239, yaw: 0.06 },
    { prop: 'torch', x: 1866, y: 264, yaw: 0.6 },
    { prop: 'torch', x: 1626, y: 336, yaw: 0.2 },
    { prop: 'boiler', x: 1676, y: 336, yaw: 0.02 },
    { prop: 'torch', x: 1786, y: 336, yaw: 0.2 },
    { prop: 'furnace', x: 1866, y: 336, yaw: 0.02 },
    { prop: 'torch', x: 1576, y: 408, yaw: -0.2 },
    { prop: 'hammer', x: 1686, y: 408, yaw: -0.01 },
    { prop: 'boiler', x: 1806, y: 408, yaw: -0.02 },
    { prop: 'torch', x: 1866, y: 408, yaw: -0.2 },
    { prop: 'torch', x: 1616, y: 120, yaw: 0.2 },
    { prop: 'boiler', x: 1696, y: 120, yaw: 0.02 },
    { prop: 'coal', x: 1786, y: 120, yaw: 0.01 },
    { prop: 'torch', x: 1846, y: 120, yaw: 0.2 },
    { prop: 'furnace', x: 1586, y: 192, yaw: -0.02 },
    { prop: 'boiler', x: 1616, y: 192, yaw: -0.02 },
    { prop: 'torch', x: 1696, y: 192, yaw: -0.2 },
    { prop: 'gears', x: 1736, y: 167, yaw: -0.02 },
    { prop: 'coal', x: 1826, y: 192, yaw: -0.01 },
    { prop: 'torch', x: 1876, y: 192, yaw: -0.2 },
    { prop: 'furnace', s: 2.3, z: -20, x: 1344, y: 192 },
    { prop: 'crucible', s: 1.6, x: 1262, y: 24 },
    { prop: 'crucible', s: 1.6, x: 1426, y: 24 },
    { prop: 'gears', s: 1.7, z: -19, x: 1344, y: 74 },
    { prop: 'boiler', s: 1.2, x: 1474, y: 192 },
    { prop: 'boiler', s: 1.2, x: 1244, y: 192 },
    { prop: 'torch', x: 1282, y: 192 },
    { prop: 'torch', x: 1408, y: 192 },
    { prop: 'torch', x: 1188, y: 120 },
    { prop: 'torch', x: 1500, y: 120 },
    { prop: 'chain', n: 14, x: 1302, y: 24 },
    { prop: 'chain', n: 18, x: 1388, y: 24 },
    { prop: 'glow', r: 130, color: [255, 110, 44], a: 1.2, z: 0, x: 1344, y: 110 },
  ],

  // ezekben a termekben nincs magától szétszórt díszlet (oszlop,sor, 0-tól)
  bareRooms: ['3,1', '3,0'],
};
