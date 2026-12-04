// The film look: worn monochrome stock, gate weave, breathing distortion during
// the metamorphosis, a focus pull toward the inspected item, dust and grain.
uniform sampler2D t;
uniform vec2 res, fpos;
uniform float time, morph, focus, flick, fade, still;
varying vec2 vUv;

float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}

void main(){
 vec2 uv=vUv;float fr=floor(time*24.);float asp=res.x/res.y;float mv=1.-still;
 uv+=vec2(n(vec2(fr*.13,1.))-.5,n(vec2(fr*.11,7.))-.5)*.0018*mv;
 vec2 q=uv*vec2(asp,1.);
 vec2 d=vec2(fbm(q*2.2+time*.07),fbm(q*2.2+vec2(5.2,1.3)-time*.06))-.5;
 uv+=d*(.05*morph*morph+.0015*mv);
 vec2 c=uv-.5;float r=length(c);
 uv+=c*sin(time*.4+r*7.)*.022*morph;
 float fd=length((vUv-fpos)*vec2(asp,1.));
 float br=smoothstep(.16,.8,r)*.007+focus*smoothstep(.08,.5,fd)*.012+morph*.004;
 vec3 col=vec3(0.);
 for(int i=0;i<9;i++){float a=float(i)*2.39996;float rr=sqrt(float(i))/3.;col+=texture2D(t,uv+vec2(cos(a),sin(a))*rr*br).rgb;}
 col/=9.;
 col=mix(col,texture2D(t,uv+d*.07*morph+vec2(.012*morph,0.)).rgb,.28*morph);
 float L=dot(col,vec3(.299,.587,.114));
 L*=1.+flick;L*=1.7;L=L/(1.+L)*1.22;L=pow(max(L,0.),1./2.2);
 float vg=smoothstep(1.08,.22,length(c*vec2(1.12,1.)));L*=mix(.28,1.,vg);
 L*=mix(1.,smoothstep(.62,.1,fd)*.92+.08,focus);
 vec2 g=floor(vUv*res/3.);float dust=step(.99935,h(g+fr*1.7));L=mix(L,h(g+.5)>.5?.8:.03,dust*.7*mv);
 L+=(h(vUv*res+fr*31.7)-.5)*(.07+.03*morph);
 L*=fade;
 gl_FragColor=vec4(mix(vec3(.0196),vec3(.91,.898,.867),clamp(L,0.,1.)),1.);
}
