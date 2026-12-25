# Modellek

Egy fájl egy modell. Az `index.js` köti össze a kódban használt rövid nevet a fájllal.

- `characters/`: szereplők. Korom kivétel: az ő modelljét a `hero.js` építi fel kódból.
- `weapons/`: fegyverek, bomba, pajzs
- `structures/`: oszlopok, ajtók, rácsok, felvonó
- `props/`: tárgyak és díszek
- `unused/`: Korom régi, faragott modellje és a gyógyital elődje, a kötszer. A játék nem tölti be őket.
- `props/items.js`: a gyógyital, a lebegtető és a Vasdongó, kódból felépítve
- `grain.js`: a fa és a fém rajzolatának iránya

A szereplők mérete és fordulata a `content/characters/characters.json` fájlban van (`model.scale`, `model.yaw`).

## A .mesh formátum

Saját, gzippel tömörített formátum; modellező program közvetlenül nem nyitja meg. Olvasója: `src/render/model-loader.js`.

1. 4 bájt: a fejléc hossza (uint32, kis végű)
2. JSON fejléc: `{"parts":[{"vertices":N,"indices":M}, …]}`
3. részenként, oszlopfolytonosan, mindig az előző értéktől vett különbségként:
   - hely x, y, z: N darab 16 bites szám (cikcakk-kódolva, előbb az alsó, aztán a felső bájtok), 512 egység = 1
   - normál x, y, z: N-N bájt
   - szín r, g, b és anyagszám: N-N bájt
   - 1. csont, 2. csont, az 1. csont súlya, takarás: N-N bájt
   - indexek: M darab 16 bites szám, mint a helynél
