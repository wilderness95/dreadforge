// Hangeffektek. Mind szintetizált, nincs hozzájuk hangfájl.
import { hiss, tone } from '../../src/audio/synth.js';
import { rnd } from '../../src/core/math.js';

// Egy lépés a különböző talajokon. v: erő, k: egy kis véletlen eltérés, hogy ne legyen két egyforma
const STEPS = {
  stone(v, k) {
    hiss(0.05, 0.14 * v, 640 * k);
    tone('sine', 150 * k, 68, 0.05, 0.1 * v);
    hiss(0.02, 0.04 * v, 3600 * k, 'bandpass');
  },
  wood(v, k) {
    tone('triangle', 190 * k, 96, 0.09, 0.12 * v);
    tone('sine', 415 * k, 300, 0.04, 0.05 * v);
    hiss(0.05, 0.09 * v, 1000);
  },
  metal(v, k) {
    tone('sine', 1180 * k, 1120, 0.13, 0.026 * v);
    tone('sine', 1790 * k, 1740, 0.09, 0.016 * v);
    tone('triangle', 240 * k, 130, 0.06, 0.11 * v);
    hiss(0.035, 0.08 * v, 2600);
  },
  // ropog: három apró törés egymás után
  snow(v, k) {
    for (const [after, level] of [
      [0, 0.8],
      [0.028, 1],
      [0.064, 0.6],
    ])
      hiss(0.045, 0.2 * v * level, 3400 * k, 'bandpass', after + rnd(0.008));
    hiss(0.08, 0.09 * v, 420);
  },
  sand(v, k) {
    hiss(0.11, 0.15 * v, 2300 * k, 'bandpass');
    hiss(0.06, 0.07 * v, 480);
  },
  mud(v, k) {
    hiss(0.1, 0.17 * v, 460 * k);
    tone('sine', 130 * k, 250 * k, 0.05, 0.07 * v, 0.05);
  },
  beam(v, k) {
    tone('sine', 880 * k, 620, 0.1, 0.045 * v);
    hiss(0.03, 0.05 * v, 6200, 'highpass');
  },
};

