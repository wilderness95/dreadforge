// Hogyan fogja Korom a fegyvereit. A helyek a fegyver terében: [előre a cső mentén, felfelé].
//   near: a markolat, ahol a jobb keze fogja; far: ahol a bal
//   cup: a bal kéz a jobbat fogja körül (pisztoly), különben alulról tartja a fegyvert
//   reach: célzáskor ennyivel tolja előrébb, feljebb
//   rest: így tartja pihenéskor; ha nincs megadva, a vállára veszi
//   kick: a visszarúgás ereje; pump: lövés után pumpál
//   behind: hátralövéskor ennyivel van messzebb a csőtorkolat, mint előre célozva
//   holster: ha mindkét keze foglalt, a combjára csatolja, különben a hátára
export const HOLDS = {
  shotgun: { near: [-1.2, -0.75], far: [6.7, -0.35], reach: [0, 0], kick: 1, pump: true, behind: 13 },
  pistol: {
    near: [-1.35, -0.95],
    far: [-1.15, -1.25],
    cup: true,
    reach: [6.5, 0.6],
    rest: { gx: 1.2, gh: -13.6, gz: 5.6, ga: -1.15, ow: 0 },
    kick: 0.55,
    behind: 7,
    holster: true,
  },
  machinegun: {
    near: [-1.3, -0.95],
    far: [7.1, -0.15],
    reach: [0.4, 0],
    rest: { gx: 1.6, gh: -9.4, gz: 3.2, ga: -0.42, ow: 1 },
    kick: 0.42,
    behind: 13,
  },
  riveter: {
    near: [-1.3, -0.95],
    far: [7.2, -0.25],
    reach: [0.4, 0],
    rest: { gx: 1.6, gh: -9.6, gz: 3.4, ga: -0.44, ow: 1 },
    kick: 1.15,
    behind: 13,
  },
  flamer: {
    near: [-1.4, -0.95],
    far: [7.2, -0.3],
    reach: [0.4, -0.6],
    rest: { gx: 1.6, gh: -9.6, gz: 3.6, ga: -0.4, ow: 1 },
    kick: 0.12,
    behind: 13,
  },
};
export const holdOf = (e) => HOLDS[e.weapon] ?? HOLDS.shotgun;
