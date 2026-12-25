// Modellek: csontozás, anyagminta, kopás. A vM szám az anyag (0 bőr, 1 szövet, 2 bőrfelszerelés, 3 fém, 5 haj…).
import { HEADER, NOISE } from './common.js';

export const vertex = `${HEADER}
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aB;
uniform mat4 uW,uB[16];uniform vec2 uC;uniform float uPS;uniform mat4 uSh;uniform int uShadow;
out vec3 vR,vN,vC;out float vA;flat out int vM;
void main(){vec3 p=aP*uPS;int b0=int(aB.x*255.+.5),b1=int(aB.y*255.+.5);mat4 B=uB[b0]*aB.z+uB[b1]*(1.-aB.z);vec4 w=uW*(B*vec4(p,1));vN=mat3(uW)*(mat3(B)*aN);vR=p;vC=aC.rgb;vM=int(aC.a*255.+.5);vA=aB.w;
if(uShadow==1){gl_Position=uSh*vec4(w.xyz,1);return;}gl_Position=vec4((w.x-uC.x)/192.-1.,1.-(w.y-uC.y)/108.,-w.z/64.,1);}`;

export const fragment = `${HEADER}
in vec3 vR,vN,vC;in float vA;flat in int vM;uniform vec4 uT;uniform vec3 uE;uniform float uF,uSd,uFade;uniform int uShadow;uniform vec3 uAx;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
${NOISE}
float hd(vec3 p){vec3 s=p+uSd;
 if(vM==0)return fb2(s*5.5)*.040+n3(s*2.1)*.022;
 if(vM==10)return fb2(s*6.)*.028+n3(s*vec3(2.,9.,9.))*.018;
 if(vM==1)return fb2(s*2.6)*.13+n3(s*8.)*.045;
 if(vM==2)return fb2(s*3.6)*.24+n3(s*1.1)*.2;
 if(vM==3)return fb2(s*2.3)*.2+n3(s*vec3(1.2,7.,7.))*.05+smoothstep(.55,.75,n3(s*1.1+3.))*.18;
 if(vM==5)return n3(s*vec3(9.,1.6,9.))*.10;
 if(vM==6){vec3 q=s*mix(vec3(2.6),vec3(.2),uAx);return fb2(q)*.7+n3(q*vec3(2.,2.,2.))*.12;}
 if(vM==7)return fb2(s*1.9)*.42+n3(s*6.)*.08;
 if(vM==9)return fb2(s*2.6)*.3;
 return fb2(s*3.)*.16;}
void main(){if(uShadow==1){o0=vec4(gl_FragCoord.z);return;}
 if(uFade<1.&&h1(vec3(floor(gl_FragCoord.xy),1.))>uFade)discard;
 vec3 n=normalize(vN);float e=.07;float h=hd(vR);vec3 g=vec3(hd(vR+vec3(e,0,0))-h,hd(vR+vec3(0,e,0))-h,hd(vR+vec3(0,0,e))-h)/e;g.y=-g.y;n=normalize(n-(g-n*dot(g,n))*.62);
 vec3 c=vC*.92;float sp=.06;if(vM==0)sp=.24+.16*n3(vR*2.);else if(vM==2)sp=.22;else if(vM==3)sp=.75*smoothstep(.34,.62,n3(vR*1.7+uSd+9.));else if(vM==5)sp=.26;else if(vM==10)sp=.40+.10*n3(vR*2.3+uSd);else if(vM==8)sp=.26;else if(vM==9)sp=.7;else if(vM==1)sp=.02;
 c*=vM==0?.90+.2*fb2(vR*1.3):.74+.52*fb2(vR*2.2+uSd);c=mix(vec3(dot(c,vec3(.33))),c,.92);
 if(vM==4){o0=vec4(0,0,0,0);o1=vec4(n*.5+.5,0);o2=vec4(vC*uT.a,1);return;}
 o0=vec4(sqrt(c*uT.rgb),sp);o1=vec4(n*.5+.5,uF);o2=vec4(uE,vA);}`;