export const SFX = {
  shot() {
    hiss(0.32, 0.9, 3200);
    tone('square', 150, 38, 0.2, 0.35);
    setTimeout(() => hiss(0.05, 0.25, 4200, 'highpass'), 260);
  },
  pistol() {
    hiss(0.16, 0.75, 4400);
    tone('square', 260, 60, 0.1, 0.26);
  },
  burst() {
    hiss(0.12, 0.62, 2700);
    tone('square', 190, 52, 0.08, 0.26);
    tone('triangle', 1300, 700, 0.03, 0.08);
  },
  // sűrített levegő, utána kiszisszen a maradék
  rivet() {
    hiss(0.14, 0.85, 1900);
    tone('square', 210, 46, 0.16, 0.34);
    tone('triangle', 2300, 1500, 0.09, 0.1);
    hiss(0.34, 0.13, 5200, 'highpass', 0.12);
  },
  nail() {
    hiss(0.12, 0.7, 900);
    tone('sine', 120, 44, 0.2, 0.6);
    tone('triangle', 1650, 1580, 0.34, 0.09);
  },
  flame() {
    hiss(0.2, 0.34, 620 + rnd(160));
    hiss(0.13, 0.12, 2300 + rnd(700), 'bandpass');
  },
  crackle() {
    hiss(0.03, rnd(0.08, 0.2), 2600 + rnd(1800), 'bandpass');
    hiss(0.2, 0.06, 700);
  },
  draw() {
    hiss(0.04, 0.3, 3800, 'highpass');
    setTimeout(() => tone('square', 700, 420, 0.04, 0.08), 90);
  },
  swing() {
    hiss(0.16, 0.3, 1500);
  },
  thud() {
    hiss(0.1, 0.8, 420);
    tone('sine', 130, 45, 0.16, 0.7);
    tone('square', 420, 180, 0.05, 0.1);
  },
  eshot() {
    hiss(0.2, 0.45, 2000);
    tone('square', 240, 70, 0.13, 0.16);
  },
  clang() {
    tone('square', 900, 480, 0.12, 0.08);
    tone('triangle', 1400, 900, 0.2, 0.1);
  },
  step(ground = 'stone', v = 1) {
    STEPS[ground](1.5 * v, rnd(0.88, 1.14));
  },
  hurt() {
    tone('sawtooth', 210, 80, 0.25, 0.25);
  },
  heart() {
    tone('sine', 62, 38, 0.13, 0.5);
    tone('sine', 54, 34, 0.16, 0.36, 0.2);
  },
  boom() {
    hiss(0.9, 1.1, 1400);
    tone('sine', 90, 24, 0.8, 0.8);
  },
  pick() {
    tone('triangle', 520, 780, 0.14, 0.2);
    setTimeout(() => tone('triangle', 780, 1040, 0.2, 0.2), 90);
  },
  drink() {
    for (const i of [0, 1, 2]) setTimeout(() => tone('sine', 190 + i * 30, 330 + i * 30, 0.09, 0.2), i * 110);
  },
  // a Vasdongó szárnya; v: 0 lebeg, 1 teljes sebesség
  buzz(v) {
    tone('sawtooth', 105 + v * 45, 98 + v * 45, 0.12, 0.05);
  },
  gate() {
    hiss(0.7, 0.3, 700);
    tone('sawtooth', 70, 45, 0.7, 0.2);
  },
  grab() {
    hiss(0.08, 0.25, 900);
  },
  alert() {
    tone('square', 330, 440, 0.12, 0.1);
  },
  // sugárhíd, sugárkapu kigyullad
  beamOn() {
    tone('sawtooth', 60, 220, 0.45, 0.16);
    tone('sine', 180, 660, 0.4, 0.22);
    hiss(0.3, 0.16, 3600, 'highpass');
  },
  beamOff() {
    tone('sawtooth', 220, 48, 0.4, 0.15);
    tone('sine', 560, 110, 0.35, 0.2);
  },
  zap() {
    hiss(0.12, 0.45, 5200, 'highpass');
    tone('square', 1300, 160, 0.14, 0.12);
  },
  splash() {
    hiss(0.55, 0.5, 1700);
    hiss(0.35, 0.2, 5200, 'highpass');
  },
  secret() {
    [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone('triangle', f, f, 0.32, 0.2), 120 + i * 130));
  },
  squeal() {
    tone('sawtooth', 900, 240, 0.2, 0.12);
  },
  // gúnyos nevetés; pitch: a hang magassága, a nagyobb alakoké mélyebb
  laugh(pitch = 1) {
    [0, 150, 290, 440, 610].forEach((at, i) =>
      setTimeout(() => {
        const f = (205 - i * 13) * pitch;
        tone('sawtooth', f * 1.25, f * 0.72, 0.12, 0.15);
        tone('square', f * 2.1, f * 1.2, 0.07, 0.035);
        hiss(0.07, 0.12, 1500 * pitch);
      }, at),
    );
  },
  groan() {
    setTimeout(() => tone('sawtooth', 250, 130, 0.3, 0.09), 60);
  },
  whip() {
    hiss(0.12, 0.22, 2600);
    setTimeout(() => {
      hiss(0.07, 1.1, 7200, 'highpass');
      tone('square', 2100, 260, 0.05, 0.16);
    }, 70);
  },
  growl() {
    for (const i of [0, 1, 2, 3, 4]) setTimeout(() => tone('sawtooth', 74 + (i % 2) * 14, 58, 0.07, 0.2), i * 45);
    hiss(0.3, 0.16, 520);
  },
  bark() {
    tone('sawtooth', 330, 120, 0.13, 0.3);
    hiss(0.12, 0.4, 1300);
    setTimeout(() => tone('sawtooth', 270, 105, 0.11, 0.24), 170);
  },
  yelp() {
    tone('triangle', 880, 330, 0.24, 0.26);
    hiss(0.1, 0.2, 900);
  },
  // a lápi rém: bugyborgó üvöltés
  gurgle() {
    for (let i = 0; i < 7; i++) setTimeout(() => tone('sawtooth', 96 + (i % 3) * 26, 60 - i * 2, 0.09, 0.2), i * 62);
    hiss(0.5, 0.35, 620);
    tone('sine', 150, 48, 0.5, 0.4);
  },
  // a skorpió ollói összecsattannak; a halála rekedt sivítás
  snap() {
    hiss(0.05, 0.5, 5200, 'highpass');
    tone('square', 620, 300, 0.05, 0.12);
    setTimeout(() => tone('square', 700, 330, 0.05, 0.1), 90);
  },
  screech() {
    tone('sawtooth', 1500, 420, 0.4, 0.13);
    hiss(0.4, 0.3, 4200, 'highpass');
    tone('sawtooth', 760, 180, 0.45, 0.12);
  },
  // Hórém: mély, elnyújtott bömbölés
  roar() {
    tone('sawtooth', 82, 128, 0.22, 0.3);
    setTimeout(() => tone('sawtooth', 128, 52, 0.75, 0.36), 200);
    setTimeout(() => tone('square', 64, 38, 0.7, 0.14), 200);
    hiss(0.95, 0.5, 760);
  },
  // jég reccsen
  crack() {
    hiss(0.08, 0.7, 5200, 'highpass');
    tone('square', 1500, 500, 0.06, 0.12);
    setTimeout(() => hiss(0.12, 0.4, 2600), 70);
  },
  // láda törik: roppanás, aztán széthulló deszkák
  smash() {
    hiss(0.12, 0.9, 1700);
    tone('triangle', 260, 90, 0.12, 0.4);
    for (const [after, pitch] of [
      [60, 420],
      [120, 330],
      [190, 370],
      [270, 290],
    ])
      setTimeout(() => {
        tone('triangle', pitch * rnd(0.9, 1.1), pitch * 0.6, 0.05, 0.16);
        hiss(0.04, 0.2, 1500);
      }, after);
  },
  // elpattanó lánc, utána csörgés
  chain() {
    tone('square', 1900, 700, 0.07, 0.16);
    hiss(0.06, 0.6, 6400, 'highpass');
    for (const after of [70, 130, 200]) setTimeout(() => tone('triangle', rnd(1300, 2100), 900, 0.06, 0.07), after);
  },
  // tompa ütés és elfojtott nyögés: csendben leütött őr
  knock() {
    hiss(0.08, 0.9, 340);
    tone('sine', 150, 40, 0.18, 0.8);
    setTimeout(() => tone('sawtooth', 170, 92, 0.22, 0.09), 70);
  },
  // kitérés az utolsó pillanatban: mély szívás, fölötte egy hosszan csengő üveghang
  focus() {
    tone('sine', 210, 42, 0.7, 0.55);
    hiss(0.5, 0.28, 520);
    tone('sine', 1320, 1290, 1.1, 0.05);
    tone('sine', 1980, 1950, 0.8, 0.03, 0.05);
  },
  // belépés egy nagy terembe: mélyről nyíló akkord, a tetején csengéssel
  hall() {
    tone('sine', 41, 55, 3.4, 0.55);
    for (const [i, f] of [110, 165, 220, 277, 330].entries()) tone('triangle', f * 0.985, f, 3 - i * 0.2, 0.07, i * 0.16);
    for (const [i, f] of [880, 1109, 1319, 1760].entries()) tone('sine', f, f * 0.998, 1.6, 0.022, 0.7 + i * 0.13);
    hiss(2.2, 0.1, 420);
  },
  // a lendület hangja: minden taggal egy lépéssel magasabban
  combo(n) {
    const f = 520 * 2 ** (Math.min(n, 12) / 12);
    tone('triangle', f, f, 0.09, 0.14);
    setTimeout(() => tone('triangle', f * 1.5, f * 1.5, 0.14, 0.12), 70);
  },
  // a riadógong: mély ütés, hosszan zengő, elhangolt felhangokkal
  gong() {
    hiss(0.12, 0.8, 900);
    tone('sine', 92, 86, 2.4, 0.7);
    tone('triangle', 233, 226, 1.8, 0.3);
    tone('sine', 367, 355, 1.4, 0.18);
    setTimeout(() => tone('triangle', 196, 190, 1.6, 0.22), 340);
  },
  // kő morajlik a falban, aztán a csapás
  rumble() {
    hiss(0.65, 0.7, 300);
    tone('sawtooth', 44, 62, 0.6, 0.3);
  },
  // a főnök belépője: mély dobütés, alóla emelkedő, súlyos kürt
  entrance() {
    tone('sine', 96, 27, 1.5, 0.9);
    hiss(1.1, 0.7, 240);
    for (const [f, v] of [
      [49, 0.2],
      [73.4, 0.13],
      [98.6, 0.1],
    ])
      tone('sawtooth', f, f * 0.97, 2.6, v, 0.5);
    tone('sine', 88, 25, 1.6, 0.9, 0.55);
    hiss(0.9, 0.5, 420, 'lowpass', 0.55);
  },
  // a dolgozó rabok csapásai: halkak, mert egyszerre többen is dolgoznak
  pickHit() {
    tone('triangle', rnd(1500, 1900), 880, 0.07, 0.045);
    hiss(0.05, 0.1, 3200, 'bandpass');
  },
  stoneHit() {
    tone('sine', rnd(130, 160), 60, 0.1, 0.14);
    hiss(0.09, 0.16, 1400);
  },
  chopHit() {
    tone('triangle', rnd(200, 250), 90, 0.08, 0.13);
    hiss(0.04, 0.09, 1900);
  },
  anvilHit() {
    const f = rnd(1150, 1250);
    tone('sine', f, f * 0.98, 0.32, 0.035);
    tone('sine', f * 1.51, f * 1.48, 0.2, 0.02);
    hiss(0.03, 0.09, 4200, 'highpass');
  },
  digHit() {
    hiss(0.13, 0.13, 900);
    tone('sine', 110, 70, 0.08, 0.07);
  },
  pourHiss() {
    hiss(1.3, 0.07, 3800, 'highpass');
    hiss(1.1, 0.05, 700);
  },
  slam() {
    hiss(0.4, 1, 700);
    tone('sine', 105, 30, 0.45, 0.8);
    hiss(0.2, 0.3, 3000);
  },
};
