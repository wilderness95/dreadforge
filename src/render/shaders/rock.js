// A pálya kőzete. A BR kapcsoló választ mintát: 0 szikla, 1 tégla, 2 gyökérszövet, 3 réteges homokkő.
// Három réteg egymás mögött: a tömör fal (L 0), a közeli hátsó fal foltjai (L 1), és a mélység (L 2). A mélység vagy
// kőzet, vagy a stílus távoli tájképe (content/textures/backdrops.js). A színek a content/themes/ fájljaiból jönnek.
import { HEADER, NOISE } from './common.js';

export const BRIDGE = 10; // a mélység fölött átfutó hidak vastagsága (room/depths.js)

export const fragment = `${HEADER}
in vec2 uv;uniform vec2 uC,uMS;uniform sampler2D uM,uX;uniform float uSd;uniform vec3 uDark,uLight,uFarD,uFarL;
// uVein: a kő mélyén izzó erek (kristály, láva, jég); a: mennyi
// uGrow: moha a kövön, uCover: ami a felfelé néző lapokra rakódik (hó, homok); a: mennyi
uniform vec4 uGrow,uCover,uVein;uniform float uNear,uIce,uSky,uWide;
// uHole: nyílások a közeli hátsó falban (közép, fél méretek), mögöttük a mélység óriásai mozognak; uWide: átvonul-e valami
uniform vec4 uHole[2];
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
${NOISE}
float sol(vec2 c){if(c.x<0.||c.y<0.||c.x>=uMS.x||c.y>=uMS.y)return 1.;return textureLod(uM,(c+.5)/uMS,0.).r;}
// zárt-e a hely: ott a tájkép helyett szikla a háttér
float shut(vec2 c){return c.x<0.||c.y<0.||c.x>=uMS.x||c.y>=uMS.y?1.:textureLod(uM,(c+.5)/uMS,0.).g;}
// keskeny híd: a csempének csak a felső ${BRIDGE} képpontja kő, alatta át lehet látni
float thin(vec2 c){return c.x<0.||c.y<0.||c.x>=uMS.x||c.y>=uMS.y?0.:textureLod(uM,(c+.5)/uMS,0.).b;}
float box(vec2 p,vec2 q,vec2 h){return length(max(max(q-p,p-q-h),0.));}
float sdf(vec2 p){vec2 c=floor(p/24.);float s=70.,a=70.;for(int j=-2;j<3*uOne;j++)for(int i=-2;i<3*uOne;i++){vec2 k=c+vec2(i,j),q=k*24.;float t=thin(k)>.5?${BRIDGE}.:24.;if(sol(k)>.5){s=min(s,box(p,q,vec2(24,t)));if(t<24.)a=min(a,box(p,q+vec2(0,t),vec2(24,24.-t)));}else a=min(a,box(p,q,vec2(24)));}return s>0.?s:-a;}
float lumps(vec2 p,float s){vec2 g=floor(p),f=fract(p);float m=9.;for(int j=-1;j<2*uOne;j++)for(int i=-1;i<2*uOne;i++){vec2 o=vec2(i,j);vec2 r=o+vec2(h1(vec3(g+o,s)),h1(vec3(g+o,s+7.)))*.9-f;m=min(m,dot(r,r)*(.75+.6*h1(vec3(g+o,s+3.))));}return 1.-min(m,1.);}
#if BR==1
float brickH(vec2 p){float r=floor(p.y/12.),w=24.+5.*mod(r*7.,3.);vec2 e=vec2(fb(vec3(p*.35,uSd))-.5,fb(vec3(p*.35,uSd+4.))-.5)*2.6;vec2 q=p+e;r=floor(q.y/12.);float x=q.x+mod(r,2.)*w*.5,k=floor(x/w);vec2 f=vec2(mod(x,w),mod(q.y,12.));float d=min(min(f.x,w-f.x),min(f.y,12.-f.y)),id=h1(vec3(k,r,uSd));
 float cr=abs(fb(vec3(p*.075,uSd+id*9.))-.5),chip=smoothstep(.56,.72,fb(vec3(p*.13,id*30.)));return smoothstep(0.,1.5,d)*2.6*(1.-chip*.75)+fb(vec3(p*.4,uSd))*2.4+id*1.5-smoothstep(.022,0.,cr)*2.2-chip*1.6+n3(vec3(p*1.5,2.))*.45;}
#elif BR==2
// egymásba fonódó, vastag gyökerek: kerek hátú, hullámzó kötegek, hosszanti kéregrostokkal
float cord(vec2 p,float w,float s,out float id){float y=p.y/w+fb(vec3(p*.021,s))*5.;id=h1(vec3(floor(y),s,3.));float f=fract(y)*2.-1.;return sqrt(max(0.,1.-f*f));}
float rootH(vec2 p){vec2 w=p+vec2(fb(vec3(p*.05,uSd+3.))-.5,fb(vec3(p*.05,uSd+40.))-.5)*16.;float a,b,c;
 float big=cord(w,15.,uSd,a),mid=cord(vec2(w.y*.8+w.x*.35,w.x*.55-w.y*.25),11.,uSd+5.,b),thin=cord(vec2(w.x,w.y+w.x*.22),5.2,uSd+9.,c);
 float pick=smoothstep(.40,.60,n3(vec3(p*.035,uSd+8.)));float h=mix(big*(3.4+2.4*a),mid*(3.+2.6*b),pick);h=max(h,thin*(1.8+1.6*c)+1.4*n3(vec3(p*.06,uSd+2.)));
 float bark=n3(vec3(w.x*.16,w.y*1.15,uSd))*.6+n3(vec3(w.x*.3,w.y*2.3,uSd+4.))*.4;return h+(bark-.5)*2.6+fb(vec3(p*.35,uSd))*2.;}
#elif BR==3
// lerakódott rétegek: hol kiugró, hol kikopott padok, közöttük vékony árkok, néhány függőleges repedés
float bandY(vec2 p){return p.y+fb(vec3(p.x*.018,p.y*.01,uSd))*26.+(n3(vec3(p*.09,uSd+6.))-.5)*3.;}
float bandId(vec2 p){float y=bandY(p);return h1(vec3(floor(y/8.5),uSd,1.))*.65+h1(vec3(floor(y/3.4),uSd,5.))*.35;}
float strataH(vec2 p){float y=bandY(p),f=fract(y/8.5),g=fract(y/3.4);float a=h1(vec3(floor(y/8.5),uSd,1.)),b=h1(vec3(floor(y/3.4),uSd,5.));
 float pad=smoothstep(0.,.34,f)*smoothstep(1.,.62,f),thin=smoothstep(0.,.22,g)*smoothstep(1.,.75,g);
 float cx=p.x/31.+h1(vec3(floor(y/17.),uSd,9.))*7.+(fb(vec3(p*.07,uSd))-.5)*.5,cr=smoothstep(.05,0.,abs(fract(cx)-.5))*step(.45,h1(vec3(floor(cx),floor(y/17.),uSd)));
 float worn=fb(vec3(p.x*.05,p.y*.12,uSd+12.));return pad*(1.4+3.3*a*a)+thin*(.25+.75*b)+worn*5.6-cr*3.2+n3(vec3(p*vec2(.7,1.3),uSd))*1.1+.6;}
#else
float rockH(vec2 p){vec3 q=vec3(p,uSd);vec2 w=p+vec2(fb(q*.11)-.5,fb(q*.11+40.)-.5)*13.;float big=1.-abs(2.*fb(vec3(w*.045,uSd+3.))-1.);
 float a=lumps(w/vec2(10.5,8.),uSd),b=lumps(w/vec2(4.6,3.7)+9.,uSd+5.),k=smoothstep(.35,.65,n3(vec3(p*.05,uSd+8.)));float c=lumps(w/vec2(21.,15.)+4.,uSd+2.);return big*2.2+c*3.2+mix(b*2.8,a*4.6+b*.8,k)+fb(vec3(p*.5,uSd))*2.1+n3(vec3(p*1.8,uSd))*.4;}
#endif
#if BR==1
#define H brickH
#elif BR==2
#define H rootH
#elif BR==3
#define H strataH
#else
#define H rockH
#endif
void main(){vec2 u=vec2(uv.x*384.,(1.-uv.y)*216.),p=u+uC,c=floor(p/24.),f=p-c*24.;float d=sdf(p);
 float top=0.;if(sol(c)>.5&&sol(c-vec2(0,1))<.5&&f.y<9.)top=1.-f.y/9.;if(sol(c)<.5&&sol(c+vec2(0,1))>.5&&f.y>15.)top=1.;
 float e=d+(fb(vec3(p*.16,uSd))-.5)*mix(10.,.5,top)+.6*(1.-top);float z,ao=1.,sp,flat_=0.;vec3 col,n;float E=.45;
 float wall=fb(vec3(p*.042,uSd+50.))+smoothstep(30.,0.,d)*.42+(n3(vec3(p*.016,uSd+9.))-.5)*.6;
 float hole=0.;for(int i=0;i<2*uOne;i++){vec2 k=(p-uHole[i].xy)/max(uHole[i].zw,1.)+(vec2(fb(vec3(p*.05,uSd+61.)),fb(vec3(p*.05,uSd+66.)))-.5)*.42;k*=k;hole=max(hole,smoothstep(1.25,.95,dot(k,k)));}
 // zárt helyen, ami mellett a távolban átvonul valami, tömör a fal, hogy ne látsszon át
 wall=uWide>0.&&shut(c)>.5?1.:wall*(1.-hole);
 vec3 A=uDark,B=uLight;
 float dirt=smoothstep(.4,.7,fb(vec3(p*.028,uSd+20.))),st=smoothstep(.5,.8,fb(vec3(p.x*.25,p.y*.02,uSd)));
 int L=e<0.?0:wall>uNear?1:2;
 if(L==2&&uSky>0.&&shut(c)<.5){// ecsetnyomok: a körvonalak kicsit elhúzva, a foltok hol világosabbak, hol sötétebbek
  vec2 w=p+vec2(fb(vec3(p*.16,1.))-.5,fb(vec3(p*.16,7.))-.5)*5.+vec2(n3(vec3(p*.9,3.))-.5,n3(vec3(p*.9,9.))-.5)*1.1;
  vec2 s=vec2(fract(w.x/768.),clamp((w.y-uC.y)/216.,.002,.998));float t=fb(vec3(p*vec2(.10,.055),5.))-.5,g=fb(vec3(p*vec2(.34,.42),8.))-.5;
  o0=vec4(clamp(textureLod(uX,s,0.).rgb*(1.+t*.34+g*.36),0.,1.),0);o1=vec4(.5,.5,1,1);o2=vec4(0,0,0,1);gl_FragDepth=(46./64.)*.5+.5;return;}
 vec2 q=L==0?p:L==1?p+vec2(190.,77.):p*.9+vec2(40.,300.);float h=0.,hx=0.,hy=0.;
 for(int i=0;i<3*uOne;i++){float v=H(q+vec2(i==1,i==2)*E);if(i==0)h=v;else if(i==1)hx=v;else hy=v;}n=normalize(vec3(-(hx-h)/E,-(hy-h)/E,L==0?.95:1.05));
 if(L==0){z=-9.+h*.35;col=mix(A,B,smoothstep(1.,BR==1?8.:11.,h));col*=mix(1.,.55,dirt)*(1.-.35*st);col=mix(col,uGrow.rgb,smoothstep(.56,.75,fb(vec3(p*.06,uSd+77.)))*uGrow.a);
  float deep=smoothstep(8.,40.,-d);ao=mix(1.,.19+.45*smoothstep(.42,.66,n3(vec3(p*.03,uSd+3.))),deep)*(.35+.65*smoothstep(1.,BR==1?6.:9.,h));if(top>0.){float l=smoothstep(.55,1.,top);col=mix(col,B*1.05,l*.5);n=normalize(mix(n,vec3(n.x*.6,-1.,.35),l*.75));ao=max(ao,.75*l);}
  if(sol(c+vec2(0,1))<.5)ao*=1.-.75*smoothstep(8.,24.,f.y);sp=.20*smoothstep(.45,.75,n3(vec3(p*.09,4.)));
  sp=mix(sp,.55,uIce*smoothstep(.5,.72,fb(vec3(p*vec2(.05,.02),uSd+31.))));}
 else if(L==1){z=-25.+h*.4;col=mix(A,B,smoothstep(1.,10.,h))*.72*mix(1.,.5,dirt);ao=smoothstep(.60,.70,wall)*.8+.2;ao*=.35+.65*smoothstep(1.,8.,h);sp=.14;}
 else{z=-44.-9.*hole+h*.4;col=mix(uFarD,uFarL,smoothstep(3.,12.,h));
  ao=(.12+.88*smoothstep(.36,.62,fb(vec3(p*.024,uSd+21.))))*(.55+.45*smoothstep(.60,.46,wall));sp=.10;}
#if BR==3
 if(L<2)col*=mix(.70,1.34,bandId(q));
#endif
 if(uCover.a>0.){float k=smoothstep(.12,.5,-n.y+(fb(vec3(p*.12,uSd+15.))-.5)*.9)*uCover.a;if(L==0&&top>0.)k=max(k,smoothstep(.2,.8,top)*uCover.a);col=mix(col,uCover.rgb,k*(L==0?1.:.55));sp=mix(sp,.12,k);}
 if(e>0.){float cd=99.;for(int i=1;i<4*uOne;i++)if(sol(c-vec2(0,i))>.5){cd=f.y+float(i-1)*24.;break;}ao*=.18+.82*smoothstep(0.,26.,cd);ao*=.45+.55*smoothstep(0.,14.,e);}
 vec3 lit=vec3(0);if(L==0&&uVein.a>0.&&d<-9.){vec2 w=p+vec2(fb(vec3(p*.06,uSd+81.))-.5,fb(vec3(p*.06,uSd+84.))-.5)*16.;float v=abs(fb(vec3(w*.0125,uSd+90.))-.5),t=abs(fb(vec3(w*.034,uSd+95.))-.5),m=smoothstep(9.,24.,-d)*smoothstep(.44,.62,n3(vec3(p*.017,uSd+99.)));
  lit=uVein.rgb*uVein.a*m*(smoothstep(.013,.002,v)*(.45+.9*n3(vec3(p*.21,3.)))+smoothstep(.011,.002,t)*smoothstep(.10,.02,v)*.6+smoothstep(.06,.0,v)*.10);}
 o0=vec4(sqrt(col),sp);o1=vec4(n*.5+.5,0);o2=vec4(lit,ao);gl_FragDepth=(-z/64.)*.5+.5;}`;
