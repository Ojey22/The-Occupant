// A thread of light from the keyhole into the corridor.
uniform float a;
varying vec2 vUv;
varying vec3 vN, vV;
void main(){float e=pow(abs(dot(normalize(vN),normalize(vV))),2.);gl_FragColor=vec4(vec3(.9)*pow(1.-vUv.y,2.5)*e*.07*a,1.);}
