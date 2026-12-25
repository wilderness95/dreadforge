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

## Mihez hol nyúlj

A **`content/`** az, ami a játékban van. Az **`src/`** az, ahogyan működik.

| Mit szeretnél?                                                        | Hol?                                                                                   |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Pályát építeni, átírni, sorrendbe tenni                               | `npm run editor` ([leírás](editor/README.md))                                          |
| Ugyanezt kézzel, szövegként                                           | `content/levels/` ([jelmagyarázat](content/levels/README.md))                          |
| A rabok mondatait, pálya nevét, bevezetőjét átírni                    | `content/levels/01-akna.js` és társai                                                  |
| A túlélők párbeszédeit, ajándékait                                    | a pályafájl `survivors` mezője ([leírás](content/levels/README.md#a-túlélők))          |
| A túlélők külsejét, az adható ajándékokat                             | `content/characters/survivors.js`                                                      |
| A képes történet szövegét, sorrendjét, kameramozgását                 | `content/story/index.js`                                                               |
| A történet képeit újrarendezni                                        | `tools/story/scenes.js` ([lásd lent](#képes-történet))                                 |
| Pályastílust (kőzet, táj, fények, időjárás, díszek) átírni, hozzáadni | `content/themes/` ([leírás](content/themes/README.md))                                 |
| Sugárhidak, sugárkapuk színét, jelét                                  | `content/levels/beams.js`, a működésük: `src/game/beams.js`                            |
| Mi történjen a vízesés mögött                                         | `src/game/passage.js`                                                                  |
| Tárgyak számait: mennyi fér a táskába, mennyit gyógyít, meddig repül  | `content/items/index.js`                                                               |
| Egy tárgy működését                                                   | `src/game/inventory.js`, a Vasdongóét: `src/game/drone.js`                             |
| Modellt cserélni vagy hozzáadni                                       | `content/models/` ([leírás](content/models/README.md))                                 |
| Bármelyik modell külsejét módosítani                                  | `tools/sculpt/`, utána `npm run models` ([leírás](content/models/README.md))           |
| Hogyan tartsa Korom a fegyvert                                        | `content/models/weapons/holds.js`                                                      |
| Fegyverek nevét, leírását, ikonját, térképjelét                       | `content/items/weapons.js`                                                             |
| Fegyverek felvételét, váltását, lőszerét                              | `src/game/guns.js`                                                                     |
| Mozdulatot javítani                                                   | `content/animations/clips.js`, a gurulás: `roll.js`                                    |
| Hangeffektet módosítani                                               | `content/sounds/effects.js`                                                            |
| Zenét módosítani                                                      | `content/sounds/songs/`                                                                |
| Falragaszt, városképet, távoli tájat módosítani                       | `content/textures/`                                                                    |
| Szabadon elhelyezhető díszek listája                                  | `content/levels/props.js`                                                              |
| A térkép jelei: mi micsoda, mit foglal el                             | `content/levels/elements.js`, a világba: `src/world/build.js`                          |
| Hogy hol milyen díszletet szórjon szét a gép                          | a stílus `decorate` része: `content/themes/`, a közös rész: `src/render/room/decor.js` |
| **Szereplők számait**: életerő, sebesség, sebzés, időzítés, méret     | `content/characters/characters.json` ([lásd lent](#a-szereplők-adatlapja))             |
| Korom irányításának működését                                         | `src/game/player.js`                                                                   |
| Az ellenfelek viselkedésének menetét                                  | `src/game/enemies/`, fajtánként egy fájl                                               |
| Az ellenfelek gúnyolódását, a rabok és túlélők felkiáltásait          | az adatlap `voice` mezői: `content/characters/characters.json`                         |
| Mi legyen, ha Korom rabot vagy túlélőt lő le                          | `src/game/combat.js`, a párbeszédben: `src/game/talk.js`                               |
| A találat és a robbanás szabályait                                    | `src/game/combat.js`                                                                   |
| Mi történjen az E gombra                                              | `src/game/interactions.js`                                                             |
| Billentyűket                                                          | `src/ui/input.js`                                                                      |
| Betöltőcsíkot                                                         | `src/ui/loading.js`, a menete: `src/render/boot.js`                                    |
| Melyik pályához mely modellek töltődjenek le                          | `src/render/level-models.js`                                                           |
| Menüpontokat, a menü oldalait                                         | `src/ui/pages.js`                                                                      |
| Feliratokat, állapotsávot, kinézetet                                  | `index.html`, `styles/`, `src/ui/`                                                     |
| A retró mód színeit, képpontjainak méretét                            | `src/render/shaders/retro.js`                                                          |
| Fényt, árnyékot, képhatásokat                                         | `src/render/passes.js`, `src/render/shaders/`                                          |
| Felületek mintáját (bőr, farmer, acél…)                               | `src/render/shaders/mesh.js`                                                           |
| Képélességet, a géphez igazodó felbontást                             | `src/render/quality.js`                                                                |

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
  sounds/           hangeffektek, zenék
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
tools/sculpt/     ebből készül minden modell
tools/story/      ebből készülnek a történet képei
```

## Ellenfelek

| Ellenfél     | Mire figyelj                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------------- |
| Őr           | Ha célba veszed, a falhoz lapul, és onnan lő vissza. Várd ki a sorozatát.                      |
| Páncélos     | Lassú, sokat bír, bombát is dob.                                                               |
| Hajcsár      | Korbáccsal messzebbre elér, mint gondolnád. Amíg nem vesz észre, a rabokat veri.               |
| Véreb        | Nekifut és ráugrik Koromra. Gurulj el előle, vagy várd be egy lövéssel.                        |
| Falrém       | A hátsó falban lakik. Ahol parázslik a kő, ott csap ki; csak akkor sebezhető, amikor kint van. |
| Vakféreg     | Nem lát, de megérzi a lépéseidet, és rád ront.                                                 |
| A Felvigyázó | Pajzsa megfogja a lövést; ütéssel lehet leengedtetni.                                          |

Aki eltalálta Koromot, ki is neveti.

## Rabok és túlélők

A leláncolt rabokat az **E** oldja el. A szabad túlélőkkel ugyanígy lehet beszélni: tanácsot adnak, és mindegyik ad egy tárgyat.

Korom golyója őket is megöli. Ennek ára van: a túlélők félnek tőle, és nem adnak semmit, amíg minden halottért három rabot ki nem szabadít. A játék vége is más, ha volt áldozat.

## Képes történet

A pályák előtt és a játék végén rövid képsor megy. Kattintásra, Enterre vagy szóközre a következő kép jön, Esc-re az egész átugorható. Melyik pálya előtt melyik, azt a pályafájl `story` mezője mondja meg; a szövegek a `content/story/index.js` fájlban vannak.

A képeket a játék motorja rajzolja a saját modelljeiből. Ha egy modell megváltozik, a képek újra elkészíthetők: `npm start`, majd http://localhost:8080/tools/story/; a kész képre kattintva letöltöd, és a `content/story/` mappába teszed. A jelenetek (ki hol áll, milyen fényben) a `tools/story/scenes.js` fájlban vannak.

## Retró mód

A menüben, a Beállítások között kapcsolható: nagy képpontok, 48 szín, másodpercenként 15 kép. A játék sebessége és az irányítás ugyanaz marad.

## Sugarak és titkos helyek

- **Sugárhíd:** a szakadék két szélén lévő fejek között ég, és csak addig tart meg bárkit, amíg ég. A vele egyszínű kapcsoló (E) gyújtja meg és oltja ki, akár egy ellenfél alatt.
- **Sugárkapu:** elzárja az utat, és a lövést is felfogja. Ugyanígy a saját színű kapcsolója oltja ki.
- **Vízesés:** némelyik mögött járat van. Állj elé, és nyomd meg a ↑ gombot (vagy az E-t). Öt titkos kamra van a három pályán, háromban egy-egy rab is vár.

## Tárgyak

A **Q** a kiválasztott tárgyat használja; váltani az **R**, az **1–4** gombbal vagy a tárgysávra kattintva lehet.

| Tárgy     | Mit tud                                                                                                           |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| Bomba     | Eldobja. Áttöri a repedt falat.                                                                                   |
| Gyógyital | Visszaad 3 életerőt. Ivás közben Korom védtelen.                                                                  |
| Lebegtető | Letehető, egyszemélyes felvonó: ↑ és ↓ mozgatja, E felveszi.                                                      |
| Vasdongó  | Repülő bomba: a nyilak vezetik, Q-ra, ellenfélhez érve vagy 9 másodperc után robban. Addig Korom egy helyben áll. |

A táska tartalma pályáról pályára megmarad, a letett lebegtető viszont ott marad a pályán.

## Fegyverek

Korom a puskával indul, a többit a pályán találja meg. Váltás: **T**, vagy kattintás a fegyver képére.

| Fegyver           | Mit tud                                                         | Lőszer                                          |
| ----------------- | --------------------------------------------------------------- | ----------------------------------------------- |
| Lefűrészelt puska | Lassú, de nagyot üt.                                            | nem fogy                                        |
| Pisztoly          | Fele akkorát sebez, kétszer olyan gyors, és futás közben is lő. | nem fogy                                        |
| Gépfegyver        | Nyomva tartva sorozatot lő.                                     | 40 lövés egy fegyver vagy doboz, legfeljebb 120 |

A **V** (vagy H) puskatussal üt. Az ütés a fedezékbe húzódott ellenfelet is eléri, hátralöki és elszédíti; ha hátulról éri az őrt, egy ütés elég. A Felvigyázó nem szédül el, de leengedi tőle a pajzsát. Ha az ellenfél már testközelben van, a tűz gomb is ütést ad. A rabokat az ütés nem bántja.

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
- A böngésző konzoljában a `hamu` objektummal lehet kísérletezni, például `hamu.begin(2)` a harmadik pályára ugrik.
