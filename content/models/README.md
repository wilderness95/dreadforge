# Modellek

Egy fájl egy modell. Az `index.js` köti össze a kódban használt rövid nevet a fájllal.

- `characters/`: szereplők. Korom keze külön modell, három tartással (`hero-hand-…`), mert a fegyver markolatához igazodik.
- `weapons/`: fegyverek, bomba, pajzs. A `holds.js` mondja meg, hol fogja Korom a sajátjait.
- `structures/`: oszlopok, ajtók, rácsok, felvonó
- `props/`: tárgyak és díszek
- `scenery/`: a pályastílusok nagyobb díszletei, stílusonként egy mappa
- `unused/`: Korom régi, faragott modellje és a gyógyital elődje, a kötszer. A játék nem tölti be őket.
- `grain.js`: a fa és a fém rajzolatának iránya
- `open.js`: a nyitott vagy lapvékony mozgó modellek, ezeknek a hátoldala is kirajzolódik

A szereplők mérete és fordulata a `content/characters/characters.json` fájlban van (`model.scale`, `model.yaw`).

## A modellek forrása: `tools/sculpt/`

Minden modellt program farag: gömbökből, rudakból, dobozokból álló rétegeket olvaszt össze, és kiírja a `.mesh` fájlt. Módosítás után futtasd:

```bash
npm run models
```

Csak egy részét is lehet, például `npm run models captive` vagy `npm run models weapons`.

- `models.js`: melyik modellt melyik függvény faragja; új modellt ide kell felvenni
- `hero.js`: Korom teste, ruhája és a kezei; `hero-head.js`: a feje; `captive.js`: a rab
- `guard.js`: az Őr; `heavy.js`: a Páncélos; `overseer.js`: a Felvigyázó
- `driver.js`: a hajcsár; `survivor.js`: a két túlélő; `hound.js`: a véreb; `wraith.js`: a falrém
- `forgemaster.js`: a Kohómester; `lurker.js`: a lápi rém és a Lápanya; `scorpion.js`: a skorpió és a Skorpiókirálynő; `yeti.js`: a hórém és a Jégszarvú
- `worm.js`: a vakféreg feje, egy szelvénye, egy lába
- `weapons.js`: az összes fegyver, a pajzs és a lőszeres doboz
- `items.js`: bomba, gyógyital, lebegtető, Vasdongó, siklóbomba, fegyveralkatrész, kulcs, kirepülő hüvely
- `work.js`: a dolgozó rabok szerszámai és munkadarabjai (csákány, pöröly, öntőkanál, üllő, öntőforma…)
- `breakables.js`: olajoshordó, láda, függő teher, elemózsia, és a szilánkjaik
- `props.js`: díszek: hordó, láda, ketrec, csontok, kemence, csövek, hangszóró, kamera, lámpák, kar, zászló, láncszem
- `scenery/`: a stílusok díszletei: `industry.js` (bánya, olvasztó, és a fellegvár csillára, kőlovagja, üvegablaka), `works.js` (csörlő, ércfal, priccs, omladék; gőzpöröly, hengermű, láncöntő, láncrakás, szénhalom), `fortress.js` (trón, börtöncella, állatketrec, fegyverállvány, kincs), `swamp.js`, `canyon.js`, `snow.js`, és a `depths.js`: a termek mögött mozgó óriások (fogaskerék, szellőző, dugattyú, Vaskoloszus, léghajó, kerekes erőd…)
- `kit.js`: apró segédek, amelyek minden tárgyhoz kellenek
- `structures.js`: gerendák, pallók, oszlopok, ajtó, rács, boltív, felvonó, ablak, tüskék, falkövek, sziklák
- `beams.js`: a sugárhíd, a sugárkapu és a kapcsolójuk, a kristály
- `human.js`: közös izomzat, fej, arc, kéz, csontozás; `hair.js`: haj, szakáll
- `gear.js`: egyenruha, páncéllemezek, bakancs, kesztyű; `folds.js`: ruharedők; `paint.js`: szövet, bőr, fém, festett páncél színezése
- `shapes.js`: alapformák; `sculpt.js`: a felület kiszámítása és a fájl írása; `thin.js`: a fölösleges háromszögek összevonása

Korom feje külön fájl, a `hero-head.js`: az arc formái (`mass`, `nose`, `mouth`, `folds`), a szeme (`EYE`), a szemöldöke és a borostája (`inBrow`, `inBeard`), a haja és a kiszabadult tincsek (`LOOSE`). A többi ember arca a `human.js` `headShapes` függvényéből készül. A páncélok lepattogzott éleit a játék rajzolja (17-es anyag, `src/render/shaders/mesh.js`).

A pallók (`wood-deck`, `steel-deck`) és a sín (`rail`) 24 egységenként ismétlődnek, a méretüket ne változtasd. A sok példányban látszó modelleknél a `finish` utolsó száma (a rács finomsága) maradjon 0,25 és 0,45 között, különben lassul a terem betöltése.

## Ritkítás

A szobrász egyenletesen sűrű rácsot ad, a sima combon ugyanakkorát, mint az arcon. A `thin.js` ebből kiveszi, ami nem látszana: egymásba húzza a szomszédos csúcsokat, ahol sem az alak, sem a szín, sem a csont nem változik. Az anyagok határa a helyén marad. Hogy a háromszögek mekkora része maradjon meg, azt a `build.js` `KEEP` száma mondja meg: most a negyedük, egy ember így 45–65 ezer háromszög. Ennél kevesebbtől alig lenne gyorsabb a játék, viszont elmosódnának a csíkok, varratok, jelek, mert textúra nincs, minden részlet a csúcsokban van.

A mozgó modelleknek (szereplők, fegyverek, tárgyak) a játék nem rajzolja ki a hátat fordító háromszögeit. Ha egy új modellen emiatt lyuk látszik, vedd fel az `open.js` listájába.

A kész `.mesh` fájlok a repóban vannak, a játékhoz nem kell újra faragni őket.

## A .mesh formátum

Saját, gzippel tömörített formátum; modellező program közvetlenül nem nyitja meg. Olvasója: `src/render/model-loader.js`.

1. 4 bájt: a fejléc hossza (uint32, kis végű)
2. JSON fejléc: `{"parts":[{"vertices":N,"indices":M}, …]}`
3. részenként, oszlopfolytonosan, mindig az előző értéktől vett különbségként:
   - hely x, y, z: N darab 16 bites szám (cikcakk-kódolva, előbb az alsó, aztán a felső bájtok), 512 egység = 1, ezért a modell egyik irányban sem érhet 64-ig; a nagyobbat a `kit.js` `shrink` segédje kicsinyíti le, a méretét a `props.js` `s` mezője adja vissza
   - normál x, y, z: N-N bájt
   - szín r, g, b és anyagszám: N-N bájt
   - 1. csont, 2. csont, az 1. csont súlya, takarás: N-N bájt
   - indexek: M darab 16 bites szám, mint a helynél
