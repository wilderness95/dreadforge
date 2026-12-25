// Szikla- és téglafal. A BR kapcsoló választ: 0 szikla, 1 tégla.
import { HEADER, NOISE } from './common.js';

export const fragment = `${HEADER}
in vec2 uv;uniform vec2 uC,uMS;uniform sampler2D uM;uniform float uSd,uTh;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
${NOISE}
float sol(vec2 c){if(c.x<0.||c.y<0.||c.x>=uMS.x||c.y>=uMS.y)return 1.;return textureLod(uM,(c+.5)/uMS,0.).r;}
float sdf(vec2 p){vec2 c=floor(p/24.);float s=70.,a=70.;for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec2 k=c+vec2(i,j),q=k*24.;float d=length(max(max(q-p,p-q-24.),0.));if(sol(k)>.5)s=min(s,d);else a=min(a,d);}return s>0.?s:-a;}
float lumps(vec2 p,float s){vec2 g=floor(p),f=fract(p);float m=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(i,j);vec2 r=o+vec2(h1(vec3(g+o,s)),h1(vec3(g+o,s+7.)))*.9-f;m=min(m,dot(r,r)*(.75+.6*h1(vec3(g+o,s+3.))));}return 1.-min(m,1.);}
#if BR
float brickH(vec2 p){float r=floor(p.y/12.),w=24.+5.*mod(r*7.,3.);vec2 e=vec2(fb(vec3(p*.35,uSd))-.5,fb(vec3(p*.35,uSd+4.))-.5)*2.6;vec2 q=p+e;r=floor(q.y/12.);float x=q.x+mod(r,2.)*w*.5,k=floor(x/w);vec2 f=vec2(mod(x,w),mod(q.y,12.));float d=min(min(f.x,w-f.x),min(f.y,12.-f.y)),id=h1(vec3(k,r,uSd));
 float cr=abs(fb(vec3(p*.075,uSd+id*9.))-.5),chip=smoothstep(.56,.72,fb(vec3(p*.13,id*30.)));return smoothstep(0.,1.5,d)*2.6*(1.-chip*.75)+fb(vec3(p*.4,uSd))*2.4+id*1.5-smoothstep(.022,0.,cr)*2.2-chip*1.6+n3(vec3(p*1.5,2.))*.45;}
#else
float rockH(vec2 p){vec3 q=vec3(p,uSd);vec2 w=p+vec2(fb(q*.11)-.5,fb(q*.11+40.)-.5)*13.;float big=1.-abs(2.*fb(vec3(w*.045,uSd+3.))-1.);
 float a=lumps(w/vec2(10.5,8.),uSd),b=lumps(w/vec2(4.6,3.7)+9.,uSd+5.),k=smoothstep(.35,.65,n3(vec3(p*.05,uSd+8.)));float c=lumps(w/vec2(21.,15.)+4.,uSd+2.);return big*2.2+c*3.2+mix(b*2.8,a*4.6+b*.8,k)+fb(vec3(p*.5,uSd))*2.1+n3(vec3(p*1.8,uSd))*.4;}
#endif
#if BR
#define H brickH
#else
#define H rockH
#endif
void main(){vec2 u=vec2(uv.x*384.,(1.-uv.y)*216.),p=u+uC,c=floor(p/24.),f=p-c*24.;float d=sdf(p);
 float top=0.;if(sol(c)>.5&&sol(c-vec2(0,1))<.5&&f.y<9.)top=1.-f.y/9.;if(sol(c)<.5&&sol(c+vec2(0,1))>.5&&f.y>15.)top=1.;
 float e=d+(fb(vec3(p*.16,uSd))-.5)*mix(10.,.5,top)+.6*(1.-top);float z,ao=1.,sp,flat_=0.;vec3 col,n;float E=.45;
 float wall=fb(vec3(p*.042,uSd+50.))+smoothstep(30.,0.,d)*.42+(n3(vec3(p*.016,uSd+9.))-.5)*.6;
 vec3 A,B;if(uTh<.5){A=vec3(.060,.034,.020);B=vec3(.20,.122,.074);}else if(uTh<1.5){A=vec3(.052,.030,.021);B=vec3(.185,.108,.070);}else{A=vec3(.060,.060,.064);B=vec3(.185,.182,.186);}
 float dirt=smoothstep(.4,.7,fb(vec3(p*.028,uSd+20.))),st=smoothstep(.5,.8,fb(vec3(p.x*.25,p.y*.02,uSd)));
 int L=e<0.?0:wall>.60?1:2;vec2 q=L==0?p:L==1?p+vec2(190.,77.):p*.9+vec2(40.,300.);float h=H(q),hx=H(q+vec2(E,0)),hy=H(q+vec2(0,E));n=normalize(vec3(-(hx-h)/E,-(hy-h)/E,L==0?.95:1.05));
 if(L==0){z=-9.+h*.35;col=mix(A,B,smoothstep(1.,uTh>1.5?8.:11.,h));col*=mix(1.,.55,dirt)*(1.-.35*st);col=mix(col,vec3(.085,.10,.045)*1.1,smoothstep(.56,.75,fb(vec3(p*.06,uSd+77.)))*.45);
  float deep=smoothstep(8.,40.,-d);ao=mix(1.,.10+.45*smoothstep(.42,.66,n3(vec3(p*.03,uSd+3.))),deep)*(.35+.65*smoothstep(1.,uTh>1.5?6.:9.,h));if(top>0.){float l=smoothstep(.55,1.,top);col=mix(col,B*1.05,l*.5);n=normalize(mix(n,vec3(n.x*.6,-1.,.35),l*.75));ao=max(ao,.75*l);}
  if(sol(c+vec2(0,1))<.5)ao*=1.-.75*smoothstep(8.,24.,f.y);sp=.20*smoothstep(.45,.75,n3(vec3(p*.09,4.)));}
 else if(L==1){z=-25.+h*.4;col=mix(A,B,smoothstep(1.,10.,h))*.72*mix(1.,.5,dirt);ao=smoothstep(.60,.70,wall)*.8+.2;ao*=.35+.65*smoothstep(1.,8.,h);sp=.14;}
 else{z=-44.+h*.4;col=uTh<.5?mix(vec3(.010,.015,.021),vec3(.058,.080,.105),smoothstep(3.,12.,h)):uTh<1.5?mix(vec3(.02,.010,.010),vec3(.14,.060,.045),smoothstep(3.,12.,h)):mix(vec3(.011,.013,.020),vec3(.060,.070,.092),smoothstep(3.,12.,h));
  ao=(.12+.88*smoothstep(.36,.62,fb(vec3(p*.024,uSd+21.))))*(.55+.45*smoothstep(.60,.46,wall));sp=.10;}
 if(e>0.){float cd=99.;for(int i=1;i<4;i++)if(sol(c-vec2(0,i))>.5){cd=f.y+float(i-1)*24.;break;}ao*=.18+.82*smoothstep(0.,26.,cd);ao*=.45+.55*smoothstep(0.,14.,e);}
 o0=vec4(sqrt(col),sp);o1=vec4(n*.5+.5,0);o2=vec4(0,0,0,ao);gl_FragDepth=(-z/64.)*.5+.5;}`;
