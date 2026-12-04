// Shaft of window light, the only place dust is allowed to float.
uniform float time, a;
varying vec2 vUv;
varying vec3 vN, vV;
void main(){float e=abs(dot(normalize(vN),normalize(vV)));e=pow(e,2.2);float fall=smoothstep(0.,.35,vUv.y)*pow(vUv.y,1.2);float f=fall*e*.028*a*(.88+.12*sin(time*.6+vUv.x*18.+vUv.y*4.));gl_FragColor=vec4(vec3(.9,.9,.88)*f,1.);}
