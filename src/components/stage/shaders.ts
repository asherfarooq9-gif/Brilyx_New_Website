export const RIPPLE_COUNT = 8

/** A dark photo studio with soft lights. It is drawn into a small panorama that everything metal reflects. */
const STUDIO = /* glsl */ `
uniform float uTime;
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float strip(float x,float at,float width,float soft){ return smoothstep(width+soft,width,abs(x-at)); }
float studio(vec3 d){
  float flow=noise(d*1.7+vec3(0.,uTime*.07,uTime*.05));
  float c=.012+.05*smoothstep(-.2,1.,d.y);
  c+=1.15*smoothstep(.5,.78,d.y+flow*.16);
  c+=.95*strip(d.x+d.y*.22,-.72+flow*.14,.1,.09)*smoothstep(-.55,.1,d.y);
  c+=.8*strip(d.x-d.y*.3,.66-flow*.12,.045,.06)*smoothstep(-.35,.2,d.y);
  c+=.34*strip(d.y,-.34+flow*.12,.05,.16);
  // A wide soft light behind the camera, so flat faces read as silver rather than black.
  float front=smoothstep(.1,.9,d.z);
  c+=front*(.14+.62*smoothstep(-.15,.6,d.y*.9+d.x*.55+flow*.7-.2));
  // Slow molten bands give the metal its liquid look.
  float bands=.5+.5*sin(d.y*9.+flow*8.+d.x*2.2);
  c+=.26*smoothstep(.62,1.,bands)*smoothstep(-.8,.6,d.y);
  c*=1.-.55*smoothstep(.35,.62,bands)*(1.-smoothstep(.62,.8,bands))*step(d.y,.6);
  return c;
}`


/** Values are stored divided by RANGE and square-rooted, so the dark tones keep their detail in 8 bits. */
export const PANORAMA_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
${STUDIO}
void main(){
  float a=vUv.x*3.14159265, b=vUv.y*1.57079633;
  float c=studio(vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b)));
  gl_FragColor=vec4(vec3(sqrt(clamp(c/4.,0.,1.))),1.);
}`

const REFLECT = /* glsl */ `
uniform sampler2D uPanorama;
vec3 metal(vec3 d){
  float c=texture2D(uPanorama,vec2(atan(d.x,d.z)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5)).r;
  return c*c*4.*vec3(.975,.985,1.);
}`

export const FLOOR_VERTEX = /* glsl */ `
varying vec2 vUv;
void main(){ vUv=position.xy; gl_Position=vec4(position.xy,1.,1.); }`

export const FLOOR_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec3 uCamera; uniform vec2 uView; uniform float uPitch, uYaw, uFloor;
uniform vec3 uRipples[${RIPPLE_COUNT}];
uniform float uTime; uniform bool uHasRipples; uniform sampler2D uSlope;
${REFLECT}
float grain(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec3 d=normalize(vec3(vUv*uView,-1.));
  float cp=cos(uPitch), sp=sin(uPitch), cy=cos(uYaw), sy=sin(uYaw);
  d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);
  d=vec3(d.x*cy+d.z*sy,d.y,-d.x*sy+d.z*cy);
  vec3 c=vec3(0.);
  if(d.y<0.&&uFloor>0.){
    float t=uCamera.y/max(-d.y,.001);
    vec2 p=uCamera.xz+d.xz*t;
    vec2 q=p*vec2(.34,.42)/16.;
    vec2 n=(texture2D(uSlope,q+vec2(uTime*.0052,uTime*.003)).rg-.5)*.9+(texture2D(uSlope,q*2.3+vec2(.37-uTime*.004,.11+uTime*.006)).rg-.5)*.42;
    if(uHasRipples) for(int i=0;i<${RIPPLE_COUNT};i++){
      float age=uTime-uRipples[i].z;
      if(age<0.||age>4.) continue;
      vec2 a=p-uRipples[i].xy; float l=length(a), k=l-age*.9;
      n+=a/(l+.001)*sin(k*13.)*exp(-abs(k)*3.6)*exp(-age*1.1)*.4;
    }
    vec3 r=reflect(d,normalize(vec3(-n.x,1.,-n.y)));
    r.y=abs(r.y);
    float reach=smoothstep(17.,4.,length(p-vec2(0.,1.)))*smoothstep(1.25,.35,abs(vUv.x));
    c=metal(normalize(r))*.62*reach*uFloor;
    c*=smoothstep(-1.02,-.55,vUv.y);
  }
  c+=(grain(gl_FragCoord.xy)-.5)*.012;
  gl_FragColor=vec4(max(c,0.),1.);
}`

export const METAL_VERTEX = /* glsl */ `
uniform float uTime, uMirror;
varying vec3 vWorld, vNormalW, vLocal;
void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  if(uMirror>.5) w.x+=sin(w.y*7.+uTime*1.3)*.05*min(1.,-w.y*2.);
  vWorld=w.xyz; vLocal=position; vNormalW=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*w;
}`

export const METAL_FRAGMENT = /* glsl */ `
precision highp float;
varying vec3 vWorld, vNormalW, vLocal;
uniform float uMirror, uAlpha, uAccent;
uniform float uTime; uniform sampler2D uWobble;
${REFLECT}
void main(){
  if(uMirror<.5 ? vWorld.y<0. : vWorld.y>0.) discard;
  vec3 v=normalize(vWorld-cameraPosition);
  // The surface keeps moving slightly, like mercury holding a shape.
  vec3 wobble=texture2D(uWobble,(vWorld.xy*1.9+vec2(vWorld.z*1.1+uTime*.09,vWorld.z*.7-uTime*.16))/16.).rgb-.5;
  vec3 n=normalize(vNormalW+wobble*.42);
  if(dot(n,v)>0.) n=reflect(n,v);
  vec3 c=metal(reflect(v,n));
  float rim=pow(1.-clamp(dot(-v,n),0.,1.),4.);
  c+=rim*.5;
  c=mix(c,c*.55+.5,uAccent);
  c=c/(1.+c*.18);
  float a=uAlpha*(uMirror>.5?.36*exp(vWorld.y*1.1):1.);
  gl_FragColor=vec4(c,a);
}`
