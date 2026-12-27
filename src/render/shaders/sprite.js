// Láng, füst, vízesés, tócsa, fényfolt, torkolattűz. A k szám választ közülük.
// A k, sd, sz egy képen belül mindenütt ugyanaz, mégsem flat: azt a Windows egy külön programmal utánozza, ami lassú.
import { HEADER, NOISE } from './common.js';

export const vertex = `${HEADER}
layout(location=0) in vec4 aP;layout(location=1) in vec4 aS;layout(location=2) in vec4 aC;uniform vec2 uC;out vec2 q;out vec4 c;out float k,sd;out vec2 wp,sz;
void main(){vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=v;c=aC;k=aS.w;sd=aP.w;sz=aS.xy;vec2 l=v*aS.xy;float s=sin(aS.z),o=cos(aS.z);vec2 w=aP.xy+vec2(l.x*o-l.y*s,l.x*s+l.y*o);wp=w;gl_Position=vec4((w.x-uC.x)/192.-1.,1.-(w.y-uC.y)/108.,-aP.z/64.,1);}`;

export const fragment = `${HEADER}
in vec2 q;in vec4 c;in float k,sd;in vec2 wp,sz;uniform float uTm;out vec4 o;
${NOISE}
void main(){float r=dot(q,q);
 if(k<.5){float a=max(0.,1.-r);a*=a;o=vec4(c.rgb*a*c.a,0);}
 else if(k<1.5){float a=max(0.,1.-r)*smoothstep(.25,.75,fb(vec3(q*1.5+sd*9.,uTm*.35+sd)));o=vec4(c.rgb*a*c.a,a*c.a);}
 // szikra, nyomjelző: elöl kerek és forró, hátrafelé elvékonyodva kihűl
 else if(k<2.5){float t=q.x*.5+.5,w=mix(.18,1.,t*t),y=q.y/w,a=max(0.,1.-y*y);a*=a*smoothstep(0.,.8,t)*sqrt(max(0.,1.-smoothstep(.62,.98,t+y*y*.14)));o=vec4(mix(c.rgb,vec3(1.,.95,.85)*max(c.r,max(c.g,c.b)),a*a*.45)*a*c.a*1.25,0);}
 else if(k<3.5){float y=.5-q.y*.5;vec3 p=vec3(q.x*1.7,q.y*1.9+uTm*3.4,sd*7.+uTm*.5);float n=fb(p),m=fb(p*vec3(2.2,1.7,1.)+3.);float w=mix(.50,.06,pow(y,.8))*(1.+.35*sin(uTm*9.+sd));float x=q.x+(n-.5)*1.15*y;float f=smoothstep(w,w*.12,abs(x)-(m-.5)*.34*y)*smoothstep(1.02,.45,y+(m-.5)*.55)*smoothstep(-.02,.07,y);float t=f*(1.25-y*.85);vec3 h=mix(vec3(.55,.05,.0),vec3(1.,.33,.04),smoothstep(.12,.5,t));h=mix(h,vec3(1.,.78,.36),smoothstep(.5,1.05,t));o=vec4(h*f*c.a*2.1,f*.28);}
 // víz: egymás mögött lefutó, nyúlt fátylak, köztük átlátszó résekkel; a tetején sima, lefelé egyre habosabb
 else if(k<4.5){float x=wp.x-0.,top=q.y*.5+.5,Y=(q.y+1.)*sz.y,X=q.x*sz.x,fall=uTm*2.6-sqrt(Y+6.)*.62;
  float wob=(n3(vec3(X*.10,fall*1.1,sd+1.))-.5)*3.2*top;float a=0.,b=0.,f=0.;
  a=n3(vec3((X+wob)*.34,fall*1.5,2.+sd))*.6+n3(vec3((X+wob)*.95,fall*2.1,5.+sd))*.4;
  b=n3(vec3((X+wob*.6)*1.7,fall*2.7,9.+sd))*.55+n3(vec3((X+wob)*3.6,fall*3.6,13.+sd))*.45;
  f=n3(vec3(X*.8+wob,fall*5.2,21.+sd))*.5+n3(vec3(X*2.1,fall*8.5,31.+sd))*.5;
  float ed=smoothstep(1.,.74,abs(q.x)+(n3(vec3(fall*2.4,q.x>0.?3.:9.,sd))-.5)*.30*(.3+top)+(b-.5)*.16);
  float veil=smoothstep(.28,.72,a),str=smoothstep(.50,.80,b*.72+a*.30),foam=smoothstep(.60,.86,f*.62+b*.30+top*.14)*smoothstep(.05,.7,top),base=smoothstep(9.,0.,2.*sz.y-Y)*smoothstep(.25,.6,f*.7+.25);
  float lip=smoothstep(5.,0.,Y);
  vec3 w=vec3(.016,.030,.044)+vec3(.040,.074,.098)*veil+vec3(.135,.190,.220)*str+vec3(.33,.39,.42)*foam*.55+vec3(.34,.40,.43)*base*.6+vec3(.10,.14,.16)*lip;
  float al=(.42+.30*veil+.24*str+.35*foam+.3*base)*ed;al=min(al,.96);o=vec4(w*c.rgb*al,al*.95);}
 else if(k<5.5){float t=q.x*.5+.5,w=t*.98+.02;float a=smoothstep(w,w*.3,abs(q.y))*(1.-t)*(1.-t);o=vec4(c.rgb*a*c.a*(.6+.8*n3(vec3(wp*.1,uTm*.4))),0);}
 else if(k<6.5){float n=fb(vec3(wp*.09+vec2(uTm*2.,0),uTm*.15)),m=fb(vec3(wp*.25,uTm*.3));float top=smoothstep(-1.,-.8+.25*(m-.5),q.y);vec3 h=mix(vec3(.05,.01,.0),vec3(1.4,.38,.05),smoothstep(.45,.68,n*.7+m*.35));o=vec4(h*c.rgb*top*c.a,top);}
 else if(k<7.5){float a=max(0.,1.-r);float n=n3(vec3(q*4.+sd,uTm*22.));vec2 d=q;float f=smoothstep(.0,.9,a*(.55+.8*n));vec3 h=mix(vec3(1.,.32,.05),vec3(1.,.86,.55),smoothstep(.25,.8,f));o=vec4(h*f*c.a*2.6,0);}
 // 8: sugárhíd, 9: sugárkapu; c.a: mennyire ég. A két végéről nő össze a közepéig.
 else if(k<8.5){float u=abs(q.x)*sz.x,t=q.y*sz.y+3.,v=min(c.a,1.),m=v>=.93?1.:smoothstep(0.,.05,abs(q.x)-1.+v);float fl=n3(vec3(q.x*sz.x*.16,t*.5,uTm*2.4+sd)),run=smoothstep(.55,1.,sin(u*.42+uTm*9.));
  float slab=smoothstep(-.3,.1,t)*smoothstep(4.6,3.9,t),cell=smoothstep(.40,.5,abs(fract(q.x*sz.x/8.)-.5)),fk=.94+.06*sin(uTm*31.+sd);
  float top=exp(-t*t/.32),low=exp(-(t-4.2)*(t-4.2)/.16),up=exp(-max(-t,0.)/1.5)*step(t,0.),dn=exp(-max(t-4.2,0.)/2.6)*step(4.2,t);
  float tip=v<.93?exp(-abs(abs(q.x)-1.+v)*sz.x*.5)*exp(-(t-2.)*(t-2.)/9.):0.;
  vec3 h=c.rgb*(slab*(.30+.34*fl+.55*run+.35*cell)+low*.75+up*.34+dn*.30*(.6+.8*fl))+mix(c.rgb,vec3(1.),.62)*(top*1.35+slab*run*.22);h=h*m+mix(c.rgb,vec3(1.),.7)*tip*2.2;o=vec4(h*fk*min(c.a*1.3,1.),slab*m*.35);}
 else if(k<9.5){float x=q.x*sz.x,y=q.y*sz.y,v=min(c.a,1.),m=v>=.93?1.:smoothstep(0.,.05,abs(q.y)-1.+v);float core=0.,halo=0.;
  for(int i=0;i<3;i++){float w=(n3(vec3(y*.30,uTm*8.,float(i)*3.+sd))-.5)*2.1+(n3(vec3(y*.9,uTm*15.,float(i)*5.+sd))-.5)*.9,d=abs(x-(float(i)-1.)*5.6-w);core+=exp(-d*d/.22);halo+=exp(-d/1.7);}
  float g=fract(y/13.+uTm*.55+n3(vec3(x*.22,uTm*3.,sd))*.32)-.5,arc=exp(-g*g*169./.10)*smoothstep(6.4,5.,abs(x))*smoothstep(.45,.75,n3(vec3(floor(y/13.+uTm*.55)*3.,uTm*5.,sd+4.)));
  float film=smoothstep(8.5,5.,abs(x))*(.07+.13*n3(vec3(x*.3,y*.12-uTm*3.,sd)));
  o=vec4((c.rgb*(halo*.42+film+arc*.7)+mix(c.rgb,vec3(1.),.66)*(core*1.25+arc*.4))*m*c.a,film*.5*m);}
 // tócsa: hullámzó felszín, rajta békalencse, lefelé egyre sűrűbb iszap; a partja és az alja egyenetlen
 else if(k<10.5){float Y=(q.y+1.)*sz.y-4.,X=wp.x,wv=(n3(vec3(X*.09,uTm*.7,sd))-.5)*1.7+sin(X*.31+uTm*1.9)*.32+sin(X*.17-uTm*1.3)*.34,d=Y-wv;
  float side=sz.x-abs(q.x)*sz.x,bank=side-max(Y,0.)*(.5+1.5*n3(vec3(Y*.16,q.x>0.?4.:8.,sd))),bed=2.*sz.y-4.-Y-13.*n3(vec3(X*.055,2.,sd))-4.*n3(vec3(X*.21,6.,sd));
  float mur=n3(vec3(X*.05+uTm*.05,Y*.12,uTm*.12+sd))*.6+n3(vec3(X*.16-uTm*.07,Y*.3,uTm*.2+5.))*.4,ray=smoothstep(.55,.85,n3(vec3(X*.12+Y*.05,uTm*.35,9.)))*smoothstep(13.,1.,d);
  float line=exp(-d*d/.5),under=exp(-max(d,0.)/2.6)*step(0.,d);
  float weed=smoothstep(.50,.62,n3(vec3(X*.11+sin(uTm*.2)*.4,1.,sd+3.))),bump=n3(vec3(X*.9,3.,sd))*1.5,pad=weed*smoothstep(-1.1-bump*.5,-.5-bump*.4,d)*smoothstep(1.7,.9,d);
  vec3 h=c.rgb*(.20+.55*mur+.45*ray)*mix(1.,.34,smoothstep(1.,14.,d))+c.rgb*1.5*under*.5+mix(c.rgb,vec3(.8,.9,.85),.45)*line*.55;
  vec3 g=mix(vec3(.05,.085,.02),vec3(.16,.23,.055),n3(vec3(X*1.4,Y*1.4,sd)));h=mix(h,g,pad);
  float al=smoothstep(-.35,.25,d)*mix(.70,.985,smoothstep(0.,8.,d));al=max(al,pad)*smoothstep(0.,4.,bank)*smoothstep(0.,6.,bed)*c.a;o=vec4(h*al,al);}
 // 11: folt a falon (vér, korom), szakadozott széllel; 12: golyóütötte lyuk, világosabb, lepattogzott peremmel
 else if(k<11.5){float n=fb(vec3(q*2.2,sd)),m=n3(vec3(q*7.,sd+4.)),a=smoothstep(1.,.35,r+(n-.5)*1.7+(m-.5)*.5)*smoothstep(1.,.75,r);o=vec4(c.rgb*a*c.a,a*c.a);}
 // 13: padlón ülő köd, lassan sodródó foszlányokkal
 else if(k>12.5){float e=(1.-abs(q.x))*sz.x,y=q.y*.5+.5,n=n3(vec3(wp.x*.021+uTm*.05,wp.y*.05-uTm*.03,sd))*.62+n3(vec3(wp.x*.062-uTm*.09,wp.y*.13,sd+uTm*.07))*.38;float a=smoothstep(.30,.78,n)*smoothstep(0.,.75,y)*smoothstep(1.,.86,y)*smoothstep(0.,26.,e)*c.a;o=vec4(c.rgb*a,a*.72);}
 else{float e=.42+.30*n3(vec3(q*2.4,sd)),d=sqrt(r),a=smoothstep(1.,.8,d/(e+.42)),pit=smoothstep(e+.06,e-.12,d);vec3 h=mix(vec3(.13,.115,.10)*(.7+.7*smoothstep(.6,-.6,q.x+q.y)),c.rgb,pit);a*=c.a*mix(.75,1.,pit);o=vec4(h*a,a);}
}`;
