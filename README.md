# Hamuakna (dreadforge)

Magyar nyelvű, oldalnézetes akció-platformer böngészőre. Sima JavaScript és WebGL2, motor és fordítási lépés nélkül.

## Indítás

A játék modulokból és külön modellfájlokból áll, ezért webszerver kell hozzá: az `index.html` dupla kattintásra nem indul el.

```bash
npm start
```

Ezután: http://localhost:8080. Node.js nélkül ugyanezt tudja a `python3 -m http.server 8080`, vagy a VS Code Live Server bővítménye.

## Mihez hol nyúlj

A **`content/`** az, ami a játékban van. Az **`src/`** az, ahogyan működik.

| Mit szeretnél? | Hol? |
| --- | --- |
| Pályát rajzolni, átírni, újat adni hozzá | `content/levels/` ([jelmagyarázat](content/levels/README.md)) |
| A rabok mondatait, pálya nevét, bevezetőjét átírni | `content/levels/01-akna.js` és társai |
| Egy helyszín fényeit átszínezni | `content/levels/themes.js` |
| Modellt cserélni vagy hozzáadni | `content/models/` ([leírás](content/models/README.md)) |
| Korom külsejét módosítani | `content/models/characters/hero.js` |
| Mozdulatot javítani | `content/animations/clips.js`, a gurulás: `roll.js` |
| Hangeffektet módosítani | `content/sounds/effects.js` |
| Zenét módosítani | `content/sounds/songs/` |
| Falragaszt, városképet módosítani | `content/textures/` |
| Hogy hol milyen díszlet jelenjen meg | `src/render/room/decor.js` |
| Korom sebességét, ugrását, gurulását | `src/game/player.js` |
| Az ellenfelek viselkedését | `src/game/enemies.js` |
| Az ellenfelek életerejét | `src/world/level.js` |
| Sebzést, találatot, robbanást | `src/game/combat.js` |
| Mi történjen az E gombra | `src/game/interactions.js` |
| Billentyűket | `src/ui/input.js` |
| Menüt, feliratokat, kinézetet | `index.html`, `styles/`, `src/ui/` |
| Fényt, árnyékot, képhatásokat | `src/render/passes.js`, `src/render/shaders/` |

## Mappák

```
index.html        az oldal váza
styles/           kinézet
content/          TARTALOM
  levels/           pályák, szöveges térképként
  models/           modellek, egy fájl egy modell
  animations/       mozdulatok
  sounds/           hangeffektek, zenék
  textures/         festett képek
  characters/       a szereplők adatlapja
src/              KÓD
  main.js           belépési pont, játékhurok
  core/             közös állapot, matematika
  world/            pálya betöltése, rács, kamera
  game/             játékszabályok
  animation/        pózból csontváz
  render/           rajzolás
    room/             a terem állóképe
    scene/            ami képkockánként mozog
    shaders/          a videokártya programjai
  audio/            hangmotor
  ui/               menü, állapotsáv, bemenet
```

## Jó tudni

- A játék állapota egyetlen objektum: `game` a `src/core/state.js` fájlban.
- **A `content/characters/characters.json` egyelőre csak leírás, a játék nem olvassa.** Ha ott átírsz egy számot, a játék nem változik; az élő értékek a fenti táblázat szerinti kódfájlokban vannak.
- A böngésző konzoljában a `hamu` objektummal lehet kísérletezni, például `hamu.begin(2)` a harmadik pályára ugrik.
