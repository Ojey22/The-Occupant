// Light from the room: a fan on the corridor floor, broken by something pacing inside.
uniform float time, a;
varying vec2 vUv;
void main(){float d=1.-vUv.y;float xs=.5+(vUv.x-.5)*1.9/(1.+d*1.3);float lat=smoothstep(.52,.44,abs(xs-.5));float ph=time*.32;float stay=smoothstep(.3,.8,sin(time*.07+2.));float cx=mix(.5+sin(ph)*.34,.91,stay);float st=sin(ph*4.)*.012*(1.-stay);float sh=exp(-pow((xs-(cx-.045+st))/.05,2.))+exp(-pow((xs-(cx+.045-st))/.05,2.));float here=smoothstep(-.3,.4,sin(time*.11));float f=exp(-d*3.4)*lat*(1.-min(.92,sh*here))*(.93+.07*sin(time*7.1)*sin(time*3.3));gl_FragColor=vec4(vec3(.92,.91,.88)*f*a*.5,1.);}
