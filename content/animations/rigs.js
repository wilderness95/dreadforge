// A bestiák csontváza: melyik csont melyiken lóg, és hol a forgáspontja a modell saját terében.
// Ebből dolgozik a szobrász (tools/sculpt/hound.js, wraith.js) és a mozgatásuk is (src/animation/rig.js).
export const RIGS = {
  // Véreb: x előre, y fel, z a néző felé
  hound: {
    hip: { at: [-9, 17.5, 0] },
    chest: { on: 'hip', at: [-3, 17.8, 0] },
    neck: { on: 'chest', at: [6.5, 19.5, 0] },
    head: { on: 'neck', at: [12, 23.6, 0] },
    jaw: { on: 'head', at: [14, 22.6, 0] },
    foreNear: { on: 'chest', at: [5.4, 16.5, 3.2] },
    pawNear: { on: 'foreNear', at: [3.6, 9.2, 3.5] },
    foreFar: { on: 'chest', at: [5.4, 16.5, -3.2] },
    pawFar: { on: 'foreFar', at: [3.6, 9.2, -3.5] },
    thighNear: { on: 'hip', at: [-9.8, 16.6, 2.8] },
    shinNear: { on: 'thighNear', at: [-6.8, 9.6, 3.2] },
    hockNear: { on: 'shinNear', at: [-12.2, 6.4, 3.3] },
    thighFar: { on: 'hip', at: [-9.8, 16.6, -2.8] },
    shinFar: { on: 'thighFar', at: [-6.8, 9.6, -3.2] },
    hockFar: { on: 'shinFar', at: [-12.2, 6.4, -3.3] },
    tail: { on: 'hip', at: [-13, 18.4, 0] },
  },
  // Falrém: a fal síkjában x jobbra, y fel, z a néző felé; az origó a hasadék közepe
  wraith: {
    waist: { at: [0, -3, -4] },
    chest: { on: 'waist', at: [0, 0, 1] },
    head: { on: 'chest', at: [0, 5.5, 8] },
    jaw: { on: 'head', at: [0, 5.4, 9.6] },
    armRight: { on: 'chest', at: [7.4, 4, 5.5] },
    foreRight: { on: 'armRight', at: [14.4, -3.6, 8] },
    handRight: { on: 'foreRight', at: [13.6, -17, 11] },
    armLeft: { on: 'chest', at: [-7.4, 4, 5.5] },
    foreLeft: { on: 'armLeft', at: [-14.4, -3.6, 8] },
    handLeft: { on: 'foreLeft', at: [-13.6, -17, 11] },
  },
};
export const boneIndex = (rig) => Object.fromEntries(Object.keys(RIGS[rig]).map((name, i) => [name, i]));
