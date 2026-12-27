// Jelmagyarázat: content/levels/README.md
export default {
  name: '4-3. A kanyon',
  was: 'IV. A kanyon', // a régi neve: a játéknapló ez alapján is megtalálja
  theme: 4, // kanyon
  seed: 3, // a díszlet mintája: maradjon a régi, akkor is, ha a sorrend változik
  intro:
    'A szurdok kettévágja a hegyet, és a hidak nem égnek. Nyugaton van a rézkulcs, keleten a kapcsolók. Fent, a hegy tetején a Skorpiókirálynő őrzi a kijáratot.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Kopogtam. Hónapokig kopogtam. Te vagy az első, aki meghallotta.',
    'Láttam a kart, amelyik a rácsot húzza. Messze van, a keleti tárnák tetején.',
    'Az ajtó mögött lakik. Ha a farka megemelkedik, gurulj el előle!',
    'Fény! Igazi fény! Azt hittem, már csak álmodom.',
    'Követ török napkeltétől. A por már a tüdőmben van.',
    'A zöld híd fölöttünk alszik. A kapcsolóját rács mögé zárták, a legfelső tárnában.',
    'Kelet felé van a rubinkulcs, fölöttünk a rubinajtó. A kettő között meg a Királynő népe.',
    'Ez a szakadék a szurdok. Lent van az alja, ahonnan jöttél. A kék híd kapcsolója odaát van.',
    'A hajcsár a gödör szélére állított. Azt mondta, egyszer majd elfárad a lábam.',
    'Hallod a kopogást? Nem mi ásunk. Az Anyakirálynő ás.',
    'A rézkulcs fölöttünk van, a hajcsár szobájában. Egy gépfegyvert is ott őriznek.',
    'Vizet... Köszönöm. A fúrótorony mögött mindenkit ott hagytak, aki összeesett.',
    'Láttam, ahogy valaki lelépett odafönt a semmibe. A hidak kialudtak alatta.',
    'Csak még egy csille, azt mondta. Három napja mondja.',
    'Az apám is itt halt meg. Én nem fogok!',
    'Aki nem üti elég erősen a követ, azt ütik helyette.',
    'A víz mögül hideg jön. Itt? A kanyonban? Valami üreg van ott.',
    'A felvonó egészen a keleti tárnákig visz. Fent, a legvégén van a rács karja.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Mészkő',
      look: 'miner',
      lines: [
        'Feljutottál? Ide csak az jön, akinek a rács kinyílt.',
        'A zöld kapcsoló ott van a páncélos mögött. A szurdok fölött gyújt hidat.',
      ],
      gift: 'drone',
      again: 'A zöld híd a szurdok nyugati pereméről indul.',
    },
    {
      name: 'Homok',
      look: 'miner',
      lines: [
        'Meghalt a Királynő? Akkor lent végre csend lesz.',
        'Innen már csak a hegy van hátra. A hágón túl áll a Vaskorona.',
        'Odafönt olyan hideg van, hogy a golyó is megfagy. Vidd ezt magaddal!',
      ],
      gift: 'potion',
      again: 'A hágón ne állj meg pihenni! Ott a hó is mozog.',
    },
    {
      name: 'Pala',
      look: 'woman',
      lines: [
        'Én fúrtam meg a falat, amelyik mögött a fészke volt. Nem tudtam, mi lakik ott.',
        'A Királynő mérget hajít, és hívja a kicsinyeit. A páncélja elöl az övé is áthatolhatatlan.',
        'Ezt a puskámból szereltem ki. Nekem már nem kell. Lődd le vele!',
      ],
      gift: 'part',
      again: 'Mögé, Korom! Elölről semmi nem fogja.',
    },
    {
      name: 'Kavics',
      look: 'miner',
      lines: [
        'Megálltál? Jól tetted. Itt a homok alól jön, ami megöl.',
        'A skorpió páncélja elöl mindent felfog. De lassan fordul: kerülj mögé, vagy várd meg, amíg csap!',
        'A felvonó a peremre visz. Állj rá, és nyomd a {up}-t.',
      ],
      gift: 'potion',
      again: 'Elölről hiába lövöd. Ha csapott, nyitva van a páncélja!',
    },
  ],

  props: [{ prop: 'dragonBones', x: 960, y: 540 }], // a nagy terem

  map: `
################ ################ ####........#### ################ ################ ################
################ ################ ####v...M.R.#### ################ ################ ################
################ ################ ################ ################ ################ ################
#..............# #..............# ################ #..............# #..............# #..............#
#..M....0..G...# #......0..H..4.# ################ #..M.....l+.A..# #..............# #..............#
#####..######### ####..########## ################ ######..######## #..............# #..............#
#............... ...............# ####........#### #............... ................ ...............#
#.......q....l.. ..6...N...lG.R.# ####v..Z..*.#### #...S....l...U.. .....0....8..0.. ...M...N....X..#
##..############ ################ ################ ##########..#### ################ ################

#..............# ################ ##............## #..............# ################ ################
#.......0..H...# ################ ##............## #.ll.......q...# ################ ################
####..########## ################ ##............## #######..####### ################ ################
#.....t........# #............... ................ ...............# #..............# #..............#
#.K.....J..m.T.# #.M.....0..G...Q .............H.. .........J...m.# #.u........H.0.# #.1.........H+.#
#####..######### ####..########## ####--------#### ####..########## #####....####### #####......#####
#............... ...............# ####........#### #............... ...............# #..............#
#.....G..S....l. .......q...l.B.# ####........#### #.......G..0.... ..N.......q..+.# #......q.......#
###########..### ################ ####........#### ################ ################ ###########..###

#..............# ################ ####........#### ################ ################ #..............#
#.........G..0.# ################ ####........#### ################ ################ #.......G..0...#
######..######## ################ ####........#### ################ ################ ####..##########
#.......t......# #............... ................ ........t......# #..t...........# #..............#
#.+...q........# #..M....S...l... ..............G. ....2......G.0.# #......m.J...+.# #.+..q.......M.#
########..###### ##########..#### ##============## #######..####### ###..######..### #######..#######
#............... ...............# ##............## #............... ................ ...............#
#.ll.V...J..m... Q...G.....0....# ##............## #.B.......H..... ...G....l...q... ....H.....0..l.#
################ #######..####### ##............## ################ ################ #######..#######

################ #######.......## ##............## ################ ################ #######..#######
################ #######..l..+.## ##............## ################ ################ #######..#######
################ #######..####### ##............## ################ ################ #######..#######
#............... ................ ..............## ####.....t.....# #..........t...# #..............#
#.lB............ ..M............. ............M.## ####m.M...m.J.l# #.+....H.0...M.# #...q........B.#
#####.......#### ####...E....#### ####......###### ########..###### ####..####..#### #######E.#######
#............... ................ ................ ................ ................ ...............#
#.P...N...ll.... .......0...q.... .....G...0..q... ..D...Q.0..H.... ..S.l..V....G... .....G..0....M.#
################ ################ ################ ################ ################ ################
`,
};
