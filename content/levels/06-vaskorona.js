// Jelmagyarázat: content/levels/README.md
export default {
  name: '6-3. A Vaskorona',
  was: 'VI. A Vaskorona', // a régi neve: a játéknapló ez alapján is megtalálja
  theme: 2, // fellegvár
  seed: 5, // a díszlet mintája: maradjon a régi, akkor is, ha a sorrend változik
  intro:
    'A Felvigyázó fellegvára. A trónterem két zár mögött van: a rubinkulcs a keleti szárnyban, a lila kapu kapcsolója a nyugati toronyban. Az út a börtönön át vezet föl.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A lánc kulcsa! Add ide, a többit én is kinyitom.',
    'Láttam, ahogy lehullott a korona. Ezt az unokáimnak is elmondom.',
    'Láttam a tábortüzeiteket a hágón. Azóta minden éjjel számolom őket.',
    'A fal mögül mindent hallani, ami a trónteremben történik. Most csönd van.',
    'Annyi lépcső van itt, ahány ember a kövét hordta.',
    'Engem elfalaztak. Aztán elfelejtették, melyik fal az.',
    'A toronyból látni a hegyeket. Azért vittek föl, hogy lássam, és ne mehessek.',
    'A kisasszonyok lépcsője, így hívják. Kisasszony sosem járt rajta.',
    'Aki idáig eljut, annak már csak fölfelé vezet az útja.',
    'Láncot kovácsolunk. A következőt mindig magunknak.',
    'A híd túloldalán üvöltenek. Nem emberek.',
    'Minket azért láncoltak ide, hogy aki belép, lássa. Most mi láttuk, ahogy elfut.',
    'A jádeajtó mögött van a lépcső. Arra viszik föl neki a vacsorát.',
    'A kék kapcsoló a vadaskert hídját gyújtja ki. Ne kérdezd, honnan tudom.',
    'A Hórémet még kölyökként hozták ide. Nem az ő hibája.',
    'Az árokból csobbanást hallok, amikor senki sem jár arra.',
    'Hallod a láncot a falban? Az a rács. Balra van a karja.',
    'A rézkulcs ott lóg az orrom előtt, mióta idezártak.',
    'Ha leugrasz ott, az árok fölé érsz. Vigyél magaddal!',
    'Megtaláltál. Pedig az őrök is elfelejtették, hogy itt vagyok.',
    'Vigyázz a vízárokkal! Ami abban lakik, azt a lápról hozták.',
    'A rács mögött van a nagycsarnok. Ott szokott állni, és nézni, ahogy fölvonulnak.',
    'Ez még csak a börtön eleje. Hátul vannak a régiek.',
    'Három bányából hoztak ide. Mindegyikben azt mondták, a másik rosszabb.',
    'A víz mögül éjjel kopogást hallani. Az őrök azt mondják, patkány.',
    'Nem is láttam még embert, aki befelé jött volna ide.',
    'A véreb csak akkor ugrik, ha lelapult. Akkor gurulj!',
    'A falban van valami. Nem merek aludni.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Kémény',
      look: 'miner',
      lines: [
        'Én építettem ezt a tornyot. Azt mondták, magtár lesz.',
        'A lila kapcsoló a szomszéd toronyszobában van, legfölül. A trónterem lépcsőjét nyitja meg.',
        'Vidd a vasat is! Puskára való.',
      ],
      gift: 'ammo',
      again: 'A lila kapcsoló balra, legfölül.',
    },
    {
      name: 'Zsarátnok',
      look: 'woman',
      lines: [
        'Ez a kincstár. Hat bánya aranya, és senki sem számolja.',
        'Azt a vasat vidd el, a sarokban! Jó lesz a puskádra.',
        'Ha kijutunk, az aranyat a folyóba szórjuk. Kenyeret viszünk helyette.',
      ],
      gift: 'potion',
      again: 'A sarokban, az arany mögött!',
    },
    {
      name: 'Kormos',
      look: 'miner',
      lines: [
        'Hallom, ahogy járkál odafönt. Amióta megsebezted, nem ül le.',
        'A pajzsán nem megy át a golyó. De ha rohamoz, gurulj át alatta! A fal majd elintézi, attól megszédül.',
        'Ha elhajítja a pajzsát, guggolj le! Visszafelé is jön.',
        'A trónja két oldalán vastömb lóg a mennyezetről. A karzatról el lehet lőni a láncukat.',
      ],
      gift: 'potion',
      again: 'Gurulj, ha rohan. Guggolj, ha dob. A többit bízd a puskádra!',
    },
    {
      name: 'Mohos',
      look: 'miner',
      lines: [
        'Ez a Felvigyázó vadaskertje. Minden vidékről hozatott valamit, amit bezárhat.',
        'Én etetem őket. Három hete nem kapok nekik húst, úgyhogy éhesek.',
        'A jádekulcs legalul van, a nagy Hórém mellett. Onnan le lehet ugrani az árokhoz.',
      ],
      gift: 'glider',
      again: 'Jádekulcs, legalul. És ne szaladj előlük, gurulj!',
    },
    {
      name: 'Parázs',
      look: 'woman',
      lines: [
        'Én főztem az őröknek. Tegnap óta nem főzök.',
        'A kar a szomszéd kamrában van. Onnan leugorhatsz a lépcsőházba, de vissza már nem jössz föl.',
        'A rézkulcsot is vidd el! A nyugati torony ajtaját nyitja.',
      ],
      gift: 'bomb',
      again: 'Megvan a rézkulcs? Akkor balra, a karhoz!',
    },
    {
      name: 'Üszök',
      look: 'miner',
      lines: [
        'Innen lentről fényesnek látszik a korona. Közelről csak vas.',
        'A trónteremhez két dolog kell. A rubinkulcs a keleti szárnyban van, a lila kapu kapcsolója a nyugati toronyban.',
        'De előbb a börtönön kell átmenned, jobbra. Ott a kar, ami a nagycsarnok rácsát fölhúzza.',
      ],
      gift: 'potion',
      again: 'Jobbra a börtön, ott a kar. Utána a nagycsarnok.',
    },
  ],

  map: `
################ ################ #............... ....t......t.... ...............# ################
################ ################ #...S.......+... ................ ....M...M...X..# ################
################ ################ #######..####### ###..........### ################ ################
#..............# #..............# #..............# #..............# ################ #..............#
#.3........h...# #..N....q....*.# #....Y..0....G.# #..............# ################ #.N.......l..*.#
########..###### #####..######### ##########..#### ####........#### ####.......##### #####..#########
#............... ...............# #..............# #..............# ####.......##### #..............#
#....0..G...S... ......0H....M..# #......H...Q.l.# #..........O...# ####v.M..Z.##### #...h.......L..#
#########..##### ####..########## #..############# ################ ################ ##########..####

#..............# #..............# #..............# #............... ...............# #..............#
#.+........m.J.# #.......0..H...# #...N.......+..# #......u..0..H.. .....G..0...H..# #.M..W.......H.#
#########..##### ####..########## ##########..#### #....########### ##########..#### ##########..####
#..............# #.........t....# #..t...........# #....########### #..............# #..............#
#.V......H.....# #....F......M..# #.......!...H..# #....########### #.V.....Y....M.# #..q.......A...#
####..########## ##########..#### ###..########### #....########### #####..######### ####..##########
#............... ...............# #............... .....###......## #..............# #..............#
#.....Y.....l... ...l.....G...B.# #..G..0.U....... .....###v..M.R## #..l.....H...+.# #.l..m.J.......#
################ #..############# ############..## ################ #..############# ############..##

################ #..............# #....t....t....# ################ #..............# #..............#
################ #....D...M.+...# #............+.# ################ #...d...0...H..# #.Q.0..H.......#
################ #############..# #####......##### ################ #########..##### ##########..####
#............... ................ ...............# #..............# #....t.........# #..............#
#...q........N.. ..............G. ...M...........# #.A.....H...T..# #.........m.J..# #.2.....F....M.#
##..############ ###==========### #####......##### #####..######### ####..########## #####..#########
#..............# ###..........### #............... ................ ................ ...............#
#..M.....h....l# ###^^^^^^^^^^### #........o...... ..S.....G..0.... .....H...l..G... ......0..G..B..#
###########..### ################ #..############# ################ ################ ################

#..............# ################ #......t........ ..........t....# ################ #.....t........#
#..Y.......C..l# ################ #..6............ .Q.0..G........# ################ #.K....0..H....#
####..########## ################ ######.......### ##########..#### ################ #####..#########
#..............# #..............# #............### #............... ..........t....# #..............#
#.S....q.....M.# #.k.......h....# #.S..........### #..1.......H.... ............J.m# #.M....J.......#
##########..#### #######..####### ######.......### ################ ##########..#### ##########..####
#............... ...............# #..............# ####........#### #............... ...............#
#......b....+... ....F..l.M.....# #.....H.....+..# ####v..M..*.#### #...N....G..0... .......Y....l..#
####wwwwwww##### ############..## #########..##### ################ ################ ####..##########

################ #..............# #.....t........# ################ #..............# #..............#
################ #..J...m.......# #..G.0.....M...# ################ #..H........+..# #..0..H........#
################ ###########....# ######..######## ################ ####..########## ##########..####
#..............# #..............# #..............# #.....t........# #.........t....# #..............#
#..N.......+...# #.....G...0....# #..H...Q....+..# #.M....J....m..# #.M...Y........# #.M...0.G...B..#
#####..######### ####..########## ##########..#### #####..######### ##########..#### ####..##########
#............... ................ ................ ................ ................ ...............#
#.P....ll....... .......b........ ...S......C..l.. ........G..0.... ..V.......J..m.. ....F...l...M..#
################ ####wwwwwww##### ################ ################ ################ ################
`,

  // szabadon elhelyezett díszek; a fajtáik: content/levels/props.js
  props: [
    { prop: 'ironHall', x: 960, y: 756 }, // a nagy terem
    { prop: 'cell', x: 1212, y: 984 },
    { prop: 'torch', x: 1248, y: 984, yaw: 1 },
    { prop: 'cell', x: 1356, y: 984 },
    { prop: 'torch', x: 1398, y: 984, yaw: 1 },
    { prop: 'cell', x: 1452, y: 984 },
    { prop: 'cell', x: 1200, y: 1056 },
    { prop: 'torch', x: 1236, y: 1056, yaw: -1 },
    { prop: 'cell', x: 1272, y: 1056 },
    { prop: 'cell', x: 1416, y: 1056 },
    { prop: 'torch', x: 1452, y: 1056, yaw: -0.2 },
    { prop: 'cell', x: 1488, y: 1056 },
    { prop: 'cell', x: 1584, y: 912 },
    { prop: 'cell', x: 1722, y: 912 },
    { prop: 'torch', x: 1758, y: 912, yaw: -1.8 },
    { prop: 'cell', x: 1794, y: 912 },
    { prop: 'torch', x: 1830, y: 912, yaw: -0.2 },
    { prop: 'cell', x: 1866, y: 912 },
    { prop: 'cell', x: 1596, y: 984 },
    { prop: 'torch', x: 1632, y: 984, yaw: 1 },
    { prop: 'cell', x: 1668, y: 984 },
    { prop: 'torch', x: 1710, y: 984, yaw: -0.6 },
    { prop: 'cell', x: 1746, y: 984 },
    { prop: 'cell', x: 1860, y: 984 },
    { prop: 'cell', x: 1686, y: 1056 },
    { prop: 'torch', x: 1722, y: 1056, yaw: 0.6 },
    { prop: 'cell', x: 1786, y: 1056 },
    { prop: 'torch', x: 1824, y: 1056, yaw: -1.8 },
    { prop: 'cell', x: 1860, y: 1056 },
    { prop: 'cell', x: 1980, y: 912 },
    { prop: 'torch', x: 2016, y: 912, yaw: 1.4 },
    { prop: 'cell', x: 2052, y: 912 },
    { prop: 'cell', x: 2124, y: 912 },
    { prop: 'cell', x: 1972, y: 984 },
    { prop: 'cell', x: 2100, y: 984 },
    { prop: 'torch', x: 2142, y: 984, yaw: 1.8 },
    { prop: 'cell', x: 2184, y: 984 },
    { prop: 'cell', x: 2120, y: 1056 },
    { prop: 'torch', x: 2160, y: 1056, yaw: -0.2 },
    { prop: 'cell', x: 2220, y: 1056 },
    { prop: 'cell', x: 1980, y: 696 },
    { prop: 'torch', x: 2016, y: 696, yaw: 1.4 },
    { prop: 'cell', x: 2124, y: 696 },
    { prop: 'torch', x: 2166, y: 696, yaw: 1.4 },
    { prop: 'cell', x: 2210, y: 696 },
    { prop: 'cell', x: 1980, y: 768 },
    { prop: 'torch', x: 2016, y: 768, yaw: 1 },
    { prop: 'cell', x: 2060, y: 768 },
    { prop: 'torch', x: 2102, y: 768, yaw: 1.8 },
    { prop: 'cell', x: 2136, y: 768 },
    { prop: 'cell', x: 2244, y: 768 },
    { prop: 'cell', x: 1968, y: 840 },
    { prop: 'cell', x: 2100, y: 840 },
    { prop: 'torch', x: 2136, y: 840, yaw: 0.6 },
    { prop: 'cell', x: 2172, y: 840 },
    { prop: 'torch', x: 2208, y: 840, yaw: -1.8 },
    { prop: 'cell', x: 2244, y: 840 },
    { prop: 'cell', x: 1584, y: 768 },
    { prop: 'torch', x: 1620, y: 768, yaw: -0.6 },
    { prop: 'cell', x: 1666, y: 768 },
    { prop: 'torch', x: 1708, y: 768, yaw: 1.8 },
    { prop: 'cell', x: 1742, y: 768 },
    { prop: 'cell', x: 1854, y: 768 },
    { prop: 'cell', x: 1596, y: 840 },
    { prop: 'torch', x: 1638, y: 840, yaw: 1.4 },
    { prop: 'cell', x: 1776, y: 840 },
    { prop: 'torch', x: 1812, y: 840, yaw: 0.6 },
    { prop: 'cell', x: 1848, y: 840 },
    { prop: 'cell', x: 1212, y: 696 },
    { prop: 'torch', x: 1248, y: 696, yaw: 1.4 },
    { prop: 'cell', x: 1284, y: 696 },
    { prop: 'cell', x: 1302, y: 768 },
    { prop: 'torch', x: 1344, y: 768, yaw: 1.8 },
    { prop: 'cell', x: 1386, y: 768 },
    { prop: 'torch', x: 1428, y: 768, yaw: 1 },
    { prop: 'cell', x: 1470, y: 768 },
    { prop: 'kennel', x: 150, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 186, y: 552, yaw: 1 },
    { prop: 'kennel', x: 230, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 276, y: 552, yaw: 1 },
    { prop: 'kennel', x: 60, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 98, y: 624, yaw: -1.8 },
    { prop: 'kennel', x: 136, y: 624, yaw: 0.04 },
    { prop: 'torch', x: 176, y: 624, yaw: 0.6 },
    { prop: 'kennel', x: 216, y: 624, yaw: 0.04 },
    { prop: 'kennel', x: 52, y: 696, yaw: -0.13 },
    { prop: 'kennel', x: 190, y: 696, yaw: 0.04 },
    { prop: 'torch', x: 226, y: 696, yaw: 1.4 },
    { prop: 'kennel', x: 340, y: 696, yaw: 0.04 },
    { prop: 'kennel', x: 120, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 156, y: 768, yaw: 1 },
    { prop: 'kennel', x: 196, y: 768, yaw: 0.07 },
    { prop: 'kennel', x: 318, y: 768, yaw: -0.1 },
    { prop: 'kennel', x: 48, y: 840, yaw: -0.13 },
    { prop: 'kennel', x: 320, y: 840, yaw: -0.01 },
    { prop: 'kennel', x: 444, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 480, y: 768, yaw: 1 },
    { prop: 'kennel', x: 518, y: 768, yaw: -0.05 },
    { prop: 'kennel', x: 634, y: 768, yaw: 0.01 },
    { prop: 'torch', x: 672, y: 768, yaw: -1.4 },
    { prop: 'kennel', x: 710, y: 768, yaw: 0.07 },
    { prop: 'kennel', x: 594, y: 840, yaw: -0.01 },
    { prop: 'torch', x: 636, y: 840, yaw: 1.4 },
    { prop: 'gunrack', x: 1212, y: 552, yaw: 0.01 },
    { prop: 'torch', x: 1248, y: 552, yaw: 1 },
    { prop: 'gunrack', x: 1348, y: 552, yaw: 0.07 },
    { prop: 'torch', x: 1384, y: 552, yaw: 1.8 },
    { prop: 'gunrack', x: 1452, y: 552, yaw: 0.01 },
    { prop: 'gunrack', x: 1272, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 1308, y: 624, yaw: 0.6 },
    { prop: 'crates', x: 1344, y: 624, yaw: 0.11 },
    { prop: 'gunrack', x: 1402, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 1442, y: 624, yaw: -0.2 },
    { prop: 'gunrack', x: 1482, y: 624, yaw: -0.01 },
    { prop: 'gunrack', x: 1776, y: 624, yaw: -0.01 },
    { prop: 'torch', x: 1816, y: 624, yaw: -0.2 },
    { prop: 'gunrack', x: 1856, y: 624, yaw: -0.01 },
    { prop: 'gunrack', x: 2160, y: 336, yaw: 0.01 },
    { prop: 'torch', x: 2120, y: 336, yaw: 0.2 },
    { prop: 'hoard', x: 2110, y: 120, yaw: 0.01 },
    { prop: 'torch', x: 2148, y: 120, yaw: -1.4 },
    { prop: 'hoard', x: 2182, y: 120, yaw: 0.14 },
    { prop: 'hoard', x: 1980, y: 192, yaw: -0.01 },
    { prop: 'torch', x: 2018, y: 192, yaw: -1.8 },
    { prop: 'hoard', x: 2070, y: 192, yaw: -0.01 },
    { prop: 'torch', x: 2110, y: 192, yaw: -0.2 },
    { prop: 'hoard', x: 2134, y: 192, yaw: -0.07 },
    { prop: 'stained', s: 1.5, x: 936, y: 502 },
    { prop: 'stained', s: 1.5, x: 984, y: 502 },
    { prop: 'chandelier', s: 1.3, x: 960, y: 434 },
    { prop: 'statue', x: 864, y: 624, yaw: 0.04 },
    { prop: 'statue', x: 1068, y: 624, yaw: -0.01 },
    { prop: 'stained', s: 1.5, x: 1236, y: 312 },
    { prop: 'glow', r: 90, a: 0.8, x: 1236, y: 366 },
    { prop: 'throne', s: 1.8, z: -12, x: 1344, y: 192 },
    { prop: 'stained', s: 1.9, x: 1306, y: 76 },
    { prop: 'stained', s: 1.9, x: 1382, y: 76 },
    { prop: 'chandelier', s: 1.5, x: 1344, y: 4 },
    { prop: 'glow', r: 110, color: [255, 96, 44], a: 1.1, z: 0, x: 1344, y: 96 },
    { prop: 'glow', r: 90, color: [255, 120, 80], a: 0.8, x: 1280, y: 120 },
    { prop: 'glow', r: 90, color: [255, 120, 80], a: 0.8, x: 1408, y: 120 },
    { prop: 'banner', s: 1.5, x: 1226, y: 50 },
    { prop: 'banner', s: 1.5, x: 1462, y: 50 },
    { prop: 'statue', x: 1182, y: 48, yaw: 0.04 },
    { prop: 'torch', x: 1210, y: 48, yaw: -1 },
    { prop: 'torch', x: 1478, y: 48, yaw: 1.4 },
    { prop: 'statue', x: 1506, y: 48, yaw: -0.01 },
    { prop: 'statue', x: 1192, y: 120, yaw: 0.01 },
    { prop: 'torch', x: 1226, y: 120, yaw: -0.6 },
    { prop: 'torch', x: 1462, y: 120, yaw: 0.2 },
    { prop: 'statue', x: 1496, y: 120, yaw: -0.05 },
    { prop: 'banner', x: 1172, y: 75, yaw: 0.01 },
    { prop: 'banner', x: 1516, y: 75, yaw: -0.05 },
    { prop: 'column', x: 1170, y: 192, yaw: -0.13 },
    { prop: 'banner', x: 1198, y: 147, yaw: 0.04 },
    { prop: 'column', x: 1236, y: 192, yaw: -0.07 },
    { prop: 'torch', x: 1264, y: 192, yaw: 1.4 },
    { prop: 'torch', x: 1424, y: 192, yaw: 1.4 },
    { prop: 'column', x: 1452, y: 192, yaw: -0.01 },
    { prop: 'banner', x: 1490, y: 147, yaw: -0.13 },
    { prop: 'column', x: 1518, y: 192, yaw: 0.04 },
    { prop: 'bones', x: 1208, y: 192, yaw: 0.04 },
    { prop: 'bones', x: 1482, y: 192, yaw: -0.01 },
    { prop: 'statue', x: 1596, y: 48, yaw: 0.04 },
    { prop: 'torch', x: 1686, y: 48, yaw: 0.6 },
    { prop: 'torch', x: 1776, y: 48, yaw: 0.6 },
  ],

  // ezekben a termekben nincs magától szétszórt díszlet (oszlop,sor, 0-tól)
  bareRooms: ['3,0'],
};
