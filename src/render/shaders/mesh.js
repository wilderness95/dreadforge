// Modellek: csontozás, anyagminta, kopás. A vM szám az anyag (0 bőr, 1 szövet, 2 bőrfelszerelés, 3 fém, 5 haj… 18 hó, 19 jég).
import { HEADER, NOISE } from './common.js';

export const vertex = `${HEADER}
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aB;
uniform mat4 uW,uB[16];uniform vec2 uC;uniform float uPS,uCut; // uCut: ami ennél mélyebben van, a víz alá simul
out vec3 vR,vN,vC;out float vA;flat out int vM;
void main(){vec3 p=aP*uPS;int b0=int(aB.x*255.+.5),b1=int(aB.y*255.+.5);mat4 B=uB[b0]*aB.z+uB[b1]*(1.-aB.z);vec4 w=uW*(B*vec4(p,1));w.y=min(w.y,uCut);vN=mat3(uW)*(mat3(B)*aN);vR=p;vC=aC.rgb;vM=int(aC.a*255.+.5);vA=aB.w;
gl_Position=vec4((w.x-uC.x)/192.-1.,1.-(w.y-uC.y)/108.,-w.z/64.,1);}`;

// Az árnyéktérképhez csak a mélység kell. Külön program, mert a modelleké nagy, és minden célfelületre újra lefordulna.
export const shadowVertex = `${HEADER}
layout(location=0) in vec3 aP;layout(location=3) in vec4 aB;uniform mat4 uW,uB[16],uSh;uniform float uPS,uCut;
void main(){mat4 B=uB[int(aB.x*255.+.5)]*aB.z+uB[int(aB.y*255.+.5)]*(1.-aB.z);vec4 w=uW*(B*vec4(aP*uPS,1));w.y=min(w.y,uCut);gl_Position=uSh*vec4(w.xyz,1);}`;

export const shadowFragment = `${HEADER}
void main(){}`;

