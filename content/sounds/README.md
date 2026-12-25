# Hangok

A játék hangjait és zenéit a kód szintetizálja, nem hangfájlból jönnek.

- `effects.js`: lövés, lépés, robbanás és a többi effekt
- `songs/vaser.js`: a Vasér, az alapértelmezett zene
- `songs/moods.js`: a „feszült”, „lopakodó” és „zúzós” zenék hangjegyei

Hangfájlok:

- `vaser.mp3`: a Vasér hangfájlként. **A játék nem játssza le.**
- `zene.mp3`: a „sötét akció” hangulat felvétele. **Nincs a repóban.** Ha idekerül, a játék ezt játssza; addig helyette szintetizált zene szól. A hurok 1 másodperctől 86,71 másodpercig tart, a fájl végén legyen még 1 másodperc ráhagyás.
