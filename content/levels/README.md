# Pályák

Egy fájl egy pálya. A sorrendet az `index.js` adja meg.

A legkényelmesebb a pályaszerkesztő (`npm run editor`, [leírás](../../editor/README.md)); ugyanezeket a fájlokat olvassa és írja. Ami itt következik, a kézi szerkesztéshez kell. A jelek jegyzéke az `elements.js`.

## A térkép

Minden terem 16 karakter széles és 9 sor magas. A termeket egymás mellett szóköz, egymás alatt üres sor választja el; ezek csak az olvashatóságot szolgálják. A termek száma szabad, de a pálya legyen téglalap alakú.

| Jel | Jelentés                                      | Jel | Jelentés                              |
| --- | --------------------------------------------- | --- | ------------------------------------- |
| `#` | kő                                            | `P` | Korom kezdőhelye (pontosan egy)       |
| `.` | üres                                          | `X` | kijárat                               |
| `^` | tüske                                         | `S` | lámpás (mentés)                       |
| `G` | őr                                            | `K` | kulcs                                 |
| `H` | páncélos                                      | `D` | zárt ajtó, kulcs nyitja               |
| `J` | hajcsár, a közeli rabokat veri                | `N` | szabad túlélő, lehet vele beszélni    |
| `Y` | véreb, hosszú, sík padlóra való               | `F` | falrém, a hátsó falból tör ki         |
| `C` | vakféreg                                      | `1` | kar                                   |
| `O` | a Felvigyázó; amíg él, a kijárat zárva        | `6` | rács, bármelyik kar nyitja            |
| `M` | rab                                           | `W` | repedt fal, bomba áttöri              |
| `+` | gyógyital                                     | `B` | bombaláda                             |
| `L` | lebegtető                                     | `R` | Vasdongó, a távirányítós bomba        |
| `E` | felvonó, két csempe széles, a jel a bal széle | `I` | pisztoly; ha már van, nem jelenik meg |
| `T` | gépfegyver, 40 lövéssel                       | `A` | lőszer a gépfegyverhez, 40 lövés      |
| `V` | vízesés, amely mögé be lehet menni            | `v` | a párja, a titkos kamrában            |

Sugarak, színenként három jellel:

| Szín | Kapcsoló | Sugárhíd | Sugárkapu |
| ---- | -------- | -------- | --------- |
| kék  | `2`      | `=`      | `\|`      |
| lila | `3`      | `~`      | `!`       |
| zöld | `4`      | `-`      | `:`       |

A felvehető dolgok alatt legyen padló, különben a levegőben lebegnek.

A padlók minden terem 3., 6. és 9. sorában legyenek: a mászás, a felvonó és a díszlet erre a három szintre épül.

Az ajtó, a rács, a repedt fal és a sugárkapu két csempe magas; a jelet az alsó csempére tedd.

## Sugárhidak, sugárkapuk

Egy kapcsoló a saját színének minden hídját és kapuját átváltja az egész pályán, akárhányszor. A pálya elején a hidak nem égnek, a kapuk igen. A színek és a jelek a `beams.js` fájlban vannak.

- **A híd** a padló sorába kerül, annyi jellel, ahány csempe széles. Legalább hat csempe legyen: ennél keskenyebb rést Korom híd nélkül is átugrik. Alá mély akna kell, az alján tüskével; ha csak egy lenti folyosó van alatta, onnan a túlsó oldalon fel lehet mászni.
- **A kapu** a lövést is felfogja. Aki alatt a híd kialszik, lezuhan; akin a kapu kigyullad, elég. Ez az ellenfelekre is igaz.
- Korom az újraéledéskor azt a kapcsolóállást kapja vissza, amellyel a lámpáshoz ért.

## Vízesések, titkos kamrák

A `V` vízesés mögé a ↑ vagy az E gombbal lehet besétálni; a hozzá tartozó `v`-nél lép ki Korom. Az első `V` az első `v`-hez vezet, a második a másodikhoz (soronként, balról jobbra olvasva), ezért ugyanannyi legyen belőlük.

- Két csempe széles, a jel a bal széle. A víz a fölötte lévő első kőtől folyik le.
- A kamra legyen zárt üreg, lehetőleg másik teremben. Ott a díszlet magától kristályokra vált.
- Aki pár pillanatra megáll a víz előtt, „huzatot érez”. A végén a játék kiírja, hány titkos helyet talált meg.
- Nem fogy hozzá semmi, ezért rab is lehet benne. Kulcsot, kart, kapcsolót mégse tegyél oda: aki nem találja meg, elakadna.

## Rejtett kamrák

- **Csak lebegtetővel elérhető:** a kamra pereme két szinttel a padló fölött legyen, és a köztes szinten legalább három csempe széles lyuk nyíljon, közepén a perem melletti oszloppal. Keskenyebb lyuknál Korom magától is felmászik. Minta: `01-akna.js`, a kulcsos tárna fölött.
- **Csak Vasdongóval nyitható:** a repedt fal (`W`) közvetlenül a perem szélén álljon, egy szinttel a padló fölött. Ott a dobott bomba nem éri el, és Korom sem tud felkapaszkodni, amíg a fal áll. Minta: `02-olvaszto.js`, második terem.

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

## Hajcsár, véreb, falrém

- **Hajcsár:** a rabig összefüggő padlón kell tudnia odamenni, különben csak fenyegetőzik.
- **Véreb:** legalább öt-hat csempe sík padló kell neki, hogy nekifusson.
- **Falrém:** legyen mögötte fal. Rab vagy túlélő ne álljon közvetlenül mellette, mert könnyű véletlenül meglőni.

## Mezők

- `theme`: helyszín (stílus). 0 bánya, 1 olvasztó, 2 fellegvár, 3 mocsár, 4 kanyon, 5 havas hegység. Ettől függ a díszlet, a kőzet, a táj és a fény ([leírás](../themes/README.md)).
- `captiveLines`: a rabok mondatai. A térképen balról jobbra, felülről lefelé haladva kapják meg őket; ha elfogynak, elölről kezdődnek.

Elhagyható mezők:

- `props`: szabadon elhelyezett díszek, például `{ prop: 'torch', x: 200, y: 120 }`. Az `x`, `y` a pálya bal felső sarkától mért képpont, egy csempe 24. A díszek neve és további értékei a `props.js` fájlban vannak.
- `bareRooms`: ezekben a termekben nem szór díszletet a gép, például `['0,0', '2,1']` (oszlop, sor, nullától).
- `caveRooms`: ezekben a termekben szabadtéri stílusban is szikla van a háttérben, nem a táj; ugyanolyan lista.
- `seed`: a szétszórt díszlet mintája. Ha nincs megadva, a pálya sorszáma; más számtól másképp szóródik.
- `survivors`: a szabad túlélők ([lásd fent](#a-túlélők)).
- `story`: melyik képes történet játszódjon le a pálya előtt, a `content/story/index.js` egyik neve, például `'akna'`.
- `music`: melyik pálya zenéje szóljon, nullától. Ha nincs megadva, a sorszáma szerinti.

## Új pálya

Másolj le egy fájlt (például `04-uj.js`), írd át, és vedd fel az `index.js` listájába. Ha egy sor hossza nem stimmel, a böngésző konzolja megmondja, hányadik az.
