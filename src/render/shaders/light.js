// Fények, árnyék, köd: a G-bufferből kész kép.
import { HEADER, NOISE } from './common.js';

export const fragment = `${HEADER}
in vec2 uv;uniform sampler2D g0,g1,g2,gd;uniform highp sampler2D s0,s1;uniform vec2 uC,uPx;uniform mat4 uSh;uniform vec4 uLP[20],uLC[20];uniform int uN;uniform vec3 uA0,uA1,uK,uKL,uRim;uniform float uSky,uBack;out vec4 o;
${NOISE}
// lágy szélű árnyék: 3×3 minta, a szomszédos képpontok között átmenettel
float sh(highp sampler2D m,vec3 q){vec2 R=vec2(textureSize(m,0)),u=q.xy*R-.5,i=floor(u),f=u-i;float s=0.;for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){vec2 w=vec2(x==-1?1.-f.x:x==2?f.x:1.,y==-1?1.-f.y:y==2?f.y:1.);s+=w.x*w.y*step(q.z-.005,textureLod(m,(i+vec2(x,y)+.5)/R,0.).r);}return s/9.;}
float Z(vec2 u){return -(textureLod(gd,u,0.).r*2.-1.)*64.;}
void main(){vec4 a=texture(g0,uv),b=texture(g1,uv),e=texture(g2,uv);float z=Z(uv);vec3 P=vec3(uv.x*384.,(1.-uv.y)*216.,z),N=normalize(b.xyz*2.-1.);vec3 al=a.rgb*a.rgb;
 // a távoli tájkép saját fényével látszik, nem világítjuk meg (rock.js)
 if(b.a>.99){o=vec4(al*uSky,1);return;}
 float sp=a.a,ao=e.a;
 // b.a: a perem fénye, 0,5 fölött bőr; a bőrben szétszóródik a fény, ezért ott lágyabb és vörösebb az átmenet
 float skin=step(.48,b.a),rim=(b.a-.5*skin)/.4;vec3 wr=skin*vec3(.26,.14,.10);
 float oc=0.;for(int i=0;i<8;i++){float t=float(i)*.785+h1(vec3(gl_FragCoord.xy,3.))*.8,r=i%2==0?2.6:6.5;float dz=Z(uv+vec2(cos(t),sin(t))*r/vec2(384.,216.))-z;oc+=smoothstep(.4,3.,dz)*smoothstep(26.,7.,dz);}ao*=1.-oc*.085;
 vec4 q=uSh*vec4(P.xy+uC,z,1);vec3 sq=q.xyz*.5+.5;float s=min(sh(s0,sq),sh(s1,sq));
 vec3 c=al*mix(uA0,uA1,N.y*.5+.5)*ao;vec3 kd=max((dot(N,uKL)+wr)/(1.+wr),0.);
 // a csiszolt fém a környezetét tükrözi: fent világos, a láthatáron sötét sáv, alul derengés
 float met=smoothstep(.5,.6,sp)*step(.01,b.a);vec3 V=2.*N.z*N-vec3(0,0,1);c*=1.-.55*met;c+=met*ao*(al*.8+.03)*(uA0*3.2*smoothstep(.05,-.75,V.y)+uA1*3.*smoothstep(.1,.8,V.y)+uK*.26*smoothstep(.70,.95,dot(V,normalize(vec3(-.55,-.62,.55))))*s);vec3 Hk=normalize(uKL+vec3(0,0,1));c+=uK*(al*kd+sp*.55*pow(max(dot(N,Hk),0.),sp>.5?34.:14.))*s*(.25+.75*ao);
 for(int i=0;i<uN;i++){vec3 d=uLP[i].xyz-P;float r2=dot(d,d),R=uLP[i].w,x=clamp(1.-r2/(R*R),0.,1.);if(x<=0.)continue;float at=x*x/(1.+r2/(R*R)*7.);vec3 L=d/sqrt(r2);float dl=dot(N,L);vec3 nl=max((dl+wr)/(1.+wr),0.);vec3 Hh=normalize(L+vec3(0,0,1));c+=uLC[i].rgb*at*(al*nl+sp*.5*pow(max(dot(N,Hh),0.),sp>.5?30.:12.)*max(dl,0.))*(.2+.8*ao);}
 if(rim>.2){float f=1.-max(N.z,0.);c+=uRim*pow(f,2.6)*(.35+.65*max(-N.y,0.)+.3*abs(N.x))*rim*(al*2.2+.035);}
 float dust=smoothstep(-14.,-46.,z);c=mix(c,c*.72+uA0*.012,dust);
 // uBack: a hátsó fal és a díszek sötétítése, fakítása, hogy a szereplők elváljanak tőle; akinek peremfénye van, az nem sötétül, hanem kicsit világosabb
 float far=smoothstep(.5,-7.,z)*(1.-smoothstep(.05,.25,rim));c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),far*(1.-uBack)*.6);c*=mix(1.,uBack,far)*(1.+.28*smoothstep(.05,.25,rim));o=vec4(c+e.rgb*2.2,1);}`;
