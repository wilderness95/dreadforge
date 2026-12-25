// Rövidítések az oldal elemeihez.

export const $ = (i) => document.getElementById(i);

export const makeCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
