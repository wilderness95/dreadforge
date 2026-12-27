# Hamuakna (dreadforge)

Magyar nyelvű, oldalnézetes akció-platformer böngészőre. Sima JavaScript és WebGL2, motor és fordítási lépés nélkül.

## Indítás

A játék modulokból és külön modellfájlokból áll, ezért webszerver kell hozzá: az `index.html` dupla kattintásra nem indul el.

```bash
npm start
```

Ezután: http://localhost:8080. Node.js nélkül ugyanezt tudja a `python3 -m http.server 8080`, vagy a VS Code Live Server bővítménye.

A **pályaszerkesztő** külön program, a játék nélkül is elindul ([leírás](editor/README.md)):

```bash
npm run editor
```

A **játéknapló** megmutatja, hol estél el, és mennyi időt töltöttél egy-egy teremben ([leírás](journal/README.md)). A játékból nyílik: Beállítások, Játéknapló.

A **próbarobot** átvizsgálja a játékot, mielőtt odaadod másnak: bejárhatók-e a pályák, és nem akad-e hibába, aki összevissza nyomkod. Böngésző nem kell hozzá, a mentésedhez nem nyúl, fél percnél rövidebb:

```bash
npm test
```

## Mihez hol nyúlj

A **`content/`** az, ami a játékban van. Az **`src/`** az, ahogyan működik.

