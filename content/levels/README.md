# Pályák

Egy fájl egy pálya. A sorrendet az `index.js` adja meg.

A legkényelmesebb a pályaszerkesztő (`npm run editor`, [leírás](../../editor/README.md)); ugyanezeket a fájlokat olvassa és írja. Ami itt következik, a kézi szerkesztéshez kell. A jelek jegyzéke az `elements.js`.

## A térkép

Minden terem 16 karakter széles és 9 sor magas. A termeket egymás mellett szóköz, egymás alatt üres sor választja el; ezek csak az olvashatóságot szolgálják. A termek száma szabad, de a pálya legyen téglalap alakú.

| Jel | Szerkezet, út                                 | Jel | Szereplő                           |
| --- | --------------------------------------------- | --- | ---------------------------------- |
| `#` | kő                                            | `P` | Korom kezdőhelye (pontosan egy)    |
| `.` | üres                                          | `M` | láncon térdelő rab                 |
| `^` | tüske                                         | `N` | szabad túlélő, lehet vele beszélni |
| `w` | mocsárvíz, a padló sorában; lassít            | `G` | őr                                 |
| `X` | kijárat                                       | `H` | páncélos                           |
| `S` | lámpás (mentés)                               | `J` | hajcsár, a dolgozókat veri         |
| `E` | felvonó, két csempe széles, a jel a bal széle | `Y` | véreb, hosszú, sík padlóra való    |
| `1` | kar                                           | `C` | vakféreg                           |
| `6` | rács, bármelyik kar nyitja                    | `F` | falrém, a hátsó falból tör ki      |
| `W` | repedt fal, bomba áttöri                      | `b` | lápi rém, mocsárvíz fölé           |
| `V` | vízesés, amely mögé be lehet menni            | `q` | skorpió                            |
| `v` | a párja, a titkos kamrában                    | `h` | hórém                              |
| `m` | dolgozó rab                                   |     |                                    |

| Jel | Tárgy                                          | Jel | Főnök                                         |
| --- | ---------------------------------------------- | --- | --------------------------------------------- |
| `+` | gyógyital                                      | `5` | a Kohómester; ha elesett, a puskája ott marad |
| `B` | bombaláda                                      | `7` | a Lápanya, mocsárvíz fölé                     |
| `L` | lebegtető                                      | `8` | a Skorpiókirálynő                             |
| `R` | Vasdongó, a távirányítós bomba                 | `9` | a Jégszarvú                                   |
| `Z` | siklóbomba                                     | `O` | a Felvigyázó                                  |
| `I` | lefűrészelt puska; ha már van, nem jelenik meg | `o` | a Felvigyázó, aki megsebezve elmenekül        |
| `T` | gépfegyver, 40 lövéssel                        |     |                                               |
| `r` | szegecselő, 10 szegeccsel                      |     |                                               |
| `f` | lángszóró, 70 lobbanással                      |     |                                               |
| `A` | lőszer: egy tárnyi minden fogyó fegyverbe      |     |                                               |
| `*` | fegyveralkatrész: egy fokozattal jobb puska    |     |                                               |

Amíg egy pályán főnök él, a kijárat zárva. Az `o` nem számít főnöknek: ő csak megfutamodik, ezért legyen a pályán `O` is, ahol újra lehet vele találkozni.

| Jel | Robban, törik, zuhan                                          |
| --- | ------------------------------------------------------------- |
| `0` | olajoshordó                                                   |
| `l` | láda (kis L)                                                  |
| `t` | függő teher; a mennyezet alatti csempére, nem a padlóra kerül |

| Jel | Feladat (amíg nincs kész, a kijárat zárva)        |
| --- | ------------------------------------------------- |
| `p` | pecsét; rá kell lépni                             |
| `g` | áramfejlesztő; bomba, hordó vagy teher viszi el   |

Kulcsok és ajtók. Egy kulcs egyetlen, ugyanolyan színű ajtót nyit, és el is fogy:

