// Fénycsóvák: a hátsó fal nyílásain beömlő fény a nap felől nézve sávokban szétterül. Ami elé áll, árnyékot vet bele.
import { HEADER, NOISE } from './common.js';

export const fragment = `${HEADER}
in vec2 uv;uniform sampler2D uX,uG,uZ;uniform vec3 uSun,uTint;uniform float uTm;out vec4 o;
${NOISE}
float far(vec2 u){float z=-(textureLod(uZ,u,0.).r*2.-1.)*64.;return max(step(.99,textureLod(uG,u,0.).a),smoothstep(-20.,-34.,z));}
void main(){vec2 s=normalize((uSun.xy-uv)*vec2(1.78,1.))/vec2(1.78,1.)*uSun.z/22.;float j=h1(vec3(gl_FragCoord.xy,1.)),w=1.;vec3 a=vec3(0);
 for(int i=0;i<22*uOne;i++){vec2 q=uv+s*(float(i)+j);if(q.y>1.||q.x<0.||q.x>1.)break;a+=min(textureLod(uX,q,0.).rgb,vec3(1.2))*far(q)*w;w*=.94;}
 // a nap felől nézve világosabb és sötétebb sávok váltják egymást, és lassan vándorolnak
 float A=atan((uv.x-uSun.x)*1.78,uSun.y-uv.y),k=n3(vec3(A*30.,uTm*.05,3.))*.62+n3(vec3(A*85.,uTm*.08,7.))*.38;a*=.18+2.1*smoothstep(.36,.74,k);
 o=vec4(a/22.*uTint*(1.-.72*far(uv)),0);}`;
