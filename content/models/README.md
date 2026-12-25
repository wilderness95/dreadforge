# Modellek

Egy fájl egy modell. Az `index.js` köti össze a kódban használt rövid nevet a fájllal.

- `characters/`: szereplők. Korom keze külön modell, három tartással (`hero-hand-…`), mert a fegyver markolatához igazodik.
- `weapons/`: fegyverek, bomba, pajzs. A `holds.js` mondja meg, hol fogja Korom a sajátjait.
- `structures/`: oszlopok, ajtók, rácsok, felvonó
- `props/`: tárgyak és díszek
- `unused/`: Korom régi, faragott modellje és a gyógyital elődje, a kötszer. A játék nem tölti be őket.
- `props/items.js`: a gyógyital, a lebegtető és a Vasdongó, kódból felépítve
- `grain.js`: a fa és a fém rajzolatának iránya

A szereplők mérete és fordulata a `content/characters/characters.json` fájlban van (`model.scale`, `model.yaw`).

## Szereplők és fegyverek: `tools/sculpt/`

Ezeket a modelleket program faragja: gömbökből, rudakból, dobozokból álló rétegeket olvaszt össze, és kiírja a `.mesh` fájlt. Módosítás után futtasd:

```bash
npm run models
```

Csak egy részét is lehet, például `npm run models captive` vagy `npm run models weapons`.

- `models.js`: melyik modellt melyik függvény faragja; új modellt ide kell felvenni
- `hero.js`: Korom és a kezei; `captive.js`: a rab
- `guard.js`: az Őr; `heavy.js`: a Páncélos; `overseer.js`: a Felvigyázó
- `weapons.js`: az összes fegyver, a pajzs és a lőszeres doboz
- `human.js`: közös izomzat, fej, arc, kéz, csontozás; `hair.js`: haj, szakáll
- `gear.js`: egyenruha, páncéllemezek, bakancs, kesztyű; `folds.js`: ruharedők; `paint.js`: szövet, bőr, fém, festett páncél színezése
- `shapes.js`: alapformák; `sculpt.js`: a felület kiszámítása és a fájl írása

Korom arca: a `headShapes` beállításai a `hero.js` elején (állkapocs, orr, szemöldökcsont, szigorúság, sebhely), a tekintete a `human.js`-ben (`STERN`). A páncélok lepattogzott éleit a játék rajzolja (17-es anyag, `src/render/shaders/mesh.js`).

A féreg, a bomba, a díszek és az épületelemek régebbi modellek, ezekhez nincs forrás.

A kész `.mesh` fájlok a repóban vannak, a játékhoz nem kell újra faragni őket.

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
