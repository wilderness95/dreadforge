// Retró kép: durva rács, kötött paletta, pöttyözött (Bayer-) átmenetek. Az utómunka (post.js) hívja.
// retró módban ennyire sötétedik a háttér, hogy a szereplők elváljanak tőle
export const RETRO_BACK = 0.58;

export const GRID = [320, 180]; // ennyi nagy képpontból áll a kép

// A választható színek, anyagonként a sötéttől a világosig.
const PALETTE = [
  '080605 150e0a 24160d 382111 502f17 6b401f 8a552a ad7038 cc9150 e6b878 f6e0b0', // föld, fa
  '1b1714 2f2823 473d35 65574a 897864 b0a084 d8cbb0', // kő, vászon
  '3a0f08 6e1a0c a8300f d9581a f38b2c ffc255 fff0a0', // tűz, láva
  '2c0a0e 5e1218 9c1f22 d6433a', // vér, zászló
  '13210f 26401a 45692a 74993c b0c763', // moha
  '08121c 0f2438 1a3f5c 2d678a 55a0c0 9ddbe8 e4fbff', // víz, jég
  '1b1026 3c2057 6f3b97 b377dc', // lila sugár
  '1a1c20 30343a 4e545b 787f86 a8aeb2 dadedf', // acél
  '7c4a34 a8694c cb9070 e8bc9a', // arc
]
  .join(' ')
  .split(' ')
  .filter((hex) => /^[0-9a-f]{6}$/.test(hex));

const vec = (hex) => [0, 2, 4].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(',');

export const RETRO = `
const vec3 PAL[${PALETTE.length}]=vec3[](${PALETTE.map((hex) => `vec3(${vec(hex)})`).join(',')});
float bayer(ivec2 p){int v=0;for(int i=0;i<3;i++){int s=2-i,x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<(2*s+1))|(y<<(2*s));}return (float(v)+.5)/64.-.5;}
vec3 fromPalette(vec3 c,ivec2 p){c=pow(clamp(c*1.3-.015,0.,1.),vec3(.86))+bayer(p)*.055;vec3 best=PAL[0];float least=9.;
 for(int i=0;i<${PALETTE.length};i++){vec3 d=c-PAL[i];float l=dot(d,vec3(.35,.55,.25)),e=dot(d*d,vec3(.8,1.,.7))+l*l*1.5;if(e<least){least=e;best=PAL[i];}}
 return best;}`;
