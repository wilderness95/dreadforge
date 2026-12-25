// Jelmagyarázat: content/levels/README.md
export default {
  name: 'II. Az olvasztó',
  theme: 1, // olvasztó
  story: 'olvaszto', // képes történet előtte: content/story/index.js
  intro:
    'Itt öntik a láncokat. A felvonó felvisz a kohóhoz, de a rácsot egy távoli kar mozgatja. A repedt falat bomba nyitja, a kijárat hídját kék kapcsoló gyújtja.',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A kar a keleti csarnok tetején van.',
    'A páncélosok nem bújnak el, de lassan töltenek.',
    'Az a hűtővíz. Aki mögé lépett, azt sosem találták meg az őrök.',
    'A felvonón a ↑ és a ↓ visz. Fent a csarnok fölött van egy befalazott kamra: oda csak a Vasdongó repül fel.',
    'A kijárat hídját a kék kapcsoló gyújtja meg, itt lent, az alsó folyosón.',
    'A lila kapcsoló oltja ki a sugárkaput az alsó járatban.',
    'Odafent a Felvigyázó vár. Senki nem jött vissza tőle.',
    'Te voltál a húgom szakaszában! Ő él még?',
    'Azt hittem, a kopogás is csak víz.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Rozsda',
      look: 'woman',
      lines: [
        'Csitt! A páncélos félig süket, de a szeme jó.',
        'A rácsot egy kar húzza fel. Messze van, a keleti csarnok tetején.',
        'Ezt a hűtővíz mögül hoztam. Idd meg, ha baj van!',
      ],
      gift: 'potion',
      again: 'A kar keleten van, a csarnok tetején. Siess!',
    },
    {
      name: 'Kova',
      look: 'miner',
      lines: [
        'Itt minden kő meleg. Ne támaszkodj sehova, a falban is élnek!',
        'Fent a hajcsár a mieinket veri. Lopakodj mögé: hátulról egy lövés elég neki is.',
        'Ezt a hengerek mellől loptam. Repül, és nagyot szól.',
      ],
      gift: 'drone',
      again: 'Hátulról, Korom! Mindig hátulról!',
    },
  ],

  map: `
################ ########.......# ################ ################
################ ########.W.R+L.# ################ ################
################ ########.####### ################ ################
#............... ................ ................ ...............#
#.M.......6..... ...G....S....H.. ..G..........H.. ....G.D......X.#
####..########## #####..###..#### ####..####..#### ##..###======###
#..............# #..............# #..............# #.....#......###
#+...N.....H...# #.K.W.A..C...B.# #.M...CV.....M.# #.G...#......###
#######..####### ################ ################ ####..#^^^^^^###

#..............# ################ #..............# #..............#
#.R.......M..J.# ################ #1....A....G...# #.........M..J.#
#######E.####### ################ ####..########## #######..#######
#............... ................ ...............# #..............#
#.........G..... ......M...G..3.. .......W.M...+.# #.2..C....+..M.#
#######..####### ################ ###########..### ################
#............... ................ ...............# #......##......#
#P..S.I....N.... ...H.....F.C..!. ..B..T...Y...V.# #v..M.A##R..+v.#
################ ######^^######## ################ ################
`,
};
