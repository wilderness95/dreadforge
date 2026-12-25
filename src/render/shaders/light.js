// Fények, árnyék, köd: a G-bufferből kész kép.
import { HEADER, NOISE } from './common.js';

export const fragment = `${HEADER}
in vec2 uv;uniform sampler2D g0,g1,g2,gd;uniform highp sampler2D s0,s1;uniform vec2 uC,uPx;uniform mat4 uSh;uniform vec4 uLP[20],uLC[20];uniform int uN;uniform vec3 uA0,uA1,uK,uKL,uRim;out vec4 o;
${NOISE}
float sh(highp sampler2D m,vec3 q){float s=0.;for(int i=0;i<5;i++){vec2 f=vec2(i==1?1.3:i==2?-1.3:0.,i==3?1.3:i==4?-1.3:0.)/1024.;s+=step(q.z-.006,textureLod(m,q.xy+f,0.).r);}return s*.2;}
float Z(vec2 u){return -(textureLod(gd,u,0.).r*2.-1.)*64.;}
void main(){vec4 a=texture(g0,uv),b=texture(g1,uv),e=texture(g2,uv);float z=Z(uv);vec3 P=vec3(uv.x*384.,(1.-uv.y)*216.,z),N=normalize(b.xyz*2.-1.);vec3 al=a.rgb*a.rgb;float sp=a.a,ao=e.a;
 float oc=0.;for(int i=0;i<8;i++){float t=float(i)*.785+h1(vec3(gl_FragCoord.xy,3.))*.8,r=i%2==0?2.6:6.5;float dz=Z(uv+vec2(cos(t),sin(t))*r/vec2(384.,216.))-z;oc+=smoothstep(.4,3.,dz)*smoothstep(26.,7.,dz);}ao*=1.-oc*.085;
 vec4 q=uSh*vec4(P.xy+uC,z,1);vec3 sq=q.xyz*.5+.5;float s=min(sh(s0,sq),sh(s1,sq));
 vec3 c=al*mix(uA0,uA1,N.y*.5+.5)*ao;float kd=max(dot(N,uKL),0.);vec3 Hk=normalize(uKL+vec3(0,0,1));c+=uK*(al*kd+sp*.55*pow(max(dot(N,Hk),0.),sp>.5?34.:14.))*s*(.25+.75*ao);
 for(int i=0;i<uN;i++){vec3 d=uLP[i].xyz-P;float r2=dot(d,d),R=uLP[i].w,x=clamp(1.-r2/(R*R),0.,1.);if(x<=0.)continue;float at=x*x/(1.+r2/(R*R)*7.);vec3 L=d/sqrt(r2);float nl=max(dot(N,L),0.);vec3 Hh=normalize(L+vec3(0,0,1));c+=uLC[i].rgb*at*(al*nl+sp*.5*pow(max(dot(N,Hh),0.),sp>.5?30.:12.)*nl)*(.2+.8*ao);}
 if(b.a>.2){float f=1.-max(N.z,0.);c+=uRim*pow(f,2.6)*(.35+.65*max(-N.y,0.)+.3*abs(N.x))*b.a*(al*2.2+.035);}
 float dust=smoothstep(-14.,-46.,z);c=mix(c,c*.72+uA0*.012,dust);o=vec4(c+e.rgb*2.2,1);}`;
