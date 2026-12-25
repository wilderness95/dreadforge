// Jelmagyarázat: content/levels/README.md
export default {
  name: 'III. A láp',
  theme: 3, // mocsár
  story: 'mocsar', // képes történet előtte: content/story/index.js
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
        'A legalján lakik az Anya. Az őrök vele etetik meg, aki már nem bír dolgozni.',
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

  map: `
################ ################ ################ ################ ################ ####........####
################ ################ ################ ################ ################ ####v...B+..####
################ ################ ################ ################ ################ ################
#..............# ##.............# #............... ................ ...............# ################
#.+M.......G...# ##.........N.+.# #...........G... ..............G. .......Y.....k.# ################
#####...######## ######...####### #####..######### ##===========### ####..########## ################
#............... ................ ...............# ##...........### #..............# ####........####
#..........C.... ......Y......... .........J..M..# ##^^^^^^^^^^^### #..M.....H.....# ####v...M..R####
#..############# ################ #..############# ################ #######..####### ################

#....########### ################ #..............# ################ #######..####### ################
#....########### ################ #............N.# ################ #######..####### ################
###..########### ################ ####........#### ################ #######..####### ################
#............... ...............# #..............# #####..........# #............... ...............#
#.P...N......... .........C...M.# #..........C...# #####M.M...J...# #.+.........H... .......H.....2.#
########...##### #######..####### ######....###### ########..###### ####..########## ####..##########
#............... ................ ................ ................ ...............# #..............#
#.+............. .....b.......G.. .....S.....G.... ..D..........G.. .......S.C.....# #...b.....V..M.#
################ ##wwwwwwwww##### ###..########### ################ ###########..### ##wwwwwww#######

################ ################ #..............# ################ #..............# ################
################ ################ #..........G...# ################ #......G.....Z.# ################
################ ################ #######..####### ################ ####..########## ################
#..............# #..............# #..............# #............... ................ ...............#
#.B...G........# #.+....C.....M.# #.+....C.....M.# #...H........... ...........Y.... ...........W.M+#
####..########## ########..###### ####..####..#### ######..######## ########..###### #####......#####
#............... ................ ................ ...............# #..............# #..............#
#........H...... ..V.......b..... ......Y......... .!....3....J.M.# #.M......b...+.# #..N....H....B.#
#..############# ######wwwwwwww## ##########..#### ################ ####wwwwwwwww### ################

#..............# ################ #..............# ################ ################ ################
#..........G...# ################ #......Y.......# ################ ################ ################
############..## ################ ###..########### ################ ################ ################
#..............# ####........#### #..............# #..............# #............... ...............#
#.K.....J..M...# ####.+...N..#### #........H.....# #.M..........G.# #..G........H... ...Y....G....B.#
#####..######### ######..######## #######..####### ####........#### ######E.######## ##########..####
#............... ................ ................ ................ ...............# #..............#
#.....b......... ..S..........G.. .......C.....d.. .......b........ .....C.....M.J.# #.1....H....M..#
##wwwwwwwww##### #########..##### ####..########## ###wwwwwwwwww### ################ ################

################ #..............# #..............# ################ ################ ################
################ #....G.........# #..........+...# ################ ################ ################
################ ######..######## ########..###### ################ ################ ################
#..............# #..............# #..............# #..............# #..............# #..............#
#.u.........H..# #..C.......M...# #......H...G...# #..M.......+...# #..............# #..............#
#####......##### #########..##### ####..########## #####..######### #..............# #..............#
#............... ................ ................ ................ ................ ...............#
#......b........ ..6.......G..... .........b...... ..U....S.....R.. .......7........ ...M...N....X..#
##wwwwwwwwwww### ################ ###wwwwwwwwww### ################ ###wwwwwwwwww### ################
`,
};