| Szín  | Kulcs | Ajtó |
| ----- | ----- | ---- |
| réz   | `K`   | `D`  |
| jáde  | `k`   | `d`  |
| rubin | `u`   | `U`  |

Sugarak, színenként öt jellel:

| Szín | Kapcsoló | Kristály | Időzár | Sugárhíd | Sugárkapu |
| ---- | -------- | -------- | ------ | -------- | --------- |
| kék  | `2`      | `x`      | `i`    | `=`      | `\|`      |
| lila | `3`      | `y`      | `j`    | `~`      | `!`       |
| zöld | `4`      | `z`      | `n`    | `-`      | `:`       |

A kristályt meg kell lőni, az időzár meghúzva `BEAM_TIME` másodpercre vált (`beams.js`).

A felvehető dolgok alatt legyen padló, különben a levegőben lebegnek.

A padlók minden terem 3., 6. és 9. sorában legyenek: a mászás, a felvonó és a díszlet erre a három szintre épül.

Az ajtó, a rács, a repedt fal és a sugárkapu két csempe magas; a jelet az alsó csempére tedd.

## Sugárhidak, sugárkapuk

Egy kapcsoló a saját színének minden hídját és kapuját átváltja az egész pályán, akárhányszor. A pálya elején a hidak nem égnek, a kapuk igen. A színek és a jelek a `beams.js` fájlban vannak.

- **A híd** a padló sorába kerül, annyi jellel, ahány csempe széles. Legalább hat csempe legyen: ennél keskenyebb rést Korom híd nélkül is átugrik. Alá mély akna kell, az alján tüskével; ha csak egy lenti folyosó van alatta, onnan a túlsó oldalon fel lehet mászni.
- **A kristály** a golyó útjában legyen, ugyanazon a képernyőn, mint ahonnan lőni kell. Ha azt akarod, hogy csak guggolva lehessen eltalálni, tegyél elé egy követ a fejmagasságú sorba.
- **Az időzár** mögé ne tegyél olyan zárt zugot, ahonnan a lejárta után nem lehet kijönni.
- **A kapu** a lövést is felfogja. Aki alatt a híd kialszik, lezuhan; akin a kapu kigyullad, elég. Ez az ellenfelekre is igaz.
- Korom az újraéledéskor azt a kapcsolóállást kapja vissza, amellyel a lámpáshoz ért.

## Vízesések, titkos kamrák

A `V` vízesés mögé a ↑ vagy az E gombbal lehet besétálni; a hozzá tartozó `v`-nél lép ki Korom. Az első `V` az első `v`-hez vezet, a második a másodikhoz (soronként, balról jobbra olvasva), ezért ugyanannyi legyen belőlük.

- Két csempe széles, a jel a bal széle. A víz a fölötte lévő első kőtől folyik le.
- A kamra legyen zárt üreg, lehetőleg másik teremben. Ott a díszlet magától kristályokra vált.
- Aki pár pillanatra megáll a víz előtt, „huzatot érez”. A végén a játék kiírja, hány titkos helyet talált meg.
- Nem fogy hozzá semmi, ezért rab is lehet benne. Kulcsot, kart, kapcsolót mégse tegyél oda: aki nem találja meg, elakadna.

## Rejtett kamrák

- **Csak lebegtetővel elérhető:** a kamra pereme két szinttel a padló fölött legyen, és a köztes szinten legalább három csempe széles lyuk nyíljon, közepén a perem melletti oszloppal. Keskenyebb lyuknál Korom magától is felmászik. Minta: `01-akna.js`, a kristálytárna vízesése fölött.
- **Csak Vasdongóval nyitható:** a repedt fal (`W`) közvetlenül a perem szélén álljon, egy szinttel a padló fölött. Ott a dobott bomba nem éri el, és Korom sem tud felkapaszkodni, amíg a fal áll. Minta: `02-olvaszto.js`, a felvonó tetején.
- **Siklóbombával is nyitható:** ugyanilyen fal, vele szemben, egy magasságban egy másik perem, ahonnan a bomba átsiklik a rés fölött. Minta: `03-mocsar.js`, a harmadik teremsor jobb széle.

