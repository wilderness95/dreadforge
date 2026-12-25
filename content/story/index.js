// Képes történet a pályák között. Melyik pálya előtt melyik játszódik le: a pályafájl story mezője.
// Az end a játék végén jön, az endWithBlood akkor, ha Korom golyója rabot vagy túlélőt is megölt.
//
// Egy képkocka: { image, text, from?, to? }
//   image      fájl ebben a mappában (16:9)
//   from, to   lassú kameramozgás: [x %, y %, nagyítás]; nagyobb nagyítás nélkül ne tolódjon ki a kép széle
// A képeket a játék motorja rajzolja: tools/story/ (npm start, majd http://localhost:8080/tools/story/).
export const STORY = {
  akna: [
    {
      image: 'akna-1.webp',
      text: 'A Vaskorona láncra verte a hamuföldek népét. Aki bírta a munkát, a bányába került. Aki nem, azt soha többé nem látta senki.',
      from: [0, 1, 1.16],
      to: [0, 0, 1.03],
    },
    {
      image: 'akna-2.webp',
      text: 'Korom a korona katonája volt. Egy reggel azt parancsolták neki, hogy lőjön a láncon térdelőkre.',
      from: [2.5, 0, 1.08],
      to: [-2.5, 0, 1.12],
    },
    {
      image: 'akna-3.webp',
      text: 'Nem lőtt. Az ítélet: az akna, élete végéig.',
      from: [0, 0, 1.02],
      to: [0, 2, 1.18],
    },
    {
      image: 'akna-4.webp',
      text: 'Három évig hallgatta odalent a láncok csörgését. Ma éjjel elvette egy őr pisztolyát. És nem egyedül akar kijutni.',
      from: [-3, 0, 1.1],
      to: [3, 0, 1.1],
    },
  ],

  olvaszto: [
    {
      image: 'olvaszto-1.webp',
      text: 'Az akna rácsa mögött levegő van, és út fölfelé. Akiket Korom eloldott, most mások láncát verik le.',
      from: [3, 0, 1.1],
      to: [-3, 0, 1.1],
    },
    {
      image: 'olvaszto-2.webp',
      text: 'De a láncokat valahol öntik. Az olvasztó tüze éjjel-nappal ég.',
      from: [0, 0, 1.02],
      to: [0, 0, 1.14],
    },
    {
      image: 'olvaszto-3.webp',
      text: 'Aki lelassul, a hajcsár korbácsát kapja. Ott dolgozik annak a bátyja is, akit Korom az aknában kiszabadított.',
      from: [-2, 1, 1.14],
      to: [1, 0, 1.05],
    },
  ],

  vaskorona: [
    {
      image: 'vaskorona-1.webp',
      text: 'A kohó kihűlt. Ma már senki nem önt új láncot.',
      from: [2, 0, 1.14],
      to: [0, 0, 1.04],
    },
    {
      image: 'vaskorona-2.webp',
      text: 'A hegy tetején áll a fellegvár, a Vaskorona. Onnan jött a parancs, amelyet Korom megtagadott.',
      from: [-3, 0, 1.1],
      to: [3, 0, 1.1],
    },
    {
      image: 'vaskorona-3.webp',
      text: 'A Felvigyázó már tudja, ki jön érte. Nála van a láncok kulcsa.',
      from: [0, 0, 1.02],
      to: [0, 2, 1.2],
    },
  ],

  end: [
    {
      image: 'end-1.webp',
      text: 'A Felvigyázó elesett. A láncok kulcsa jó kezekbe került.',
      from: [0, 0, 1.14],
      to: [0, 0, 1.03],
    },
    {
      image: 'end-2.webp',
      text: 'Kijöttek a napfényre, akik már nem hitték, hogy van még ilyen.',
      from: [3, 0, 1.1],
      to: [-3, 0, 1.1],
    },
    {
      image: 'end-3.webp',
      text: 'A Vaskorona több egyetlen embernél, és ez a bánya csak az első volt. Korom megtölti a puskáját.',
      from: [0, 0, 1.16],
      to: [0, 0, 1.03],
    },
  ],

  endWithBlood: [
    {
      image: 'end-1.webp',
      text: 'A Felvigyázó elesett. A láncok kulcsa végre másnál van.',
      from: [0, 0, 1.14],
      to: [0, 0, 1.03],
    },
    {
      image: 'blood-2.webp',
      text: 'Kijutottak. De nem mindenki. Akit Korom golyója talált el, azt a társai hozták fel a hegyre.',
      from: [0, 0, 1.04],
      to: [2, 1, 1.16],
    },
    {
      image: 'blood-3.webp',
      text: 'Nem kérdezték, miért. Nem is szóltak hozzá. Ez a bánya csak az első volt, és Korom egyedül indult a következő felé.',
      from: [3, 0, 1.1],
      to: [-3, 0, 1.1],
    },
  ],
};
