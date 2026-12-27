# Stílusok

Egy fájl egy stílus (helyszín): a kőzete, a fényei, a háttere, az időjárása, és hogy milyen díszek kerüljenek a padlóira. A pályafájl `theme` mezője az `index.js` listájának sorszáma.

| `theme` | Stílus        | Fájl          | Kőzet, háttér                              | Ami csak itt van                                        |
| ------- | ------------- | ------------- | ------------------------------------------ | ------------------------------------------------------- |
| 0       | bánya         | `mine.js`     | barna szikla, sötét mélység                | faácsolat, csille, csörlő, kristályos ércfal, omladék   |
| 1       | olvasztó      | `foundry.js`  | vörös szikla, acélpallók                   | kemence, öntőüst, pöröly, hengermű, láncöntő, láva, gőz |
| 2       | fellegvár     | `fortress.js` | kváderkő                                   | oszlopok, zászlók, csillár, kőlovag, színes üvegablak   |
| 3       | mocsár        | `swamp.js`    | gyökérszövet, ködös őserdő fakunyhókkal    | óriásfák, világító gombák, totem, indák, mérges láp     |
| 4       | kanyon        | `canyon.js`   | réteges homokkő, táblahegyek alkonyatkor   | bordák, sátor, romok, kaktusz, tűzkosár, homokfolyam    |
| 5       | havas hegység | `snow.js`     | behavazott szikla, hegyek sarki fény alatt | fenyők, jégoszlop, jégcsapok, szán, tábortűz, hóesés    |

Egy pálya stílusát a szerkesztőben (`npm run editor`) a **Helyszín** listában lehet átváltani: a díszlet azonnal átöltözik, a térkép marad.

A díszek nincsenek stílushoz kötve: a szerkesztő palettájáról bármelyik letehető bármelyik pályára.

## Új stílus

1. Másolj le egy fájlt, írd át, és vedd fel az `index.js` listájának **a végére**. A sorrendet ne változtasd, mert a pályák sorszámmal hivatkoznak rá.
2. Zenét és háttérhangot a `content/sounds/songs/index.js` és a `content/sounds/places/index.js` listájának végén kap. Amíg nincs, a bányáé szól.
3. Ennyi. A játék, a szerkesztő listája és az ellenőrzése is ebből dolgozik.

Amit nem adsz meg, arra az `index.js` elején lévő alapértékek érvényesek. A színek 0–1 közötti számok a fényeknél és a kőzetnél, 0–255 közöttiek minden másnál.

| Mező                                        | Mit állít                                                                                                                                                                                                                                                          |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ambientTop`, `ambientBottom`, `key`, `rim` | szórt fény felülről és alulról, fő fény, ellenfény                                                                                                                                                                                                                 |
| `rock.pattern`                              | a kő mintája: `rock` szikla, `brick` kváder, `root` gyökerek, `strata` homokkő. Új minta: `src/render/shaders/rock.js`                                                                                                                                             |
| `rock.dark`, `light`, `farDark`, `farLight` | a kő színe a mélyedésekben és a domború részeken, elöl és a távolban                                                                                                                                                                                               |
| `rock.growth`, `growthAmount`               | foltok a kövön (moha)                                                                                                                                                                                                                                              |
| `rock.cover`, `coverAmount`, `ice`          | ami a felfelé néző lapokra rakódik (hó, homok); jeges csillogás                                                                                                                                                                                                    |
| `rock.near`                                 | mennyi látszik a közeli hátsó falból: 0,6 sok, 0,8 kevés, több a kilátás                                                                                                                                                                                           |
| `backdrop`                                  | távoli táj neve (`content/textures/backdrops.js`), vagy semmi: akkor szikla van a mélyben                                                                                                                                                                          |
| `floor`                                     | palló a padlókon: `{ model, z, tint, chance }`                                                                                                                                                                                                                     |
| `moss`, `edges`, `plants`                   | moha; fű, gyökér, inda, jégcsap a kövek élén; a növények színe                                                                                                                                                                                                     |
| `wires`, `snow`                             | belógó kábel vagy inda színe; hótakaró minden peremen                                                                                                                                                                                                              |
| `pit`, `spikes`                             | ami a tüskék alatt van (láva, láp); a tüskék színe                                                                                                                                                                                                                 |
| `pool`                                      | a mocsárvíz (`w`) színe                                                                                                                                                                                                                                            |
| `varied`                                    | ha `true`, termenként máshová esnek az oszlopok, fák: nagy pályán nem lesz minden terem egyforma                                                                                                                                                                   |
| `water`                                     | a vízesés színe, fénye, gőze; `scenic`: a termek mekkora részébe tesz a gép díszvízesést (0–1), ha van benne akna                                                                                                                                                  |
| `air`                                       | ami a levegőben száll: szín, erősség, `up` (felfelé vagy lefelé), `wind`, `count`, `size`, `stretch` (elnyúlt), `blink` (szentjánosbogár)                                                                                                                          |
| `torch`                                     | melyik dísz a fényforrás, és hány csempénként kerül ki: `{ prop, every, at }`                                                                                                                                                                                      |
| `vein`                                      | a kő mélyén izzó erek (kristály, láva, jég): `color`, `strength`, vagy semmi                                                                                                                                                                                       |
| `buried`                                    | ami a vastag sziklában látszik: `prop`, `s` mettől meddig, `tilt` mennyire dőlhet, `up` a közepe a lába fölött; vagy semmi                                                                                                                                         |
| `rays`                                      | fénycsóvák a hátsó fal nyílásaiból: `color`, `strength`, `length` (a kép magasságához mérve), vagy semmi                                                                                                                                                           |
| `fog`                                       | a padlókon ülő köd: `color`, `strength`, `height` képpontban, vagy semmi                                                                                                                                                                                           |
| `wet`                                       | nedves, jeges, fényes padló, amely tükröz: `share` a padlók mekkora része, `color`, `strength`, `drip` hány tócsába csöpög a víz (0–1), `drop` a csepp színe, `dryFalls` ha a vízesés alatt nincs tócsa                                                            |
| `crystal`, `dust`, `stone`, `wallTint`      | a titkos kamrák kristályai, a por, a szikladarabok és a repedt fal színe                                                                                                                                                                                           |
| `windowLight`                               | az ablakokon beszűrődő fény színe                                                                                                                                                                                                                                  |
| `depths`                                    | mi mozogjon a termek hátsó fala mögött: `share` a termek mekkora részében (0–1), `kinds` a választék (a `Mélység` csoport díszei a `content/levels/props.js` fájlból, `s` a méretük), `inside` a zárt termeké, `light` és `haze` a mélység fénye és párája (0–255) |
| `decorate(spot)`                            | mi kerüljön egy adott padlócsempére; a `spot` leírása a `pieces.js` elején                                                                                                                                                                                         |

Szabadtéri stílusban a titkos kamrák mögött magától szikla van a táj helyett. Más termekre ezt a pályafájl `caveRooms` mezője kéri, a szerkesztőben a terem **Zárt terem** kapcsolója.
