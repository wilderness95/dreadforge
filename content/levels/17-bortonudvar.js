// Jelmagyarázat: content/levels/README.md
export default {
  name: '6-1. A börtönudvar',
  theme: 2, // fellegvár
  story: 'vaskorona', // képes történet előtte: content/story/index.js
  seed: 21, // ettől függ, hogyan szóródik szét a díszlet
  intro:
    'A fellegvár börtöne. Feladat: egyetlen rab sem maradhat láncon. Három kulcs, egy kar: az udvar a sorrendet kéri.',
  rescue: true,

  // ezt mondják a rabok, a térkép szerinti sorrendben
  captiveLines: [
    'A cellák rácsát a legalsó szinten lévő kar húzza fel.',
    'A rézkulcs az őrök alatt, nyugaton.',
    'A jádekulcs a rézajtó mögött van.',
    'A rubinkulcsot a jádeajtó mögött őrzik.',
    'A rubinajtó a kijárat előtt áll.',
    'A cellám mellett is raboskodnak.',
    'Lent a falakból jön valami. Ne állj meg!',
    'Azt hittem, a Felvigyázó jött.',
    'Mindenkit! Mindenkit vigyél!',
    'A hajcsár a középső folyosón jár.',
    'Húsz lépés a szabadság? Több lesz az.',
    'Itt aludtunk, ahol ülök.',
    'Megöregedtem, mire ideértél.',
    'Menj le a karhoz, addig várok.',
    'A korona elesik, ugye?',
    'Még egy van alattam.',
    'Amíg egy lánc is zörög, a kapu zárva.',
  ],

  // a szabad túlélők, ugyanígy sorban; az ajándékok: content/characters/survivors.js
  survivors: [
    {
      name: 'Lakatos',
      look: 'miner',
      lines: [
        'Én csináltam ezeket a zárakat. Ezért tartanak életben.',
        'Rézzel a jádéhoz, jádéval a rubinhoz, rubinnal ki. A cellák karja meg a pincében.',
      ],
      gift: 'potion',
      again: 'Réz, jáde, rubin. És a kar a pincében.',
    },
  ],

  map: `
#............... ................ ................ ...............#
#..P..S......... .....G....M..... ........D....... ....H....M...k.#
##########..#### ###..########### ################ ################
#............... ................ ................ ...............#
#.M.6.M.6.....N. ...........G.... ......d......... ..m....J....u..#
############..## #########..##### ################ ################
#............... ................ ................ ...............#
#...K....G...... ......M......M.. .....H....Y..... ..M.........M..#
######..######## ##..############ ########..###### ####..##########

#............... ................ ................ ...............#
#.....M......G.. ............M... ..J....M........ ......G...U..X.#
###..########### ########..###### #####..######### ################
#............... ................ ................ ################
#.1...M.....H... ....M....+...... ......M....F.... ################
########..###### ###########..### ################ ################
#............... ................ ................ ################
#..M............ .........G...... ...............M ################
################ ################ ################ ################
`,
};