| Mit szeretnél?                                                        | Hol?                                                                                                                               |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Pályát építeni, átírni, sorrendbe tenni                               | `npm run editor` ([leírás](editor/README.md))                                                                                      |
| Ugyanezt kézzel, szövegként                                           | `content/levels/` ([jelmagyarázat](content/levels/README.md))                                                                      |
| A rabok mondatait, pálya nevét, bevezetőjét átírni                    | `content/levels/01-akna.js` és társai                                                                                              |
| A túlélők párbeszédeit, ajándékait                                    | a pályafájl `survivors` mezője ([leírás](content/levels/README.md#a-túlélők))                                                      |
| A túlélők külsejét, az adható ajándékokat                             | `content/characters/survivors.js`                                                                                                  |
| A képes történet szövegét, sorrendjét, kameramozgását                 | `content/story/index.js`                                                                                                           |
| A történet képeit újrarendezni                                        | `tools/story/scenes.js` ([lásd lent](#képes-történet))                                                                             |
| Pályastílust (kőzet, táj, fények, időjárás, díszek) átírni, hozzáadni | `content/themes/` ([leírás](content/themes/README.md))                                                                             |
| Sugárhidak, sugárkapuk színét, jelét                                  | `content/levels/beams.js`, a működésük: `src/game/beams.js`                                                                        |
| Mi történjen a vízesés mögött                                         | `src/game/passage.js`                                                                                                              |
| Tárgyak számait: mennyi fér a táskába, mennyit gyógyít, meddig repül  | `content/items/index.js`                                                                                                           |
| Egy tárgy működését                                                   | `src/game/inventory.js`, a Vasdongóét: `src/game/drone.js`                                                                         |
| Modellt cserélni vagy hozzáadni                                       | `content/models/` ([leírás](content/models/README.md))                                                                             |
| Bármelyik modell külsejét módosítani                                  | `tools/sculpt/`, utána `npm run models` ([leírás](content/models/README.md))                                                       |
| Hogyan tartsa Korom a fegyvert                                        | `content/models/weapons/holds.js`                                                                                                  |
| Fegyverek nevét, leírását, ikonját, térképjelét                       | `content/items/weapons.js`                                                                                                         |
| Kulcsok és ajtók színét, jelét                                        | `content/levels/locks.js`                                                                                                          |
| Fegyverek felvételét, váltását, lőszerét                              | `src/game/guns.js`                                                                                                                 |
| A dolgozó rabok munkáit (szerszám, ütem, munkadarab)                 | `content/levels/jobs.js`, a mozdulatok: `content/animations/clips.js`                                                              |
| Melyik rab dönt falat vagy támad vissza                               | `breaks`, `scalds` a `content/levels/jobs.js`-ben, a menete: `src/game/revolt.js`                                                  |
| Riadógong (a térképen `Q`)                                            | működése: `src/game/alarm.js`, modellje: `tools/sculpt/work.js`                                                                    |
| Lendület: mennyi idő van rá, mi jár érte                              | `STREAK` a `content/rewards.js`-ben, a menete: `src/game/streak.js`                                                                |
| A keretet a kép körül: szélessége, oszlopai, a kőfal                  | `#stage`, `#frame` a `styles/game.css`-ben, a kő: `styles/stone.svg`                                                               |
| A teremből mennyi látszik fölül és alul                               | `topOf` a `src/world/camera.js`-ben                                                                                                |
| Végtelen Akna: ellenfelek, képességek                                 | `content/endless.js`; a pálya: `src/world/generate.js`, a menet: `src/game/endless.js`                                             |
| Kitérés: mikor számít utolsó pillanatnak, mennyire lassul a világ     | `DODGE` a `content/feats.js`-ben, a menete: `src/game/dodge.js`                                                                    |
| Fogások: a leterítés módjai, felirataik                               | `FEATS` a `content/feats.js`-ben                                                                                                   |
| A Fogások lapot, és hány siker kell egy fokhoz                        | `src/ui/feat-book.js`, a fokok: `MASTERY` a `content/feats.js`-ben                                                                 |
| A képességkártyák rajzát                                              | `src/ui/perk-art.js`                                                                                                               |
| A lendülettel belépő dobokat                                          | `src/audio/drive.js`                                                                                                               |
| Láncos kampó és rúgás                                                 | `src/game/hook.js`, `src/game/enemies/tossed.js`                                                                                   |
| Mozdulatot javítani                                                   | `content/animations/clips.js`, a gurulás: `roll.js`                                                                                |
| Hangeffektet módosítani                                               | `content/sounds/effects.js`                                                                                                        |
| Egy helyszín zenéjét                                                  | `content/sounds/songs/`, leírás: `content/sounds/README.md`                                                                        |
| Egy helyszín háttérhangjait, a lépések hangját                        | `content/sounds/places/`, `content/sounds/effects.js`                                                                              |
| Zenét módosítani                                                      | `content/sounds/songs/`                                                                                                            |
| Falragaszt, városképet, távoli tájat módosítani                       | `content/textures/`                                                                                                                |
| Szabadon elhelyezhető díszek listája                                  | `content/levels/props.js`                                                                                                          |
| A térkép jelei: mi micsoda, mit foglal el                             | `content/levels/elements.js`, a világba: `src/world/build.js`                                                                      |
| Hogy hol milyen díszletet szórjon szét a gép                          | a stílus `decorate` része: `content/themes/`, a közös rész: `src/render/room/decor.js`                                             |
| **Szereplők számait**: életerő, sebesség, sebzés, időzítés, méret     | `content/characters/characters.json` ([lásd lent](#a-szereplők-adatlapja))                                                         |
| **Nehézségi fokozatokat**: mennyit bírnak, sebeznek, milyen gyorsak   | `content/difficulty.js` ([lásd lent](#nehézség))                                                                                   |
| Mit ér a hordó, a láda, a függő teher; mi van a ládában               | `content/levels/breakables.js`, a működésük: `src/game/breakables.js`                                                              |
| Mikor bújnak, menekülnek az őrök a hordó elől                         | `src/game/enemies/caution.js`                                                                                                      |
| Pontozást, fokozatokat, a kiszabadítottakért járó életerőt            | `content/rewards.js` ([lásd lent](#értékelés-életerő))                                                                             |
| A térkép kinézetét, jeleit                                            | `src/ui/map.js`, `src/ui/map-marks.js`                                                                                             |
| Mit jegyezzen meg a mentés, és mikor                                  | `src/game/save.js`, a pályán belüli állást: `src/game/progress.js`                                                                 |
| Mit mérjen a játéknapló                                               | `src/game/journal.js`, a tárolója: `src/game/journal-store.js`                                                                     |
| A játéknapló lapját, javaslatait                                      | `journal/` ([leírás](journal/README.md))                                                                                           |
| Korom irányításának működését                                         | `src/game/player.js`                                                                                                               |
| Az ellenfelek viselkedésének menetét                                  | `src/game/enemies/`, fajtánként egy fájl; ami a főnökökben közös: `boss.js`, a szövegeik és a szakaszaik: az adatlap `boss` mezője |
| Az ellenfelek gúnyolódását, a rabok és túlélők felkiáltásait          | az adatlap `voice` mezői: `content/characters/characters.json`                                                                     |
| Mi legyen, ha Korom rabot vagy túlélőt lő le                          | `src/game/combat.js`, a párbeszédben: `src/game/talk.js`                                                                           |
| A találat és a robbanás szabályait                                    | `src/game/combat.js`                                                                                                               |
| Mi történjen az E gombra                                              | `src/game/interactions.js`                                                                                                         |
| Billentyűket                                                          | `src/core/bindings.js`                                                                                                             |
| A kontroller gombjait                                                 | `src/ui/gamepad.js`                                                                                                                |
| Csalókódokat                                                          | a kódok: `src/game/cheats.js`, a kapcsolók: `src/core/cheats.js`, a konzol: `src/ui/console.js`                                    |
| Mi mozogjon a termek mögött, a mélyben                                | a stílus `depths` mezője: `content/themes/`, a mozgásuk: `src/render/scene/depths.js`, a helyük: `src/render/room/depths.js`       |
| Főnök belépőjét, közelítést, lassítást                                | `src/game/film.js`, a névtábla: `src/ui/film.js`, a mozdulat: az adatlap `boss.entrance` mezője                                    |
| Betöltőcsíkot                                                         | `src/ui/loading.js`, a menete: `src/render/boot.js`                                                                                |
| Melyik pályához mely modellek töltődjenek le                          | `src/render/level-models.js`                                                                                                       |
| Menüpontokat, a menü oldalait                                         | `src/ui/pages.js`                                                                                                                  |
| Feliratokat, állapotsávot, kinézetet                                  | `index.html`, `styles/`, `src/ui/`                                                                                                 |
| A retró mód színeit, képpontjainak méretét                            | `src/render/shaders/retro.js`                                                                                                      |
| Fényt, árnyékot, képhatásokat                                         | `src/render/passes.js`, `src/render/shaders/`                                                                                      |
| A teremváltás csúszását                                               | `src/render/slide.js`                                                                                                              |
| A szomszéd termek előre elkészítését                                  | `src/render/room/neighbours.js`                                                                                                    |
| Felületek mintáját (bőr, farmer, acél…)                               | `src/render/shaders/mesh.js`                                                                                                       |
| Képélességet, a géphez igazodó felbontást                             | `src/render/quality.js`                                                                                                            |

## Mappák

```
index.html        az oldal váza
styles/           kinézet
content/          TARTALOM
  levels/           pályák, szöveges térképként
  themes/           pályastílusok: bánya, olvasztó, fellegvár, mocsár, kanyon, havas hegység
  items/            Korom táskájának tárgyai, fegyverei
  models/           modellek, egy fájl egy modell
  animations/       mozdulatok
  sounds/           hangeffektek, zenék, háttérhangok
  textures/         festett képek
  characters/       a szereplők adatlapja, a túlélők
  story/            a képes történet a pályák között
src/              KÓD
  main.js           belépési pont, játékhurok
  core/             közös állapot, matematika
  world/            pálya betöltése, rács, kamera
  game/             játékszabályok
    enemies/          az ellenfelek viselkedése
  animation/        pózból csontváz
  render/           rajzolás
    room/             a terem állóképe
    scene/            ami képkockánként mozog
    shaders/          a videokártya programjai
  audio/            hangmotor
  ui/               menü, állapotsáv, bemenet
editor/           a pályaszerkesztő, külön program
journal/          a játéknapló lapja
tools/sculpt/     ebből készül minden modell
tools/story/      ebből készülnek a történet képei
tools/robot/      a próbarobot (npm test)
```

## Pályák

Hat világ, világonként három pálya. A világ harmadik pályája a nagy, főnökkel; előtte két rövidebb, amelyek egy-egy feladványra épülnek.

| Pálya              | Feladat               | Mi van benne                                                                                    |
| ------------------ | --------------------- | ----------------------------------------------------------------------------------------------- |
| 1-1. Az akna       |                       | egyetlen pisztollyal; szállás, kristálytárna, elöntött szint; mindent egyesével tanít meg       |
| 1-2. A dinamóház   | 2 áramfejlesztő       | bombaláda, kar és rács, leszakítható teher                                                      |
| 1-3. A kristálytárna | 3 pecsét            | meglőhető kristályok, sugárhidak és -kapuk                                                      |
| 2-1. A salakcsatorna | 3 pecsét            | időzárak: futni kell, mielőtt visszacsapódnak                                                   |
| 2-2. A láncüzem    | 3 áramfejlesztő       | három gép, három módszer: hordó, teher, bomba                                                   |
| 2-3. Az olvasztó   |                       | láncműhely, pörölyök, hengerek egy felvonó körül; fölül a Kohómester, az övé lesz a puska       |
| 3-1. A cölöpfalu   | minden rab            | kulcsról kulcsra, vízen és cölöpökön át                                                         |
| 3-2. A vízmű       | 3 pecsét              | kristályok és időzár a víz fölött                                                               |
| 3-3. A láp         |                       | útvesztő három kulccsal, a víz alatt lápi rémekkel; a fenekén a Lápanya                         |
| 4-1. A függőhidak  | 3 pecsét              | három szín hídjai, a kapcsolók a túlparton                                                      |
| 4-2. A kőbánya     | 3 áramfejlesztő       | hordólánc alacsony résben, leszakadó teher, bomba                                               |
| 4-3. A kanyon      |                       | szurdok, kialudt hidakkal és felvonókkal; itt van a gépfegyver; a tetején a Skorpiókirálynő     |
| 5-1. A jégbarlangok | 3 pecsét             | időzárak a hórémek között                                                                       |
| 5-2. Az őrtorony   | minden rab            | kulcsok, és egy perem, ahová csak lebegtetővel lehet feljutni                                   |
| 5-3. A hágó        |                       | két út a hegyre, a kapcsolóik egymás oldalán vannak; a közepén a Jégszarvú                      |
| 6-1. A börtönudvar | minden rab            | három kulcs és egy kar, sorrendben                                                              |
| 6-2. A gépterem    | 3 áramfejlesztő       | minden trükk egyszerre                                                                          |
| 6-3. A Vaskorona   |                       | a Felvigyázó fellegvára: börtön, vadaskert, fegyvertár, kincstár, két torony; fölül a trónterem |

### Feladatok

Ahol a pályának feladata van, a kijárat addig zárva, amíg nincs kész. A számláló a képernyő tetején látszik, a hátralévő dolgok a térképen is rajta vannak.

- **Pecsét:** elég rálépni.
- **Áramfejlesztő:** a golyó nem fogja; bomba, felrobbanó olajoshordó vagy rászakadó teher teszi tönkre.
- **Minden rab:** egy sem maradhat láncon.
- **Kapcsolókristály:** meglőve átváltja a saját színét. Ha alacsony rés mögött ül, guggolva kell lőni.
- **Időzár:** meghúzva nyolc másodpercre váltja át a saját színét, aztán magától visszacsapódik.

A játék a pályák elején és minden lámpásnál ment, a **Folytatás** az utolsó lámpáshoz visz vissza.

A nagy pályákon az utak visszatérnek: egy kulcs vagy kapcsoló sokszor egy régebbi ajtót, rövidítést nyit.

## Irányítás

A billentyűk a menüben, az **Irányítás** lapon vannak, és ugyanott át is állíthatók. A szövegekben `{hook}`, `{melee}`… áll a billentyű helyén, így mindig az látszik, amit a játékos beállított. Ha kontroller van csatlakoztatva, ugyanott annak a gombjai látszanak; a menü is kezelhető vele.

A **Tab** (kontrolleren a Select) a térképet nyitja ki. Csak az a terem van rajta, ahol Korom már járt; ahová még vezet út, azt nyíl jelzi. Rajta maradnak a leláncolt rabok, a zárt ajtók, a kapcsolók, a lámpások és az otthagyott tárgyak.

## Konzol, csalókódok

Az 1-estől balra lévő billentyű (magyar kiosztáson a **0**) nyitja és zárja, vagy a Beállítások lap **Konzol, csalókódok** sora. Amíg nyitva van, a játék áll. Az ékezet és a nagybetű nem számít, a Tab kiegészíti a kódot, a ↑ előhozza a korábbiakat. A `kódok` mindet felsorolja, az `állapot` megmutatja, mi van bekapcsolva, a `ki` mindent kikapcsol, az `fps` a képkockákat számolja.

| Kód               | Más néven                 | Mit tesz                                         |
| ----------------- | ------------------------- | ------------------------------------------------ |
| `halhatatlan`     | `god`, `iddqd`            | semmi nem sebez, a tüskék közül is visszakerülsz |
| `lőszer`          | `ammo`                    | nem fogy a lőszered, sem a táskád                |
| `együtés`         | `onehit`                  | minden találatod halálos                         |
| `villám`          | `fast`                    | jóval gyorsabban futsz                           |
| `rugó`            | `jump`                    | nagyobbat ugrasz                                 |
| `szellem`         | `noclip`, `idclip`, `fly` | repülsz, a falakon is át                         |
| `láthatatlan`     | `notarget`                | az ellenfelek nem vesznek észre                  |
| `lassítás`        | `slowmo`                  | a világ lassú, te nem                            |
| `nagyfej`         | `bighead`                 | mindenkinek óriási a feje                        |
| `minden`          | `idkfa`, `all`            | fegyverek, tárgyak, kulcsok, teljes életerő      |
| `fegyverek`       | `idfa`, `guns`            | minden fegyver, a legjobb fokozaton              |
| `tárgyak`         | `items`                   | tele táska                                       |
| `kulcsok`         | `keys`                    | kulcs a pálya összes zárt ajtajához              |
| `gyógyít`         | `heal`                    | teljes életerő                                   |
| `leterít`         | `kill`                    | a terem összes ellenfele elesik                  |
| `szabadít`        | `free`                    | a pálya összes rabja megszabadul                 |
| `lendület [szám]` | `streak`                  | ekkora lendület, alapból 8                       |
| `térkép`          | `map`, `iddt`             | minden terem rajta van a térképen                |
| `főnök`           | `boss`                    | a pálya főnökéhez visz                           |
| `kijárat`         | `exit`                    | a kijárathoz visz                                |
| `nyer`            | `win`                     | a pálya vége, azonnal                            |
| `pálya <1–18>`    | `level`, `idclev`         | arra a pályára visz                              |
| `mélység <szám>`  | `depth`                   | Végtelen Akna, ettől a mélységtől                |

**A csalás nem rontja el a mentést.** Az első kódtól a játék nem ment, nem ír rekordot, és a fogáskönyv, a játéknapló sem számol; a kijelzőn ezt a „csalás” felirat jelzi. A főmenü minden kódot kikapcsol, és onnan az folytatódik, ami a csalás előtt volt. A `nagyfej` csak tréfa, az nem számít csalásnak.

## Harc

- **Lopakodás:** a futó lépteket a közeli őrök meghallják. Aki sétálva (F) vagy guggolva kerül egy gyanútlan ellenfél mögé, puskatussal (V) egyetlen ütéssel, csendben leszámolhat vele.
- **Kitérés az utolsó pillanatban:** mielőtt valaki lő vagy lecsap, megvillan a keze ügyében. Aki ekkor gurul el (↓ + ← →), annak lelassul körülötte a világ, ő viszont nem, és a következő találata kétszeres.
- **Változatos fogások:** amelyik leterítési mód a mostani lendületben még nem volt, az kettőt ér. Rúgd a falnak az egyiket, robbantsd fel a másikat, a harmadikat lövesd le a társával. A menü **Fogások** lapja mutatja, melyik hányszor sikerült már. Ahogy nő a sorozat, a zene is egyre erősebben dobol.
- **Láncos kampó (B):** az előtte álló ellenfelet magához rántja, az elszédül (a páncélost csak megtántorítja). Ha nincs kit, átlendül vele a szakadék vagy a verem fölött, vagy fel egy emelettel magasabb peremre. Ahová sugárhíd való, ott nem visz át.
- **Rúgás (V a szédülő ellenfélen):** elrepül. A szakadék és a tüske megöli, a falnak csapódva sebződik, a társát elsodorja, a hordót begyújtja.
- **Közelről** a puska nagyobbat üt, hátralöki és elszédíti az ellenfelet.
- **Olajoshordó:** az első golyótól kigyullad, és bő egy másodperc múlva robban; a másodiktól azonnal. Elviszi, aki mellette áll, áttöri a repedt falat, és a közeli hordót is begyújtja. Az őrök az égő hordó elől elszaladnak, és abba, amelyik mellettük áll, nem lőnek bele.
- **Láda:** lövésre, ütésre széttörik. Addig megfogja a golyót, tehát fedezék. Néha elemózsia van benne: egy életerőt ad.
- **Függő teher:** ha ellövöd a láncát, lezuhan arra, aki alatta áll. A Kohómester, a Jégszarvú és a Felvigyázó csarnokában is lóg kettő.
- **Ha Korom elesik,** lövésre, használatra vagy ugrásra azonnal folytatódik a játék a lámpástól.

## Végtelen Akna

A főmenüből indul, a történettől függetlenül. Minden mélység más, véletlenül összerakott pálya, egyre több és erősebb ellenféllel. A kijáratnál három képesség közül egyet választhatsz, az életerőd és a felszerelésed megmarad. Ha elesel, a menetnek vége; a legjobb mélység és pontszám a böngészőben marad. A történet mentéséhez nem nyúl.

## Értékelés, életerő

Minden pálya végén kiderül, hány rabot szabadítottál ki, hány titkos helyet találtál meg, hányszor estél el, és mennyi ideig tartott. Az időért nem jár pont, a többiből áll össze a fokozat: Salak, Vas, Acél vagy Arany. Aki rabot vagy túlélőt lő le, pontot veszít. A legjobb eredmény a **Pályák** lapon látszik.

Az összesen 15., 35., 60. és 90. kiszabadított ember után Korom egy-egy életerővel többet bír.

## Ellenfelek

| Ellenfél          | Mire figyelj                                                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Őr                | Ha célba veszed, a falhoz lapul, és onnan lő vissza. Várd ki a sorozatát.                                                    |
| Páncélos          | Lassú, sokat bír, bombát is dob.                                                                                             |
| Hajcsár           | Korbáccsal messzebbre elér, mint gondolnád. Amíg nem vesz észre, a dolgozó rabokat veri.                                     |
| Véreb             | Nekifut és ráugrik Koromra. Gurulj el előle, vagy várd be egy lövéssel.                                                      |
| Falrém            | A hátsó falban lakik. Ahol parázslik a kő, ott csap ki; csak akkor sebezhető, amikor kint van.                               |
| Vakféreg          | Nem lát, de megérzi a lépéseidet, és rád ront.                                                                               |
| Lápi rém          | A mocsárvízben lapul, csak a csalija világít. Amíg a víz alatt van, nem sebezhető; miután lecsapott, egy darabig kint marad. |
| Skorpió           | Elölről a páncélja mindent felfog. Lassan fordul: kerülj mögé, vagy várd meg, amíg csap.                                     |
| Hórém             | Bömböl, aztán rohan. Ha a falnak ütközik, elszédül. Messziről jeget hajít.                                                   |
| A Kohómester      | Lő, és izzó salakot dob. Puskája van.                                                                                        |
| A Lápanya         | Mérget köp, féregeket hív. Csak akkor sebezhető, amikor kiemelkedik.                                                         |
| A Skorpiókirálynő | Mérget hajít, és hívja a kicsinyeit.                                                                                         |
| A Jégszarvú       | Ha a falnak rohan, jégcsapok szakadnak a mennyezetről.                                                                       |
| A Felvigyázó      | Kétszer kell vele megküzdeni, összesen három szakaszban ([lásd lent](#a-felvigyázó)).                                        |

Aki eltalálta Koromot, ki is neveti. Az ellenfelek golyója a saját társaikat és a rabokat is eltalálja: aki közéjük áll, egymásra lövetheti őket. Amíg egy pályán főnök él, a kijárat zárva.

### A Felvigyázó

1. **A nagycsarnokban** pajzs mögül lő. A pajzsa elölről mindent felfog; ütéssel lehet leengedtetni. Ha elég sebet kapott, füstbe burkolózik, és elmenekül.
2. **A trónteremben** rohamozik, és férget hív. Gurulj át alatta: ha a falnak ütközik, elszédül, és addig nem védi semmi.
3. **Elhajítja a pajzsát**, ami a falról visszapattan: guggolj le előle, visszafelé is. Utána pajzs nélkül, hosszabb sorozatokkal harcol, hármasával dobja a bombát, és őrt hív.

Az életcsíkján két vonás jelzi, hol vált szakaszt. Ha Korom a trónteremben elesik, onnan a második szakasszal kezdődik újra.

## Nehézség

Új játék előtt választható, és a Beállítások között játék közben is átállítható.

| Fokozat | Mi változik                                                                                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Könnyű  | Az ellenfelek kevesebb lövést bírnak, lassabban céloznak, ritkábban bújnak el. Minden seb fele akkora, a gyógyital többet ad.             |
| Közepes | A `characters.json` számai, változtatás nélkül.                                                                                           |
| Nehéz   | Az ellenfelek és a főnökök többet bírnak, gyorsabbak, és többször húzódnak fedezékbe. Minden seb másfélszeres, a gyógyital kevesebbet ad. |

A szorzók a `content/difficulty.js` fájlban vannak.

## Rabok és túlélők

A rabokat az **E** oldja el. Van, aki a fal mellett térdel láncra verve, és van, akit dolgoztatnak: a helyszínhez illően érct fejt, vasat önt, kovácsol, tőzeget ás, követ tör vagy fát hasít. Őket a hajcsár és az őrök verik, a láncon térdelőket nem bántják. A kiszabadított rab feltápászkodik, és Koromtól elfelé elszalad. Akinek csákány vagy pöröly volt a kezében, és repedt falat lát a közelben, előbb ledönti: az első pályán a kar melletti bányász így nyit rövidebb utat. Az öntő, ha hajcsár van a közelében, a teli kanállal ráront, és leforrázza az olvadt vassal. A szabad túlélőkkel ugyanígy lehet beszélni: tanácsot adnak, és mindegyik ad egy tárgyat.

Korom golyója őket is megöli. Ennek ára van: a túlélők félnek tőle, és nem adnak semmit, amíg minden halottért három rabot ki nem szabadít. A játék vége is más, ha volt áldozat.

## Képes történet

A pályák előtt és a játék végén rövid képsor megy. Kattintásra, Enterre vagy szóközre a következő kép jön, Esc-re az egész átugorható. Melyik pálya előtt melyik, azt a pályafájl `story` mezője mondja meg; a szövegek a `content/story/index.js` fájlban vannak.

A képeket a játék motorja rajzolja a saját modelljeiből. Ha egy modell megváltozik, a képek újra elkészíthetők: `npm start`, majd http://localhost:8080/tools/story/; a kész képre kattintva letöltöd, és a `content/story/` mappába teszed. A jelenetek (ki hol áll, milyen fényben) a `tools/story/scenes.js` fájlban vannak.

## Éles kép

A Beállítások között kapcsolható, alapból be van kapcsolva: a kép mindig legalább a kijelző felbontásában készül. Ha a játék akadozik, kapcsold ki: akkor a gép sebességéhez igazítja a felbontást, ami elmosódott, pixeles képet is adhat.

## Retró mód

A menüben, a Beállítások között kapcsolható: nagy képpontok, 48 szín, másodpercenként 15 kép. A játék sebessége és az irányítás ugyanaz marad.

## Sugarak és titkos helyek

- **Sugárhíd:** a szakadék két szélén lévő fejek között ég, és csak addig tart meg bárkit, amíg ég. A vele egyszínű kapcsoló (E) gyújtja meg és oltja ki, akár egy ellenfél alatt.
- **Sugárkapu:** elzárja az utat, és a lövést is felfogja. Ugyanígy a saját színű kapcsolója oltja ki.
- **Vízesés:** némelyik mögött járat van. Állj elé, és nyomd meg a ↑ gombot (vagy az E-t). Tizenkét titkos kamra van a hat nagy pályán, nyolcban egy-egy rab is vár.

## Tárgyak

A **Q** a kiválasztott tárgyat használja; váltani az **R**, az **1–4** gombbal vagy a tárgysávra kattintva lehet.

| Tárgy      | Mit tud                                                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| Bomba      | Eldobja. Áttöri a repedt falat.                                                                                   |
| Gyógyital  | Visszaad 3 életerőt (könnyű fokozaton 4-et, nehezen 2-t). Ivás közben Korom védtelen.                             |
| Lebegtető  | Letehető, egyszemélyes felvonó: ↑ és ↓ mozgatja, E felveszi.                                                      |
| Siklóbomba | A padló fölött egyenesen siklik, szakadékon is átjut, és a repedt falat a túlsó oldalon is áttöri.                |
| Vasdongó   | Repülő bomba: a nyilak vezetik, Q-ra, ellenfélhez érve vagy 9 másodperc után robban. Addig Korom egy helyben áll. |

A táska tartalma pályáról pályára megmarad, a letett lebegtető viszont ott marad a pályán.

## Fegyverek

Korom egy pisztollyal indul. A puskát a második pálya végén a Kohómestertől szerzi meg, a szegecselőt a lápon, a gépfegyvert a kanyonban, a lángszórót a hágón. Váltás: **T**, vagy kattintás a fegyver képére.

| Fegyver           | Mit tud                                                                                                        | Lőszer                           |
| ----------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Pisztoly          | Gyenge, de gyors, és futás közben is lő. Egy őrnek nyolc lövés kell belőle.                                    | nem fogy                         |
| Lefűrészelt puska | Lassú, de nagyot üt. Alkatrésszel kétszer fejleszthető.                                                        | nem fogy                         |
| Gépfegyver        | Nyomva tartva sorozatot lő.                                                                                    | 40 lövés egy tár, legfeljebb 120 |
| Szegecselő        | Három emberen is átmegy, pajzson is, és a falhoz szögezi, akit megöl.                                          | 10 szegecs, legfeljebb 30        |
| Lángszóró         | Rövidre lő. Aki ég, fejvesztve rohan, és a társát, a ládát, a hordót is meggyújtja. A rabokat a láng elkerüli. | 70 lobbanás, legfeljebb 210      |

Egy lőszeres doboz mindegyik fegyverbe tesz egy tárnyit, amelyik nála van, és fogy a lőszere.

A **V** (vagy H) puskatussal üt. Az ütés a fedezékbe húzódott ellenfelet is eléri, hátralöki és elszédíti; hátulról kétszeres a sebzése, akárcsak a golyónak. Aki még ép, az egy golyóba sosem hal bele; ütésbe csak akkor, ha hátulról éri, és nem vette észre Koromot. A Felvigyázó nem szédül el, de leengedi tőle a pajzsát. Ha az ellenfél már testközelben van, a tűz gomb is ütést ad. A rabokat az ütés nem bántja.

A számok (sebzés, tűzgyorsaság, tár, az ütés ereje) az adatlapon vannak. A fegyverek és a lőszer pályáról pályára megmaradnak.

## A szereplők adatlapja

A `content/characters/characters.json` számait a játék induláskor olvassa be: írd át, mentsd el, és töltsd újra az oldalt. A mezők magyarázata a mellette lévő `characters.schema.json` fájlban van; a VS Code ez alapján alá is húzza a hibás értéket. Ha elgépelés miatt nem olvasható, vagy hiányzik belőle egy szereplő vagy fegyver, a játék nem indul el, és a címlapon kiírja, mi a baj. Egy-egy hiányzó mezőnél a böngésző konzolja segít.

**Hat a játékra:**

- `body`, `movement`: életerő, találati doboz, sebességek
- `attacks` és `weapons`: sebzés, tűzgyorsaság, sorozat, bomba, ütés, harapás
- `defense`, `ai`, `interaction`: védekezés, az ellenfelek időzítései, kitérése és kegyetlenkedése, a rab kiszabadítása
- `voice`: amit az ellenfelek, a rabok és a túlélők bekiabálnak
- `model`: `scale`, `yaw`, és a `cloth` pontjai, hossza, színe
- `animations` (a fájl elején): `blend`

**Csak leírás, átírva nem történik semmi:**

- a nevek és leírások, a `look` a színekkel együtt, a `faction`, `mapCode`, `onDeath`
- a `mesh`, `skeleton`, `attachments`, a mozdulatok `loop` értéke, és a szereplőnkénti `animations` lista
- ami az adott szereplőnél nem értelmezhető: az ellenfelek `roll` és `backwards` mezője, Korom `burst` értéke és pajzsa, a rab védekezése, a féreg fedezéke, pajzsa, `hearsShots`, `alert` és `forget` mezője

Új szereplőt nem elég ide felvenni, ahhoz kód is kell. A guggolás sebessége és az esés sebzése a `src/game/player.js` fájlban maradt.

## Jó tudni

- Induláskor csak az első pálya modelljei töltődnek le, a többi pályaváltáskor. Hogy melyik pályához mi kell, azt a játék magától kiszámolja a térképből és a díszletből.
- A játék állapota egyetlen objektum: `game` a `src/core/state.js` fájlban.
- A böngésző konzoljában a `hamu` objektummal lehet kísérletezni, például `hamu.begin(2)` a harmadik pályára, a lápba ugrik.
