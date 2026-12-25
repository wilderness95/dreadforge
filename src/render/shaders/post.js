// Élsimítás, színezés, szemcse, sérülés vörös kerete.
import { HEADER, NOISE } from './common.js';

export const fragment = `${HEADER}
in vec2 uv;uniform sampler2D uX,uY;uniform vec2 uPx;uniform float uTm,uDim,uHurt;out vec4 o;
${NOISE}
vec3 T(vec2 u){vec3 c=textureLod(uX,u,0.).rgb+textureLod(uY,u,0.).rgb*.9;c*=1.55;c=(c*(2.2*c+.05))/(c*(1.85*c+.62)+.10);return c;}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec3 m=T(uv),a=T(uv+vec2(-1,-1)*uPx*.5),b=T(uv+vec2(1,-1)*uPx*.5),c=T(uv+vec2(-1,1)*uPx*.5),d=T(uv+vec2(1,1)*uPx*.5);float la=lu(a),lb=lu(b),lc=lu(c),ld=lu(d),lm=lu(m),mn=min(lm,min(min(la,lb),min(lc,ld))),mx=max(lm,max(max(la,lb),max(lc,ld)));
 vec2 g=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld));float r=max((la+lb+lc+ld)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-6.,6.)*uPx;vec3 A=.5*(T(uv+g*(-1./6.))+T(uv+g*(1./6.))),B=A*.5+.25*(T(uv-g*.5)+T(uv+g*.5));float lB=lu(B);vec3 k=(lB<mn||lB>mx)?A:B;
 k=clamp(k,0.,1.);float l=lu(k);k=mix(vec3(l),k,.80);k=mix(k,k*vec3(.90,.97,1.08),(1.-smoothstep(0.,.35,l))*.7);k=mix(k,k*vec3(1.05,1.,.93),smoothstep(.3,.8,l));vec2 v=uv-.5;k*=1.-smoothstep(.16,.62,dot(v,v)*1.7)*.8;k+=(h1(vec3(gl_FragCoord.xy,floor(uTm*24.)))-.5)*(.050*(1.-l)+.012);k=mix(k,vec3(l*.5+.05,0,0),uHurt*smoothstep(.05,.45,dot(v,v)));o=vec4(max(k*uDim,0.),1);}`;
