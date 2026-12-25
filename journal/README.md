# Játéknapló

A játék magától feljegyzi, mi történik veled a pályákon. Ez a lap abból mutatja meg, hol túl nehéz vagy túl könnyű egy-egy terem.

Minden adat a böngésződben marad, a játék sehová nem küldi el.

## Megnyitás

A játékban: **Beállítások**, **Játéknapló**. Új lapon nyílik, és játék közben magától frissül. Közvetlenül: http://localhost:8080/journal/.

Ugyanazon a címen nyisd meg, ahol játszol. A böngésző címenként külön tárol, ezért ami a `localhost:8080` alatt készült, az a szerkesztő `localhost:8090` címén nem látszik.

## Mit mutat

- **Térkép**: a termek színe a halálok, az idő, az elvesztett életerő, a megivott gyógyital vagy a belépések száma szerint. A fehér kereszt egy halál pontos helye. Egy teremre kattintva látszanak a részletei. A termek száma ugyanaz, mint a szerkesztőben: `3/2` a harmadik oszlop második sora.
- **Amit érdemes átnézni**: javaslatok a számok alapján, például sok halál egy teremben, távoli lámpás vagy hosszú bolyongás.
- **Mi sebez**, **Fegyverek, tárgyak**: melyik ellenfél mennyi életerőt vitt el, hány lövés talált, mi maradt meg a pálya végére.
- **Minden terem táblázatban**, **Menetek**: ugyanez számokkal.

A **Letöltés** fájlba menti a naplót, a **Beolvasás** egy ilyen fájlt ad hozzá. Így más játékos adatai is megnézhetők.

## Mi számít menetnek

Egy menet a pálya kezdetétől a kijáratig vagy az újrakezdésig tart. A **Folytatás** ugyanazt a menetet viszi tovább.

- Az öt másodpercnél rövidebb menetet a napló eldobja.
- A szerkesztő próbajátéka nem kerül bele.
- Ha egy pályát átírsz, a régi menetei nem számítanak bele az összesítésbe, mert a termek már mások. A lap kiírja, hány ilyen van.
- Legfeljebb 120 menet marad meg, utána a legrégebbi esik ki.

## Mihez hol nyúlj

| Mit szeretnél?                            | Hol?                                         |
| ----------------------------------------- | -------------------------------------------- |
| Új dolgot mérni                           | `src/game/journal.js`, a `count` függvénnyel |
| A tárolást: hány menet maradjon meg       | `src/game/journal-store.js`                  |
| Új javaslatot, vagy hogy mikor szóljon    | `journal/src/advice.js`                      |
| Az összesítést                            | `journal/src/summary.js`                     |
| A térképet, a választható mértékeket      | `journal/src/map.js`                         |
| A számokat, sávokat, táblázatokat         | `journal/src/views.js`                       |
| A szűrőket, a letöltést és az elrendezést | `journal/src/main.js`                        |
| A kinézetet                               | `journal/journal.css`                        |
