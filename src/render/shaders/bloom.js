// Izzás: elmosott fényes részek.
import { HEADER } from './common.js';

export const fragment = `${HEADER}
in vec2 uv;uniform sampler2D uX;uniform vec2 uD;uniform float uT0;out vec4 o;void main(){vec3 s=vec3(0);float w=0.;for(int i=-6;i<7;i++){float g=exp(-float(i*i)*.055);vec3 c=textureLod(uX,uv+uD*float(i),0.).rgb;if(uT0>0.)c=max(c-uT0,0.);s+=c*g;w+=g;}o=vec4(s/w,1);}`;