A tárgyak elfogyhatnak, ezért ami kell a továbbjutáshoz (kulcs, kar) vagy rab, ne kerüljön ilyen helyre.

## A túlélők

Minden `N` jelhez egy bejegyzés tartozik a `survivors` listában, ugyanabban a sorrendben, mint a raboknál: balról jobbra, felülről lefelé.

```js
survivors: [
  {
    name: 'Salak',
    look: 'miner', // vagy 'woman'
    lines: ['Első mondat.', 'Második mondat.'],
    gift: 'bomb', // elhagyható
    again: 'Ezt mondja, ha újra megszólítod.', // elhagyható
  },
],
```

A külsők és az ajándékok neve a `content/characters/survivors.js` fájlban van. Kulcsot csak akkor adjon túlélő, ha a térképen is van másik: a túlélő meghalhat, és akkor Korom elakadna.

## Hordó, láda, függő teher

A számaik a `breakables.js` fájlban vannak.

- **Olajoshordó:** oda való, ahol ellenfél jár el mellette. Rabtól, túlélőtől legalább három csempére álljon, különben a robbanás őt is megöli. A repedt falat is áttöri, ha mellette áll: így bomba nélkül is nyílik.
- **Láda:** megfogja a golyót, ezért fedezék is. Az utat nem zárja el. Hogy mi van benne, az a helyétől függ, ezért újrakezdés után is ugyanaz.
- **Függő teher:** csarnokba vagy a padló rése fölé való, ahol a lánca egy magasságban van egy peremmel: Korom onnan tudja ellőni. Alatta legyen, akire rászakad.

## Melyik ellenfélnek mekkora hely kell

- **Hajcsár:** dolgozó rab (`m`) legyen hét csempén belül, vele egy szinten, összefüggő padlón; a láncon térdelőket (`M`) nem veri.
- **Dolgozó rab:** a munkája a pálya stílusából adódik (`jobs.js`). Legalább az egyik oldalán maradjon üres, járható csempe a munkadarabnak.
- **Falbontó rab:** a bányában és a kanyonban a dolgozó (`m`) a vele egy szinten, legfeljebb nyolc csempére álló repedt falat (`W`) kiszabadítva ledönti, ha végig padlón oda tud érni. Bomba továbbra is áttöri.
- **Riadógong** (`Q`): ahhoz az őrhöz vagy páncéloshoz tedd, amelyik ugyanazon a szinten, egy termen belül, járható padlón eléri. Sugárkapu vagy rés ne legyen közöttük. Riadóra a szomszéd termek őrei éberek lesznek, és a gong szintjén előlép még egy őr, ha Koromtól elég messze van neki hely.
- **Visszavágó öntő:** az olvasztóban a dolgozó (`m`) a vele egy teremben és egy szinten, legfeljebb nyolc csempére álló hajcsárt (`J`) kiszabadítva leforrázza, ha végig padlón oda tud érni.
- **Véreb:** legalább öt-hat csempe sík padló kell neki, hogy nekifusson.
- **Falrém:** legyen mögötte fal. Rab vagy túlélő ne álljon közvetlenül mellette, mert könnyű véletlenül meglőni.
- **Lápi rém:** legalább öt csempe széles `w` alá; sosem hagyja el a tócsáját. Tegyél olyan tócsát is a pályára, amelyikben nem lakik senki.
- **Skorpió:** hosszú, sík padló, ahol Korom a háta mögé tud gurulni.
- **Hórém:** hosszú padló, a végén fallal: annak rohan neki, és elszédül.
- **Lápanya:** legalább nyolc csempe széles tócsa, fölötte öt csempe magas csarnok. **Skorpiókirálynő, Jégszarvú:** három csempe magasak; a Jégszarvúnak fal kell a két végén.
- **A Felvigyázó:** legalább tizenkét csempe széles, sík padló, a két végén fallal, mert annak rohan neki. Fölötte legyen néhány perem, ahová Korom a bombák elől fölmászhat.

