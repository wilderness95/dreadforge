// Jelmagyarázat: content/levels/README.md
export default {
  name: 'IV. A kanyon',
  theme: 4, // kanyon
  story: 'kanyon', // képes történet előtte: content/story/index.js
  intro:
    'A szurdok kettévágja a hegyet, és a hidak nem égnek. Nyugaton van a rézkulcs, keleten a kapcsolók. Fent, a hegy tetején a Skorpiókirálynő őrzi a kijáratot.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'Kopogtam. Hónapokig kopogtam. Te vagy az első, aki meghallotta.',
    'Láttam a kart, amelyik a rácsot húzza. Messze van, a keleti tárnák tetején.',
    'Az ajtó mögött lakik. Ha a farka megemelkedik, gurulj el előle!',
    'Fény! Igazi fény! Azt hittem, már csak álmodom.',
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
        'A felvonó a peremre visz. Állj rá, és nyomd a ↑-t.',
      ],
      gift: 'potion',
      again: 'Elölről hiába lövöd. Ha csapott, nyitva van a páncélja!',
    },
  ],

  map: `
################ ################ ####........#### ################ ################ ################
################ ################ ####v...M.R.#### ################ ################ ################
################ ################ ################ ################ ################ ################
#..............# #..............# ################ #..............# #..............# #..............#
#..M.......G...# #.........H..4.# ################ #..M......+.A..# #..............# #..............#
#####..######### ####..########## ################ ######..######## #..............# #..............#
#............... ...............# ####........#### #............... ................ ...............#
#.......q....... ..6...N....G.R.# ####v..Z..*.#### #...S........U.. ..........8..... ...M...N....X..#
##..############ ################ ################ ##########..#### ################ ################

#..............# ################ ##............## #..............# ################ ################
#..........H...# ################ ##............## #..........q...# ################ ################
####..########## ################ ##............## #######..####### ################ ################
#..............# #............... ................ ...............# #..............# #..............#
#.K.....J....T.# #.M........G.... .............H.. .........J...M.# #.u........H...# #.1.........H+.#
#####..######### ####..########## ####--------#### ####..########## #####....####### #####......#####
#............... ...............# ####........#### #............... ...............# #..............#
#.....G..S...... .......q.....B.# ####........#### #.......G....... ..N.......q..+.# #......q.......#
###########..### ################ ####........#### ################ ################ ###########..###

#..............# ################ ####........#### ################ ################ #..............#
#.........G....# ################ ####........#### ################ ################ #.......G......#
######..######## ################ ####........#### ################ ################ ####..##########
#..............# #............... ................ ...............# #..............# #..............#
#.+...q........# #..M....S....... ..............G. ....2......G...# #......M.J...+.# #.+..q.......M.#
########..###### ##########..#### ##============## #######..####### ###..######..### #######..#######
#............... ...............# ##............## #............... ................ ...............#
#....V...J..M... ....G..........# ##............## #.B.......H..... ...G........q... ....H..........#
################ #######..####### ##............## ################ ################ #######..#######

################ #######.......## ##............## ################ ################ #######..#######
################ #######.....+.## ##............## ################ ################ #######..#######
################ #######..####### ##............## ################ ################ #######..#######
#............... ................ ..............## ####...........# #..............# #..............#
#..B............ ..M............. ............M.## ####M.M.....J..# #.+....H.....M.# #...q........B.#
#####.......#### ####...E....#### ####......###### ########..###### ####..####..#### #######E.#######
#............... ................ ................ ................ ................ ...............#
#.P...N......... ...........q.... .....G......q... ..D........H.... ..S....V....G... .....G.......M.#
################ ################ ################ ################ ################ ################
`,
};
