// A három helyszín fényei. A pályafájl theme mezője ennek a listának a sorszáma.
// ambientTop / ambientBottom: szórt fény felülről és alulról, key: fő fény, rim: a figurák peremfénye (piros, zöld, kék)
export const THEMES = [
  {
    name: 'bánya', // 0
    ambientTop: [0.29, 0.305, 0.37],
    ambientBottom: [0.15, 0.115, 0.095],
    key: [0.8, 0.84, 0.94],
    rim: [0.34, 0.4, 0.52],
  },
  {
    name: 'olvasztó', // 1
    ambientTop: [0.29, 0.25, 0.235],
    ambientBottom: [0.18, 0.105, 0.07],
    key: [0.84, 0.74, 0.66],
    rim: [0.5, 0.36, 0.28],
  },
  {
    name: 'fellegvár', // 2
    ambientTop: [0.3, 0.33, 0.42],
    ambientBottom: [0.14, 0.14, 0.16],
    key: [0.82, 0.9, 1.06],
    rim: [0.36, 0.42, 0.56],
  },
];
