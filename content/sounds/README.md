# Hangok

A játék hangjait és zenéit a kód szintetizálja, nem hangfájlból jönnek.

- `effects.js`: lövés, robbanás és a többi effekt; elöl a léptek, talajonként (kő, fa, vas, hó, homok, sár, sugárhíd)
- `songs/`: a zenék
- `places/`: a helyszínek háttérhangjai

## Zenék

Alapból minden helyszínnek a saját zenéje szól. A címlapon, a stáblistán és a pálya végi rövid dallamban a Vasér, a játék főcímzenéje hallható. A **Beállítások → Zeneszám** sorban más is választható: a Vasér mindenhová, vagy a régebbi „feszült”, „lopakodó”, „zúzós” hangulatok.

| Helyszín      | Fájl                | Cím            | Mi szól benne                                                      |
| ------------- | ------------------- | -------------- | ------------------------------------------------------------------ |
| bánya         | `songs/mine.js`     | Hó-ruk         | munkadal: a csákányok az ütem, a bányászok dúdolnak, pengetett húr |
| olvasztó      | `songs/foundry.js`  | Hengersor      | gépzene: dugattyú, gőz, feleselő vasak, mély rézfúvók              |
| fellegvár     | `songs/fortress.js` | A trón árnyéka | orgona, csembaló, dobpergés, kórus                                 |
| mocsár        | `songs/swamp.js`    | Lidércfény     | ringatózó 12/8, marimba, mély fuvola                               |
| kanyon        | `songs/canyon.js`   | Déli harang    | gitár és füttyszó, harcban vágta                                   |
| havas hegység | `songs/snow.js`     | Fehér csend    | háromnegyedes, jégcsengők, magas vonósok, magányos cselló          |

Mind saját szerzemény. Egy tétel három módon szól: nyugalomban (`explore`), harcban (`fight`) és főnök ellen (`boss`). Fedezékben a zene tompább lesz, és szívdobogás kerül alá: ezt az ütemező (`src/audio/sequencer.js`) intézi, a tételnek nincs vele dolga. A lendület is hallatszik: 3-as sorozattól cintányér, 5-től lábdob, 8-tól pergő és üstdob lép be a zene alá (`src/audio/drive.js`).

Új tétel: egy fájl a `songs/` mappában, és egy sor a `songs/index.js` listájában, ahol a mezők leírása is van. A sorrend a `content/themes/index.js` sorrendje. Egy pálya a `music` mezővel másik helyszín zenéjét is kérheti.

- `songs/kit.js`: közös ritmusok, riffek
- `songs/vaser.js`: a Vasér
- `songs/moods.js`: a „feszült”, „lopakodó” és „zúzós” zenék hangjegyei
- Hangszerek: `src/audio/instruments.js`, `src/audio/acoustic.js`

## Háttérhangok

Egy fájl egy helyszín (`places/`): folyamatos zaj, időnként megszólaló hangok, a talaj, és hogy mennyire visszhangzik. A mezők leírása a `places/index.js` elején, a hangok a `src/audio/nature.js` fájlban vannak. A szabadtéri helyszínek titkos kamráiban és zárt termeiben a `places/cave.js` szól.

A játék ezekhez magától hozzáteszi a közeli vízesés, tűz és sugárhíd hangját, és a nagyobb termekben erősebb a visszhang (`src/audio/ambience.js`). Hogy hol milyen talajon jár a játékos, azt a `src/world/ground.js` mondja meg.

## Hangfájlok

- `vaser.mp3`: a Vasér hangfájlként. **A játék nem játssza le.**
- `zene.mp3`: a „sötét akció” hangulat felvétele. **Nincs a repóban.** Ha idekerül, a játék ezt játssza; addig helyette szintetizált zene szól. A hurok 1 másodperctől 86,71 másodpercig tart, a fájl végén legyen még 1 másodperc ráhagyás.
