// Jelmagyarázat: content/levels/README.md
export default {
  name: 'II. Az olvasztó',
  theme: 1, // olvasztó
  story: 'olvaszto', // képes történet előtte: content/story/index.js
  intro:
    'Itt öntik a láncokat. A felvonó felvisz a kohóhoz, de a rácsot egy távoli kar mozgatja. A kijáratot a Kohómester őrzi. Puskája van. Szerezd meg!',

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A kar a keleti csarnok tetején van.',
    'A páncélosok nem bújnak el, de lassan töltenek.',
    'Az a hűtővíz. Aki mögé lépett, azt sosem találták meg az őrök.',
    'Ide vetett le, mert elrontottam egy láncszemet. A puskáját sosem teszi le.',
    'A felvonón a ↑ és a ↓ visz. Fent a csarnok fölött van egy befalazott kamra: oda csak a Vasdongó repül fel.',
    'A Kohómester csarnokába kék híd visz. A kapcsolója itt lent van, az alsó folyosón.',
    'A lila kapcsoló oltja ki a sugárkaput az alsó járatban.',
    'A Kohómester ott lakik a hídon túl. Ha a tégelye fölé nyúl, gurulj: salakot hajít!',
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
        'Fent a hajcsár a mieinket veri. Lopakodj mögé: hátulról kétszer annyit ér a golyód.',
        'Ezt a hengerek mellől loptam. Repül, és nagyot szól.',
      ],
      gift: 'drone',
      again: 'Hátulról, Korom! Mindig hátulról!',
    },
  ],

  map: `
################ ########.......# ################ ################ ################
################ ########.W.R+L.# ################ ################ ################
################ ########.####### ################ ################ ################
#............... ................ ................ ................ ...............#
#.M.......6..... ...G....S....H.. ..G..........H.. ....G.D......... ........5....X.#
####..########## #####..###..#### ####..####..#### ##..###======### ##..############
#..............# #..............# #..............# #.....#......### #..............#
#+...N.....H...# #.K.W.B..C...B.# #.M...CV.....M.# #.G...#......### #.+...S......M.#
#######..####### ################ ################ ####..#^^^^^^### ################

#..............# ################ #..............# #..............# ################
#.R.......M..J.# ################ #1....+....G...# #.........M..J.# ################
#######E.####### ################ ####..########## #######..####### ################
#............... ................ ...............# #..............# ################
#.........G..... ......M...G..3.. .......W.M...+.# #.2..C....+..M.# ################
#######..####### ################ ###########..### ################ ################
#............... ................ ...............# #......##......# ################
#P..S......N.... ...H.....F.C..!. ..B......Y...V.# #v..M.B##R..+v.# ################
################ ######^^######## ################ ################ ################
`,
};
