// Melyik csont mozgatja a felületet: a két legközelebbi csont formája osztozik rajta, távolság szerint.
// list: [csont, forma][]; bones: csak ezek közül választhat; spread: milyen széles az átmenet
export const weighWith =
  (list) =>
  (p, bones, spread = 0.55) => {
    let a = [0, -1],
      b = [0, -1];
    for (const [bone, shape] of list) {
      if (bones && !bones.includes(bone)) continue;
      const w = Math.exp(-Math.max(-1, shape.distance(p)) / spread);
      if (w > a[1]) [a, b] = [[bone, w], a];
      else if (w > b[1]) b = [bone, w];
    }
    return [a[0], b[0], a[1] / (a[1] + b[1])];
  };
