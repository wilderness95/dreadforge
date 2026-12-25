// Láng, füst, víz, fényfolt, torkolattűz. A k szám választ közülük.
import { HEADER, NOISE } from './common.js';

export const vertex = `${HEADER}
layout(location=0) in vec4 aP;layout(location=1) in vec4 aS;layout(location=2) in vec4 aC;uniform vec2 uC;out vec2 q;out vec4 c;flat out float k,sd;out vec2 wp;flat out vec2 sz;
void main(){vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=v;c=aC;k=aS.w;sd=aP.w;sz=aS.xy;vec2 l=v*aS.xy;float s=sin(aS.z),o=cos(aS.z);vec2 w=aP.xy+vec2(l.x*o-l.y*s,l.x*s+l.y*o);wp=w;gl_Position=vec4((w.x-uC.x)/192.-1.,1.-(w.y-uC.y)/108.,-aP.z/64.,1);}`;

export const fragment = `${HEADER}
in vec2 q;in vec4 c;flat in float k,sd;in vec2 wp;flat in vec2 sz;uniform float uTm;out vec4 o;
${NOISE}
void main(){float r=dot(q,q);
 if(k<.5){float a=max(0.,1.-r);a*=a;o=vec4(c.rgb*a*c.a,0);}
 else if(k<1.5){float a=max(0.,1.-r)*smoothstep(.25,.75,fb(vec3(q*1.5+sd*9.,uTm*.35+sd)));o=vec4(c.rgb*a*c.a,a*c.a);}
 else if(k<2.5){float a=max(0.,1.-q.y*q.y)*smoothstep(-1.,.6,q.x)*smoothstep(1.,.8,q.x);o=vec4(c.rgb*a*c.a,0);}
 else if(k<3.5){float y=.5-q.y*.5;vec3 p=vec3(q.x*1.7,q.y*1.9+uTm*3.4,sd*7.+uTm*.5);float n=fb(p),m=fb(p*vec3(2.2,1.7,1.)+3.);float w=mix(.50,.06,pow(y,.8))*(1.+.35*sin(uTm*9.+sd));float x=q.x+(n-.5)*1.15*y;float f=smoothstep(w,w*.12,abs(x)-(m-.5)*.34*y)*smoothstep(1.02,.45,y+(m-.5)*.55)*smoothstep(-.02,.07,y);float t=f*(1.25-y*.85);vec3 h=mix(vec3(.55,.05,.0),vec3(1.,.33,.04),smoothstep(.12,.5,t));h=mix(h,vec3(1.,.78,.36),smoothstep(.5,1.05,t));o=vec4(h*f*c.a*2.1,f*.28);}
 else if(k<4.5){vec2 p=wp;float x=abs(q.x);float ed=smoothstep(1.,.86,x+(n3(vec3(p.y*.08-uTm*2.,q.x>0.?3.:9.,1.))-.5)*.14);float v=uTm*95.;float a=n3(vec3(p.x*1.15,(p.y-v)*.045,2.)),b=n3(vec3(p.x*2.6,(p.y-v*1.45)*.085,7.)),d=n3(vec3(p.x*.35,(p.y-v*.8)*.02,5.));float s=smoothstep(.55,.92,a*.55+b*.5),g=smoothstep(.80,.93,b*.72+a*.3);float dt=step(.62,h1(vec3(floor(p.x*.9),floor((p.y-v*1.25)*.42),4.)))*smoothstep(.35,.0,abs(fract(p.x*.9)-.5))*smoothstep(.5,.1,abs(fract((p.y-v*1.25)*.42)-.5))*smoothstep(.4,.75,d);vec3 w=vec3(.006,.011,.022)+vec3(.012,.028,.058)*d+vec3(.03,.075,.135)*s+vec3(.20,.31,.40)*g*.55+vec3(.10,.24,.42)*dt*.7;float al=(.74+.2*s)*ed;o=vec4(w*c.rgb*al,al*.94);}
 else if(k<5.5){float t=q.x*.5+.5,w=t*.98+.02;float a=smoothstep(w,w*.3,abs(q.y))*(1.-t)*(1.-t);o=vec4(c.rgb*a*c.a*(.6+.8*n3(vec3(wp*.1,uTm*.4))),0);}
 else if(k<6.5){float n=fb(vec3(wp*.09+vec2(uTm*2.,0),uTm*.15)),m=fb(vec3(wp*.25,uTm*.3));float top=smoothstep(-1.,-.8+.25*(m-.5),q.y);vec3 h=mix(vec3(.05,.01,.0),vec3(1.4,.38,.05),smoothstep(.45,.68,n*.7+m*.35));o=vec4(h*top*c.a,top);}
 else{float a=max(0.,1.-r);float n=n3(vec3(q*4.+sd,uTm*22.));vec2 d=q;float f=smoothstep(.0,.9,a*(.55+.8*n));vec3 h=mix(vec3(1.,.32,.05),vec3(1.,.86,.55),smoothstep(.25,.8,f));o=vec4(h*f*c.a*2.6,0);}
}`;
