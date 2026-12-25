// Jelmagyarázat: content/levels/README.md
export default {
  name: 'V. A hágó',
  theme: 5, // havas hegység
  story: 'havas', // képes történet előtte: content/story/index.js
  intro:
    'Két út visz föl a hegyre, és a hágó közepén, a jég alatt alszik a Jégszarvú. A nyugati utat lila kapu zárja, a keletit rács. A kapcsolók mindig a másik oldalon vannak.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A rézkulcs itt van a sarokban. A réz ajtó lent, a nyugati fal mögött.',
    'Hallottam, amikor felhúzták a rácsot. Tudtam, hogy valaki értünk jön.',
    'Te kopogsz? Nem kopogott itt senki, mióta befagyott a bejárat.',
    'Ne a hajcsárt nézd! A kutyáját figyeld!',
    'A kapcsoló a gerinc hídját gyújtja ki. Azon át hamar a nyugati csúcson vagy.',
    'Két őr jött föl velünk. A hórém mindkettőt elvitte. Minket itt hagyott.',
    'Itt aludtunk egymásba bújva. Reggelre mindig kevesebben lettünk.',
    'A hegy túloldaláról már látszik. Fekete, és nem jön belőle füst. A Vaskorona.',
    'A fagyott vízesés nem egészen fagyott. Mögötte beszélget valaki.',
    'Fentről lehet ide leugrani, de vissza már nem. Én is így kerültem ide.',
    'Az a lila fény nyugaton kioltja a kaput. A táborotok mellett, ahol bejöttél.',
    'A zöld kapcsoló! Hallottam, hogy a Jégszarvú felhördült, amikor legutóbb kigyulladt.',
    'A jádeajtó mögött zöld fény van. Láttam a rés alatt. A kulcsa fönt, a gerincen.',
    'A lábam már nem érzem. De ha eloldasz, megyek.',
    'Fölöttünk van a lila kapcsoló, a jég alatt. Az nyitja a nyugati utat.',
    'Vigyázz, hová lépsz! A hó alatt hasadék van.',
    'Azt mondta, addig üt, amíg föl nem melegszem.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Zúzmara',
      look: 'miner',
      lines: [
        'Ez itt a keleti csúcs. Tovább csak a rácson át visz út, nyugat felé.',
        'A karja a másik csúcson van. Ha onnan jössz, már nyitva találod.',
        'Tölts! A gerincen fegyverrel járnak.',
      ],
      gift: 'ammo',
      again: 'A rács a nyugati csúcsról nyílik.',
    },
    {
      name: 'Kőris',
      look: 'miner',
      lines: [
        'Itt melegszünk, amióta megszöktünk. Az őrök nem mernek idejönni a Jégszarvú miatt.',
        'Lent van, a híd túlsó végén. Pihenj egyet a lámpásnál, aztán menj!',
      ],
      gift: 'potion',
      again: 'Ha megölöd, mindannyian veled megyünk a Vaskoronáig.',
    },
    {
      name: 'Havas',
      look: 'woman',
      lines: [
        'A Jégszarvú halott. A hágó szabad.',
        'Lent a völgyben ott a fellegvár. A Felvigyázó már tudja, hogy jössz.',
        'Száz emberünk vár a jelre. Húzd le a koronát, Korom!',
      ],
      gift: 'potion',
      again: 'Száz ember vár rád odalent.',
    },
    {
      name: 'Jégvirág',
      look: 'woman',
      lines: [
        'Az én falum volt itt, a hágó alatt. A korona az összes tűzifát elvitte.',
        'A Jégszarvú a hegy szívében lakik. Zöld híd visz hozzá, a kapcsolója keleten van, a jádeajtó mögött.',
        'Ha a falnak rohan, jég szakad a mennyezetről. Ne állj alá!',
      ],
      gift: 'glider',
      again: 'Zöld híd, jádeajtó, kelet. El ne felejtsd!',
    },
    {
      name: 'Dér',
      look: 'woman',
      lines: [
        'Te jössz a kanyon felől? Akkor te vagy az, akiről suttognak.',
        'A hágó maga a hegy. Fölfelé két út van, nyugaton és keleten. Mindkettőt be kell járnod.',
        'Hórém jár odafönt. Ha bömböl, rohanni fog. Állj a fal elé, és gurulj el előle: attól elszédül!',
      ],
      gift: 'potion',
      again: 'A fal elé állj, aztán gurulj! Hadd rohanjon neki!',
    },
  ],

  map: `
################ ################ ################ ################ ################
################ ################ ################ ################ ################
################ ################ ################ ################ ################
#..............# #............... ................ ...............# #..............#
#.1...h........# #..M......Y..... .H............G. .....M..J......# #.A......H...+.#
#########..##### #####..######### ###==========### ###########..### #####..#########
#............... ...............# ###..........### #............... ...............#
#.....S.....H... ...G...V.....K.# ###^^^^^^^^^^### #.....h......6.. .....G...N.....#
##..############ ################ ################ ##..############ ###########..###

#..............# ################ ####........#### #..............# #..............#
#.........G....# ################ ####v..M..R.#### #.........G....# #.B........Y...#
#######..####### ################ ################ ######..######## ####..##########
#..............# #..............# ################ #..............# #..............#
#.+...M...J....# #......N..S..R.# ################ #.k...h......2.# #.........G....#
####..########## ####..########## ################ ########..###### ###..###########
#............... ...............# ####........#### #..............# #..............#
#........Y...... ..D......H.....# ####v..*..+.#### #.M...H......+.# #.M....h.......#
##..############ ###########..### ################ ################ ###########..###

#..............# #..............# ################ ################ #..............#
#......C.......# #.......G......# ################ ###.........#### #..........C...#
##########..#### #..############# ################ #............### #######..#######
#..............# #............... ................ ...............# #..............#
#......h.....M.# #.............H. ................ ....M...N...X..# #.....G...V..M.#
####..########## ###----------### ##............## ################ ###..###########
#..............# ###..........### ##............## ################ #..............#
#.N.......G..B.# ###^^^^^^^^^^### ##.......9....## ################ #.........H..+.#
###########..### ################ ################ ################ ####..##########

#..............# ################ ########........ ...............# #..............#
#....G.........# ################ ########........ ......G........# #.......G......#
#######..####### ################ ########....#### #########..##### ##########..####
#..............# #..............# #..............# #..............# #..............#
#.+........H...# #..3....H....+.# #.M...G........# #.4.......h....# #.......h....S.#
########..###### #####..######### ########.......# #####..######### ####..##########
#..............# #............... ...............# #............... ...............#
#....!....Y....# #.M......C...... .........h.....# #.......H....M.. ..d......M.....#
#..############# ################ ###..########### ################ ############..##

#....########### ################ #..............# ################ #..............#
#....########### ################ #......G.......# ################ #..........H...#
###..########### ################ #########..##### ################ ####..##########
#..............# #..............# #..............# #..............# #..............#
#.P....N.......# #......G.....M.# #.M......H.....# #.+..........M.# #......Y.......#
##########..#### ###..######..### #####..######### ####........#### ##########..####
#............... ................ ................ ................ ...............#
#.+...........B. ........h....... ..S........C.... ..............G. ....J...M....+.#
################ ################ ################ #####^^##^^##### ################
`,
};
