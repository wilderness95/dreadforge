// Falragasz és ablakkép.
import { HEADER, NOISE } from './common.js';

export const vertex = `${HEADER}
uniform vec2 uC;uniform vec4 uR;uniform float uZ,uRot;out vec2 uv;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);uv=q;vec2 l=(q-.5)*uR.zw;float s=sin(uRot),c=cos(uRot);vec2 w=uR.xy+vec2(l.x*c-l.y*s,l.x*s+l.y*c);gl_Position=vec4((w.x-uC.x)/192.-1.,1.-(w.y-uC.y)/108.,-uZ/64.,1);}`;

export const fragment = `${HEADER}
in vec2 uv;uniform sampler2D uX;uniform float uMode,uSd;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
${NOISE}
float hh(vec2 p){return fb(vec3(p*5.,uSd))*1.5+(1.-abs(2.*fb(vec3(p*2.6,uSd+4.))-1.))*2.2;}
void main(){vec4 t=texture(uX,uv);if(t.a<.5)discard;if(uMode>.5){o0=vec4(0);o1=vec4(.5,.5,1,0);o2=vec4(t.rgb*t.rgb*uMode,1);return;}float h=hh(uv);vec3 n=normalize(vec3(-(hh(uv+vec2(.01,0))-h)*14.,-(hh(uv+vec2(0,.01))-h)*14.,1.));float g=smoothstep(.35,.7,fb(vec3(uv*4.,uSd+2.)));o0=vec4(sqrt(t.rgb*t.rgb*mix(1.,.45,g)),.05);o1=vec4(n*.5+.5,0);o2=vec4(0,0,0,.85);}`;
