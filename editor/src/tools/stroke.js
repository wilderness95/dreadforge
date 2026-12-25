// Húzás csempéről csempére: a két pont közötti csempéket is végigjárja.
export function cellsBetween(a, b) {
  const steps = Math.max(Math.abs(b.c - a.c), Math.abs(b.r - a.r)),
    list = [];
  for (let i = steps ? 1 : 0; i <= steps; i++)
    list.push({
      c: Math.round(a.c + ((b.c - a.c) * i) / (steps || 1)),
      r: Math.round(a.r + ((b.r - a.r) * i) / (steps || 1)),
    });
  return list;
}

let count = 0;
// Egy egérhúzás minden változása egyetlen visszavonható lépés.
export const strokeKey = () => 'stroke' + ++count;
