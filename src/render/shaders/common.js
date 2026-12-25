// Minden shader közös eleje és a zajfüggvények.
//
// uOne értéke mindig 1 (gl.js állítja be), és a ciklusok végét szorozza. Windowson a böngésző a DirectX fordítóját
// használja, amely az ismert hosszúságú ciklusokat kibontja: a kőzet programja így 10 másodpercig fordult.
export const HEADER = '#version 300 es\nprecision highp float;precision highp int;';

export const NOISE = `uniform int uOne;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// egyszerre a kocka mind a nyolc sarkát számolja: a: az elülső, b: a hátsó négy
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 X=fract((i.x+vec4(0,1,0,1))*.1031),Y=fract((i.y+vec4(0,0,1,1))*.1031);vec2 Z=fract((i.z+vec2(0,1))*.1031);
 vec4 y=Y*(Y+31.32),a=X*(Z.x+31.32)+y+Z.x*(X+31.32),b=X*(Z.y+31.32)+y+Z.y*(X+31.32);
 a=mix(fract((X+a+(Y+a))*(Z.x+a)),fract((X+b+(Y+b))*(Z.y+b)),f.z);a.xy=mix(a.xz,a.yw,f.x);return mix(a.x,a.y,f.y);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<4*uOne;i++){s+=a*n3(p);p=p*2.03+vec3(7.1,3.3,9.7);a*=.5;}return s/.9375;}
float fb2(vec3 p){return (n3(p)*.6+n3(p*2.1+5.)*.4);}`;
