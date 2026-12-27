// Élsimítás, színezés, szemcse, sérülés vörös kerete; retró módban nagy képpontok és kevés szín.
import { HEADER, NOISE } from './common.js';
import { GRID, RETRO } from './retro.js';

export const fragment = `${HEADER}
in vec2 uv;uniform sampler2D uX,uY;uniform vec2 uPx;uniform vec3 uZoom;uniform vec3 uFocus;uniform vec4 uWet[8];uniform vec2 uWave[8];uniform vec4 uGloss;uniform int uWetN;uniform float uTm,uDim,uHurt,uSS,uVig,uRetro;out vec4 o;
${NOISE}${RETRO}
vec3 T(vec2 u){vec3 c=textureLod(uX,u,0.).rgb+textureLod(uY,u,0.).rgb*.9;c*=1.55;c=(c*(2.2*c+.05))/(c*(1.85*c+.62)+.10);return c;}
// a kép melyik pontja kerül ide: közelítéskor (uZoom: a közepe és a kicsinyítés) beljebb eső
vec2 at;
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 fxaa(){vec3 m=T(at),a=T(at+vec2(-1,-1)*uPx*.5),b=T(at+vec2(1,-1)*uPx*.5),c=T(at+vec2(-1,1)*uPx*.5),d=T(at+vec2(1,1)*uPx*.5);float la=lu(a),lb=lu(b),lc=lu(c),ld=lu(d),lm=lu(m),mn=min(lm,min(min(la,lb),min(lc,ld))),mx=max(lm,max(max(la,lb),max(lc,ld)));
 vec2 g=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld));float r=max((la+lb+lc+ld)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-6.,6.)*uPx;vec3 A=.5*(T(at+g*(-1./6.))+T(at+g*(1./6.))),B=A*.5+.25*(T(at-g*.5)+T(at+g*.5));float lB=lu(B);return (lB<mn||lB>mx)?A:B;}
// a nagyobb belső kép lekicsinyítése: a képpontot lefedő mintákat átlagoljuk
vec3 shrink(){vec3 s=vec3(0);for(int y=0;y<3*uOne;y++)for(int x=0;x<3*uOne;x++)s+=T(at+(vec2(x,y)-1.)*uPx*.36);return s/9.;}
// uFocus: kitérés után hideg, fakó a kép, csak Korom körül marad színes (x, y: hol áll; z: mennyire)
// egy nagy képpont színe: a közepe környékéről vett minták átlaga
const vec2 GRID=vec2(${GRID.map((n) => n + '.').join(',')});
vec3 block(vec2 mid){vec3 s=vec3(0);for(int y=0;y<3*uOne;y++)for(int x=0;x<3*uOne;x++)s+=T(mid+(vec2(x,y)-1.)*.27/GRID);return s/9.;}
// Nedves padló: ami fölötte van, fejjel lefelé, hullámozva és halványodva látszik benne. uGloss: színe és ereje
const float DEEP=11.;
vec3 mirror(vec3 k){vec2 P=vec2(at.x*384.,(1.-at.y)*216.);
 for(int i=0;i<uWetN;i++){vec4 w=uWet[i];float d=P.y-w.z-.4;if(d<0.||d>DEEP||P.x<w.x||P.x>w.y)continue;
  float side=min(P.x-w.x,w.y-P.x),n=n3(vec3(P.x*.16,w.w,2.)),deep=DEEP*(.42+.58*n)*smoothstep(0.,16.,side);if(d>deep)continue;
  float r=abs(P.x-uWave[i].x),t=uWave[i].y,ring=sin(r*1.1-t*26.)*exp(-abs(r-t*30.)*.22)*exp(-t*2.6)*1.6;
  vec2 q=vec2(P.x+sin(d*1.7+uTm*1.8+P.x*.05)*(.25+d*.07)+ring*.7,w.z-d*1.7-1.+ring);
  vec3 m=T(vec2(q.x/384.,1.-q.y/216.))*uGloss.rgb;float edge=1.-smoothstep(deep*.45,deep,d);
  k=mix(k,k*.45+m,edge*uGloss.a);k+=uGloss.rgb*(.05+.10*max(ring,0.))*edge*exp(-d*d*2.);}
 return k;}
void main(){bool retro=uRetro>.5;vec2 cell=floor(uv*GRID);at=uZoom.xy+((retro?(cell+.5)/GRID:uv)-.5)*uZoom.z;vec3 k=retro?block(at):uSS>1.2?shrink():fxaa();
 k=clamp(mirror(k),0.,1.);float l=lu(k);k=mix(vec3(l),k,retro?.80:mix(.64,.84,smoothstep(.55,.85,l)));k=mix(k,k*vec3(.90,.97,1.08),(1.-smoothstep(0.,.35,l))*.7);k=mix(k,k*vec3(1.05,1.,.93),smoothstep(.3,.8,l));if(!retro)k=pow(k,vec3(1.14));vec2 v=uv-.5;k*=1.-smoothstep(.16,.62,dot(v,v)*1.7)*.86*uVig;if(!retro)k+=(h1(vec3(gl_FragCoord.xy,floor(uTm*24.)))-.5)*(.014*(1.-l)+.006);if(uFocus.z>0.){vec2 h=(at-uFocus.xy)*vec2(1.78,1.);k=mix(k*(1.+.25*uFocus.z),vec3(l*l*1.25+l*.12)*vec3(.70,.92,1.18),uFocus.z*(.12+.78*smoothstep(.12,.42,length(h))));}k=mix(k,vec3(l*.5+.05,0,0),uHurt*smoothstep(.05,.45,dot(v,v)));k=max(k*uDim,0.);if(retro)k=fromPalette(k,ivec2(cell));o=vec4(k,1);}`;