export const fragment = `${HEADER}
in vec3 vR,vN,vC;in float vA;flat in int vM;uniform vec4 uT;uniform vec3 uE,uL;uniform float uF,uSd,uFade;uniform vec3 uAx;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
${NOISE}
// Minden mintát csak addig rajzolunk, amíg a képpontoknál durvább; ami finomabb lenne, az zajként vibrálna.
float px;
float keep(float f){return 1.-smoothstep(.28,.62,px*f);}
float nn(vec3 p,float f){return mix(.5,n3(p*f),keep(f));}
float ns(vec3 p,vec3 f){return mix(.5,n3(p*f),keep(max(f.x,max(f.y,f.z))));}
float f2(vec3 p,float f){return nn(p,f)*.6+mix(.5,n3(p*f*2.1+5.),keep(f*2.1))*.4;}
float hd(vec3 p){vec3 s=p+uSd;
 if(vM==0)return f2(s,5.5)*.026+nn(s,2.1)*.018+nn(s,15.)*.012;
 if(vM==10)return f2(s,6.)*.028+ns(s,vec3(2.,9.,9.))*.018;
 if(vM==1)return f2(s,2.6)*.12+nn(s,8.)*.045;
 if(vM==2)return f2(s,3.6)*.20+nn(s,1.1)*.2+nn(s,11.)*.03;
 if(vM==3)return f2(s,2.3)*.2+ns(s,vec3(1.2,7.,7.))*.05+smoothstep(.55,.75,nn(s,1.1))*.18;
 if(vM==5)return ns(s,vec3(9.,1.6,9.))*.10+ns(s,vec3(22.,2.,22.))*.05;
 if(vM==6){vec3 q=mix(vec3(2.6),vec3(.2),uAx);return (ns(s,q)*.6+ns(s,q*2.1)*.4)*.7+ns(s,q*2.)*.12;}
 if(vM==7)return f2(s,1.9)*.42+nn(s,6.)*.08;
 if(vM==9)return f2(s,2.6)*.3;
 // 11: vastag vászon, átlós szövéssel; 12: bordás kötés; 13: fegyveracél; 14: fényes festék; 15: sima bőr; 16: posztó; 17: kopott páncél
 if(vM==11)return f2(s,1.7)*.05+nn(s,9.)*.02+sin((s.x+s.z)*26.+s.y*44.)*.004*keep(8.5);
 if(vM==12)return f2(s,1.9)*.05+nn(s,12.)*.012+sin(atan(p.z,p.x)*64.)*.014*keep(5.);
 if(vM==13)return ns(s,vec3(1.,9.,9.))*.02+nn(s,2.3)*.03;
 if(vM==14)return f2(s,2.4)*.05;
 if(vM==17)return f2(s,1.5)*.10+smoothstep(.70,.78,f2(s,3.1))*-.05;
 if(vM==15)return f2(s,4.)*.05+nn(s,13.)*.022;
 if(vM==16)return f2(s,1.6)*.06+nn(s,11.)*.03+(sin(s.y*46.)+sin((s.x+s.z)*46.))*.003*keep(8.);
 if(vM==19)return f2(s,.55)*.5+nn(s,2.6)*.05;
 if(vM==18)return f2(s,.8)*.35+f2(s,4.5)*.05;
 return f2(s,3.)*.16;}
void main(){if(uFade<1.&&h1(vec3(floor(gl_FragCoord.xy),1.))>uFade)discard;
 px=length(fwidth(vR));
 vec3 n=normalize(vN);float e=max(.05,px*.6);float h=0.;vec3 g=vec3(0);
 // ciklusban, hogy a hosszú hd csak egyszer kerüljön a lefordított programba: négyszer annyi ideig fordulna
 for(int i=0;i<4;i++){vec3 o=vec3(i==1,i==2,i==3);float v=hd(vR+o*e);if(i==0)h=v;else g+=o*(v-h);}g/=e;g.y=-g.y;n=normalize(n-(g-n*dot(g,n))*.62);
 vec3 c=vC*.92;float sp=.06;if(vM==0)sp=.20+.14*n3(vR*2.);else if(vM==2)sp=.22;else if(vM==3)sp=.75*smoothstep(.34,.62,n3(vR*1.7+uSd+9.));else if(vM==13)sp=.62;else if(vM==14||vM==17)sp=.36;else if(vM==15)sp=.27;else if(vM==5)sp=.26;else if(vM==10)sp=.40+.10*n3(vR*2.3+uSd);else if(vM==8)sp=.26;else if(vM==9)sp=.7;else if(vM==1||vM==11||vM==12||vM==16)sp=.02;else if(vM==19)sp=.8;else if(vM==18)sp=.16+.5*smoothstep(.80,.88,nn(vR+uSd,7.));
 float t=f2(vR+uSd,2.2);
 if(vM==0)c*=.93+.14*f2(vR,1.3);
 else if(vM==11){float w=sin((vR.x+vR.z)*26.+vR.y*44.);c*=(.93+.14*t)*(1.+.07*w*keep(8.5))*(.92+.16*nn(vR,14.));}
 else if(vM==12)c*=(.93+.14*t)*(1.+.05*sin(atan(vR.z,vR.x)*64.)*keep(5.));
 else if(vM==13||vM==14)c*=.95+.10*t;
 else if(vM==17){
  // a páncél élein és foltokban lepattant a festék: sötét szegély, alatta fakó fém; lefelé koszcsíkok
  float edge=smoothstep(1.1,4.5,length(fwidth(vN))/px)*smoothstep(.45,.85,vA);
  float w=f2(vR+uSd,3.1)+edge*.27,chip=smoothstep(.77,.83,w),rim=smoothstep(.70,.77,w)*(1.-chip);
  float grime=smoothstep(.62,.30,ns(vR+uSd,vec3(1.7,.32,1.7)))*.42+smoothstep(.75,.25,vA)*.35;
  c*=.88+.24*t;c=mix(c,c*.45,rim*.8);c=mix(c,vec3(.022,.016,.012),grime);
  c=mix(c,mix(vec3(.125,.118,.105),vec3(.13,.065,.035),smoothstep(.5,.7,nn(vR+uSd,4.7))),chip*.85);
  sp=mix(.34*(1.-grime),.6,chip);}
 else if(vM==15)c*=(.90+.20*t)*(.95+.10*nn(vR,12.));
 else if(vM==16)c*=(.92+.16*t)*(.90+.20*nn(vR,15.));
 else if(vM==19)c*=.86+.28*f2(vR+uSd,.9);
 else if(vM==18)c*=.94+.12*t;
 else c*=.82+.36*t;
 c=mix(vec3(dot(c,vec3(.33))),c,.92);
 if(vM==4){o0=vec4(0,0,0,0);o1=vec4(n*.5+.5,0);o2=vec4(vC*uL*uT.a,1);return;}
 o0=vec4(sqrt(c*uT.rgb),sp);o1=vec4(n*.5+.5,min(uF*.4,.46)+(vM==0?.5:0.));o2=vec4(uE+(vM==19?vC*vC*.22*(1.-abs(n.z)):vec3(0)),vA);}`;
