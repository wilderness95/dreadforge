// Jelmagyarázat: content/levels/README.md
export default {
  name: '3-3. A láp',
  was: 'III. A láp', // a régi neve: a játéknapló ez alapján is megtalálja
  theme: 3, // mocsár
  seed: 2, // a díszlet mintája: maradjon a régi, akkor is, ha a sorrend változik
  intro:
    'Az olvasztó salakja ide folyik. A láp egyetlen nagy útvesztő: három kulcs, két sugár, egy kar. A legmélyén az Anya lakik, és csak rajta át vezet ki út.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Innen fentről az egész lápot látni. Keleten ég egy kék kapcsoló, a páncélosok őrzik.',
    'Kék hídfő van odafönt. Sugár nélkül senki sem jut át rajta.',
    'A jádekulcsra vigyáztak itt. Az ajtaja lent van, a Kereszt alatt, a gyökerek közt.',
    'Csitt! Itt lent a víz mögött még a szörnyek sem találnak meg.',
    'A rézkulcsot nyugaton őrzik, egészen lent, a tócsák alatt.',
    'Csak a korbácsát ne! Két napja nem ettünk.',
    'Kérlek, vidd a testvéremet is!',
    'Tőzeget vágunk a kohónak. Aki elesik, azt a láp tartja meg.',
    'Ott a kapcsoló, a páncélos háta mögött! A kék híd északon van, a lombok közt.',
    'Az a vízesés nem csak víz. Láttam valakit kijönni belőle.',
    'A kapu mögött lila kapcsoló van, de az a túloldalról nyílik. Kelet felől kell kerülnöd.',
    'Hallottam a robbanást! Azt hittem, itt rohadok meg a deszkák mögött.',
    'Most már a Keresztbe is visszajutsz innen. Nyisd ki a kaput!',
    'Két tócsa van itt lent, és csak az egyik üres. Nem tudom, melyik.',
    'A kulcs a hajcsár háta mögött van. Lent a vízben is lakik valami, ne menj arra, ha nem muszáj!',
    'Itt húzták át a csónakot, amelyikkel az Anyához vitték őket. Üresen jött vissza.',
    'Az a kar a rácsot húzza fel, nyugaton, a láp fenekén. Kevesen értek vissza onnan.',
    'Meghúztad? Akkor nyitva a rács! Menj, és vedd el tőlük a rubinkulcsot!',
    'A kulcs ott csillog a vizük fölött, a rács mögött. Ketten mentek be érte. Egyik sem jött ki.',
    'Hallod? Az nem a szél. Ha kiemelkedik a vízből, ne állj elé: gurulj, és utána lőj!',
    'Vége? Tényleg vége? Akkor a gyerekeim ma este nyugodtan alszanak.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Tőzeg',
      look: 'miner',
      lines: [
        'Ne lőj! Fegyverkovács voltam, amíg a korona el nem vitte a műhelyemet.',
        'Mutasd azt a puskát! Szép darab, de lomha. Van hozzá egy jobb závárom.',
        'Kész. Most gyorsabban tölt, és nagyobbat üt. A Lápanyának kell is.',
      ],
      gift: 'part',
      again: 'Vigyázz arra a puskára! Lent a mélyben szükséged lesz rá.',
    },
    {
      name: 'Nádas',
      look: 'miner',
      lines: [
        'Ez a Kereszt. Innen minden járat elágazik, és mindegyik visszahoz ide.',
        'A rézajtó mögött kelet van, ott a kék kapcsoló. A lila lent, a rács helyén égő sugár mögött.',
        'Az a szegecselő ott a szerelőké volt. Vidd! Páncélon is átüt, és a falhoz szögezi, akit eltalál.',
      ],
      gift: 'bomb',
      again: 'Ha eltévedsz, gyere vissza ide, a Kereszthez!',
    },
    {
      name: 'Sás',
      look: 'woman',
      lines: [
        'Lassan a csizmáddal! Ez itt már nem az olvasztó, ez a láp.',
        'A vízben lakik valami. Ahol apró fény pislákol a felszínén, ott ne állj meg!',
        'Várd meg, amíg kiemelkedik és lecsap. Olyankor kint marad egy darabig. Akkor lőj!',
      ],
      gift: 'potion',
      again: 'Ahol fény pislákol a vízen, ott ne állj meg!',
    },
    {
      name: 'Moha',
      look: 'woman',
      lines: [
        'Odafönt befalazták a férjemet. Létra nincs, és a fal a perem szélén áll.',
        'Van egy siklóbombám. Menj a túlsó peremre, és onnan indítsd: átrepül a szakadék fölött!',
      ],
      gift: 'glider',
      again: 'A nyugati peremről indítsd a siklóbombát, egyenesen a falnak!',
    },
    {
      name: 'Csermely',
      look: 'miner',
      lines: [
        'Lent, a járat végén rács van, mögötte a rubinkulcs. A karja keleten van, a jádeajtón túl.',
        'A rubinajtó az Anya barlangjára nyílik. Csak rajta át vezet ki út a lápból.',
      ],
      gift: 'potion',
      again: 'Előbb a kar keleten, aztán a rács idelent, aztán a rubinajtó.',
    },
    {
      name: 'Gyékény',
      look: 'woman',
      lines: [
        'Megölted az Anyát. Húsz éve félünk tőle.',
        'A láp után kő jön és por: a kanyon. A korona ott ásatja a fegyvereihez az ércet.',
        'Vidd ezt! Mi hazavisszük, akiket kihoztál.',
      ],
      gift: 'potion',
      again: 'A kanyonban nézz a lábad elé! Ott nem a vízből támadnak.',
    },
  ],

  props: [{ prop: 'elderTree', x: 960, y: 324 }], // a nagy terem

  map: `
################ ################ ################ ################ ################ ####........####
################ ################ ################ ################ ################ ####v...B+..####
################ ################ ################ ################ ################ ################
#..............# ##.............# #............... ................ ...............# ################
#.+M....0..G...# ##.........N.+.# #........0..G... ..............G. ..S....Y.....k.# ################
#####...######## ######...####### #####..######### ##===========### ####..########## ################
#............... ................ ...............# ##...........### #..............# ####........####
#..........C..l. ......Y.....l... .........J..m..# ##^^^^^^^^^^^### #..M.....H..ll.# ####v...M..R####
#..############# ################ #..############# ################ #######..####### ################

#....########### ################ #..............# ################ #######..####### ################
#....########### ################ #.r..........N.# ################ #######..####### ################
###..########### ################ ####........#### ################ #######..####### ################
#............... ...............# #..............# #####..........# #............... ...............#
#.P...N......... .........C...M.# #..........C...# #####M.m...J.ml# #.+A....0...H... .......H..0..2.#
########...##### #######..####### ######....###### ########..###### ####..########## ####..##########
#............... ................ ................ ................ ...............# #..............#
#.+...ll........ .....b......0G.. .....S.....G.0.. ..D.....Q.0..G.. ..ll...S.C.....# #...b.....V..M.#
################ ##wwwwwwwww##### ###..########### ################ ###########..### ##wwwwwww#######

################ ################ #..............# ################ #..............# ################
################ ################ #..........G.0.# ################ #......G..0..Z.# ################
################ ################ #######..####### ################ ####..########## ################
#..............# #..............# #..............# #......t........ ................ ...............#
#.B...G..0.....# #.+..l.C.....M.# #.+....C.....M.# #...H.........l. ...A..l....Y.... ...........W.M+#
####..########## ########..###### ####..####..#### ######..######## ########..###### #####......#####
#............... ................ ................ ...............# #..............# #..............#
#........H..l... ..V.......b..... ......Y......l.. .!....3....J.m.# #.M......b...+.# #..N.S..H.0l.B.#
#..############# ######wwwwwwww## ##########..#### ################ ####wwwwwwwww### ################

#..............# ################ #..............# ################ ################ ################
#.......0..G...# ################ #.A....Y.......# ################ ################ ################
############..## ################ ###..########### ################ ################ ################
#..............# ####........#### #..............# #..............# #............... ..........t....#
#.K.....J..m...# ####.+...N..#### #.l......H...Q.# #.M..........G0# #..G.....0..H... ...Y..0.G....B.#
#####..######### ######..######## #######..####### ####........#### ######E.######## ##########..####
#............... ................ ................ ................ ...............# #..............#
#.....b......l.. ..S........0.G.. .......C.....d.. .......b........ ..ll.C.....m.J.# #.1..S.H....M..#
##wwwwwwwww##### #########..##### ####..########## ###wwwwwwwwww### ################ ################

################ #..............# #..............# ################ ################ ################
################ #.A..G....0....# #..........+...# ################ ################ ################
################ ######..######## ########..###### ################ ################ ################
#..............# #..............# #..............# #..............# #..............# #..............#
#.u.........H.0# #..C.......M...# #......H.0.G.Q.# #..M.......+...# #..............# #..............#
#####......##### #########..##### ####..########## #####..######### #..............# #..............#
#............... ................ ................ ................ ................ ...............#
#......b........ ..6..S....G..l.. .........b...... ..UA...Sll...R.. .......7........ ...M...N....X..#
##wwwwwwwwwww### ################ ###wwwwwwwwww### ################ ###wwwwwwwwww### ################
`,
};