## Nagy pálya

A láp (`03-mocsar.js`) és a Vaskorona (`06-vaskorona.js`) jó minta. Ami bevált:

- Legyen egy elágazó csarnok, ahová minden járat visszatalál, és egy túlélő, aki elmondja, merre mi van.
- Egy kulcs vagy kapcsoló egy régebben látott ajtót nyisson, ne a mellette lévőt.
- A kapcsoló nyisson rövidítést is visszafelé, hogy ne kelljen ugyanazon az úton visszamenni.
- Lámpás négy-öt termenként legyen, és mindig a főnök előtt.
- Minden szárnynak legyen saját arca. A Vaskoronában cellák, ketrecek, fegyverállványok, kincs áll a `props` listában; a gép a maradék helyet tölti ki, és a nagy díszek elől félreáll.

## Mezők

- `theme`: helyszín (stílus). 0 bánya, 1 olvasztó, 2 fellegvár, 3 mocsár, 4 kanyon, 5 havas hegység. Ettől függ a díszlet, a kőzet, a táj és a fény ([leírás](../themes/README.md)).
- `captiveLines`: a rabok mondatai (`M` és `m` együtt). A térképen balról jobbra, felülről lefelé haladva kapják meg őket; ha elfogynak, elölről kezdődnek.

Elhagyható mezők:

- `rescue`: `true`, ha a kijárat csak akkor nyílik, amikor egy rab sincs láncon.
- `was`: a pálya korábbi neve; a játéknapló a régi meneteket ez alapján találja meg.
- `props`: szabadon elhelyezett díszek, például `{ prop: 'torch', x: 200, y: 120 }`. Az `x`, `y` a pálya bal felső sarkától mért képpont, egy csempe 24. A díszek neve és további értékei a `props.js` fájlban vannak.
- A **Mélység** csoport díszei (óriás fogaskerekek, Vaskoloszus, léghajó…) nyílást vágnak a hátsó falba, és mögötte mozognak. Magától is kerül ilyen a termekbe; ha egyet kézzel leteszel, abban a teremben csak az lesz. Egy teremben legfeljebb kettő fér el.
- A **nagy termek** is ide tartoznak (`crystalHeart`, `blastFurnace`, `elderTree`, `dragonBones`, `iceOrgan`, `ironHall`): a terem közepére kell tenni őket. Amikor Korom először lép be, a hátterük lassan kivilágosodik, és megjelenik a nevük.
- `bareRooms`: ezekben a termekben nem szór díszletet a gép, például `['0,0', '2,1']` (oszlop, sor, nullától).
- `caveRooms`: ezekben a termekben szabadtéri stílusban is szikla van a háttérben, nem a táj; ugyanolyan lista.
- `seed`: a szétszórt díszlet mintája. Ha nincs megadva, a pálya sorszáma; más számtól másképp szóródik.
- `survivors`: a szabad túlélők ([lásd fent](#a-túlélők)).
- `story`: melyik képes történet játszódjon le a pálya előtt, a `content/story/index.js` egyik neve, például `'akna'`.
- `music`: melyik helyszín zenéje szóljon (a `theme` számai). Ha nincs megadva, a sajátja.

## Végigjátszható-e

```bash
node tools/levels/solve.mjs
```

Megnézi minden pályára (vagy a névrészletre, amit megadsz), hogy teljesíthetők-e a feladatok és elérhető-e a kijárat, van-e hely, ahonnan már nem lehet befejezni, és melyik kristály vagy időzár kerülhető meg. A térképből számol, az ellenfeleket nem veszi figyelembe.

## Új pálya

Másolj le egy fájlt (például `07-uj.js`), írd át, és vedd fel az `index.js` listájába. Ha egy sor hossza nem stimmel, a böngésző konzolja megmondja, hányadik az.
