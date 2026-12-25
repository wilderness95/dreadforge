# Pályák

Egy fájl egy pálya. A sorrendet az `index.js` adja meg.

## A térkép

Minden terem 16 karakter széles és 9 sor magas. A termeket egymás mellett szóköz, egymás alatt üres sor választja el; ezek csak az olvashatóságot szolgálják. A termek száma szabad, de a pálya legyen téglalap alakú.

| Jel | Jelentés                                      | Jel | Jelentés                              |
| --- | --------------------------------------------- | --- | ------------------------------------- |
| `#` | kő                                            | `P` | Korom kezdőhelye (pontosan egy)       |
| `.` | üres                                          | `X` | kijárat                               |
| `^` | tüske                                         | `S` | lámpás (mentés)                       |
| `G` | őr                                            | `K` | kulcs                                 |
| `H` | páncélos                                      | `D` | zárt ajtó, kulcs nyitja               |
| `C` | vakféreg                                      | `1` | kar                                   |
| `O` | a Felvigyázó; amíg él, a kijárat zárva        | `6` | rács, bármelyik kar nyitja            |
| `M` | rab                                           | `W` | repedt fal, bomba áttöri              |
| `+` | gyógyital                                     | `B` | bombaláda                             |
| `L` | lebegtető                                     | `R` | Vasdongó, a távirányítós bomba        |
| `E` | felvonó, két csempe széles, a jel a bal széle | `I` | pisztoly; ha már van, nem jelenik meg |
| `T` | gépfegyver, 40 lövéssel                       | `A` | lőszer a gépfegyverhez, 40 lövés      |

A felvehető dolgok alatt legyen padló, különben a levegőben lebegnek.

A padlók minden terem 3., 6. és 9. sorában legyenek: a mászás, a felvonó és a díszlet erre a három szintre épül.

Az ajtó, a rács és a repedt fal két csempe magas; a jelet az alsó csempére tedd.

## Rejtett kamrák

- **Csak lebegtetővel elérhető:** a kamra pereme két szinttel a padló fölött legyen, és a köztes szinten legalább három csempe széles lyuk nyíljon, közepén a perem melletti oszloppal. Keskenyebb lyuknál Korom magától is felmászik. Minta: `01-akna.js`, a kulcsos tárna fölött.
- **Csak Vasdongóval nyitható:** a repedt fal (`W`) közvetlenül a perem szélén álljon, egy szinttel a padló fölött. Ott a dobott bomba nem éri el, és Korom sem tud felkapaszkodni, amíg a fal áll. Minta: `02-olvaszto.js`, második terem.

A tárgyak elfogyhatnak, ezért ami kell a továbbjutáshoz (kulcs, kar) vagy rab, ne kerüljön ilyen helyre.

## Mezők

- `theme`: helyszín. 0 bánya, 1 olvasztó, 2 fellegvár. Ettől függ a díszlet, a kőzet és a fény (`themes.js`).
- `captiveLines`: a rabok mondatai. A térképen balról jobbra, felülről lefelé haladva kapják meg őket; ha elfogynak, elölről kezdődnek.

## Új pálya

Másolj le egy fájlt (például `04-uj.js`), írd át, és vedd fel az `index.js` listájába. Ha egy sor hossza nem stimmel, a böngésző konzolja megmondja, hányadik az.
