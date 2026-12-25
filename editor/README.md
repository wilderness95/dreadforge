# Pályaszerkesztő

Különálló program: a játéktól függetlenül indul, de ugyanazokat a pályákat, modelleket és rajzolót használja. Amit itt látsz, az lesz a játékban is.

## Indítás

```bash
npm run editor
```

Megnyílik a böngészőben a http://localhost:8090 cím. Node.js kell hozzá, telepíteni nem kell semmit. A játéknak közben nem kell futnia, a próbajátékot is a szerkesztő indítja el. Más kapu: `PORT=9000 npm run editor`.

A szerver csak a saját gépedről érhető el, és csak a `content/levels/` mappába ír.

## Így megy

1. **Új**: név, helyszín, hány terem legyen egymás mellett és alatt. Vagy válassz egy meglévő pályát.
2. A bal oldali palettáról válassz, és kattints a pályára. **Elemek**: kő, szereplők, ajtók, tárgyak. **Díszek**: hordók, fáklyák, oszlopok. **Termek**: kész teremsablonok, egy kattintásra.
3. A jobb oldalon állítod, ami ki van jelölve: a rab mondatát, a túlélő nevét, párbeszédét és ajándékát, a dísz méretét, mélységét, forgatását, a falragasz feliratát.
4. **Kipróbálom** (F2): azonnal játszható, mentés nélkül is. A `T` eszközzel onnan indulsz, ahová kattintasz.
5. **Mentés** (Ctrl+S). Az új pálya először vázlat; a **Pályák** ablakban veheted be a játékba, és ott állítod a sorrendet.

A jobb gomb mindig töröl. Görgő: nagyítás. Szóköz + húzás: tolás. Minden visszavonható (Ctrl+Z). A többi billentyű a Súgóban van (F1).

## Jó tudni

- A kő, a szereplők és a tárgyak **csempére** igazodnak, a padlóra maguktól leesnek. A díszek szabadon állnak; az Alt lenyomva tartásával az igazítás is kikapcsol.
- A padlók minden terem 3., 6. és 9. sorában legyenek, a rács ezt a három szintet kiemeli.
- A díszletet alapból **a gép szórja szét**. Termenként kikapcsolható, vagy a „Díszlet átvétele szerkesztésre” gombbal külön mozgatható díszekké alakítható. Az átvett terem utána nem igazodik magától, ha átrajzolod a falakat.
- A **Képes történet előtte** mezőben választod ki, melyik képsor menjen le a pálya előtt. A próbajáték ezt kihagyja.
- A **Helyszín** bármikor átváltható: a hat stílus között a kész pálya is azonnal átöltözik. Szabadtéri stílusban termenként megadható, hogy zárt barlang legyen, kilátás nélkül.
- Az **Ellenőrzés** szól, ha nincs kezdőhely vagy kijárat, ha nem lehet eljutni a kijárathoz, vagy ha valaminek hiányzik a párja. Az elérhetőséget közelítően számolja: a szűk ugrásokat próbáld ki.
- Mentetlen munkád a böngésző bezárása után is megmarad, a következő megnyitáskor felajánlja.
- A törölt pálya az `editor/kuka/` mappába kerül.
- A pályafájlt kézzel is szerkesztheted. Ha a fájl közben megváltozott, a szerkesztő mentés előtt megkérdezi, felülírja-e. A kézzel írt megjegyzéseket nem tudja megtartani, erre is figyelmeztet.
- Sima webszerverről megnyitva (`npm start`, majd http://localhost:8080/editor/) is működik, de ott a mentés letölti a fájlt.

## Bővítés

A paletta, az eszközök és a panelek jegyzékekből épülnek fel. Egy új bejegyzés magától megjelenik a szerkesztőben:

| Mit szeretnél hozzáadni?             | Hová írd?                                                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Dísz egy meglévő vagy új modellből   | egy sor a `content/levels/props.js` fájlba                                                                                |
| Új állítható érték egy díszhez       | a dísz `fields` mezője ugyanott, a rajza: `src/render/room/props.js`                                                      |
| Teremsablon                          | `editor/templates.js`                                                                                                     |
| Új elem (ellenfél, tárgy, szerkezet) | jel: `content/levels/elements.js`, a világba: `src/world/build.js`, a rajza: `src/render/scene/`, a működése: `src/game/` |
| Helyszín (stílus)                    | új fájl a `content/themes/` mappába, és egy sor az `index.js` listájába ([leírás](../content/themes/README.md))           |
| Eszköz                               | új fájl az `editor/src/tools/` mappába, és egy sor az `index.js` listájába                                                |
| Parancs, gyorsbillentyű              | egy sor az `editor/src/commands.js` listájába; a súgó is kiírja                                                           |
| Ellenőrzési szabály                  | egy függvény az `editor/src/rules/index.js` listájába                                                                     |
| Ráfestett réteg a pályára            | egy sor az `editor/src/view/layers.js` listájába                                                                          |
| Szakasz a jobb oldali panelre        | új fájl az `editor/src/panels/` mappába, és egy sor az `inspector.js` listájába                                           |

## Felépítés

```
server.js        kiszolgálja a fájlokat, és menti a pályákat
templates.js     teremsablonok
src/
  main.js          belépési pont
  state.js         a nyitott pálya, kijelölés, visszavonás; a változásokról eseményt küld
  files.js         megnyitás, mentés, új pálya, sorrend
  storage.js       kapcsolat a szerverrel, mentetlen vázlatok
  commands.js      parancsok és billentyűk
  trial.js         próbajáték
  level/           a pálya adatai: beolvasás, kiírás, módosítások (felület nélkül)
  rules/           ellenőrzések
  tools/           eszközök
  view/            a térkép képe; a termeket a játék rajzolója festi
  panels/          paletta, jobb oldali panel, felső sáv
```

A módosítások (`level/edit.js`) sosem írják át a pályát, hanem új példányt adnak vissza; ettől működik a visszavonás.
