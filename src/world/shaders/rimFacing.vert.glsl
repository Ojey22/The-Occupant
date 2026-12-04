// Shared by the window light shaft and the keyhole beam: passes the view-space
// normal and view vector so the fragment shader can fade the cone's silhouette.
varying vec2 vUv;
varying vec3 vN, vV;
void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}
