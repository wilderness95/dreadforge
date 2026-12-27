// Jelmagyarázat: content/levels/README.md
export default {
  name: '5-3. A hágó',
  was: 'V. A hágó', // a régi neve: a játéknapló ez alapján is megtalálja
  theme: 5, // havas hegység
  seed: 4, // a díszlet mintája: maradjon a régi, akkor is, ha a sorrend változik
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
        'Lent van, a híd túlsó végén. Vasat akartak áthúzni a barlangján: ott maradt a mennyezeten, láncon. Egy lövés a párkányról, és rászakad.',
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
        'Hórém jár odafönt. Ha bömböl, rohanni fog: állj a fal elé, és gurulj el! A tűztől is fél. Ott a párkányon egy lángszóró.',
      ],
      gift: 'potion',
      again: 'A fal elé állj, aztán gurulj! Hadd rohanjon neki!',
    },
  ],

  props: [{ prop: 'iceOrgan', x: 576, y: 582 }], // a nagy terem

  map: `
################ ################ ################ ################ ################
################ ################ ################ ################ ################
################ ################ ################ ################ ################
#..............# #............... ................ ...............# #....t.........#
#.1...h........# #..M......Y..l.. .H............G. .....m..J......# #.A......H.0.+.#
#########..##### #####..######### ###==========### ###########..### #####..#########
#............... ...............# ###..........### #............... ...............#
#.....S..0..H... ...G...V...l.K.# ###^^^^^^^^^^### #.....h..l...6.. .Q...G...N.....#
##..############ ################ ################ ##..############ ###########..###

#.......t......# ################ ####........#### #.....t........# #..............#
#.A..0....G....# ################ ####v..M..R.#### #.........G..0.# #.B........Y...#
#######..####### ################ ################ ######..######## ####..##########
#..............# #..............# ################ #..............# #..............#
#.+...m...J....# #......N..S..R.# ################ #.k...h......2.# #......0..G....#
####..########## ####..########## ################ ########..###### ###..###########
#............... ...............# ####........#### #..............# #..............#
#........Y..l... ..D...0..H.....# ####v..*..+.#### #.M...H..0...+.# #.M....h......l#
##..############ ###########..### ################ ################ ###########..###

#..............# #..............# ################ ################ #..............#
#..ll..C.......# #.......G..0.Q.# ################ ###.........#### #..l.......C...#
##########..#### #..############# ################ #............### #######..#######
#..............# #............... .....t....t..... ...............# #..............#
#......h.....m.# #..A..........H. ................ ....M...N...X..# #.....G...V..M.#
####..########## ###----------### ##............## ################ ###..###########
#..............# ###..........### ##............## ################ #..............#
#.N....0..G..B.# ###^^^^^^^^^^### ##.......9....## ################ #......0..H..+.#
###########..### ################ ################ ################ ####..##########

#..............# ################ ########..t..... .........t.....# #.........t....#
#....G....0....# ################ ########........ ......G.0......# #....0..G......#
#######..####### ################ ########....#### #########..##### ##########..####
#..............# #..............# #..............# #..............# #..............#
#.+........H...# #..3....H..0.+.# #.M...G0.......# #.4A......h....# #.......h....S.#
########..###### #####..######### ########.......# #####..######### ####..##########
#..............# #............... ...............# #............... ...............#
#....!....Y..l.# #.M......C...l.. ..l......h.....# #.......H....m.Q ..d......M.l...#
#..############# ################ ###..########### ################ ############..##

#....########### ################ #.........t....# ################ #..............#
#.f..########### ################ #...0..G.......# ################ #.......0..H...#
###..########### ################ #########..##### ################ ####..##########
#..............# #..............# #..............# #..............# #..............#
#.P....N.......# #......G.0...M.# #.M......H.....# #.+l.........M.# #......Y.......#
##########..#### ###..######..### #####..######### ####........#### ##########..####
#............... ................ ................ ................ ...............#
#.+...ll......B. ..l.....h....... ..S........C..l. ..............G. ..l.J...m....+.#
################ ################ ################ #####^^##^^##### ################
`,
};
