export const RIPPLE_COUNT = 10

const SKY = /* glsl */ `
uniform vec3 uTop, uMid, uHorizon, uWater, uSun, uSunDir;
uniform float uStars, uTime, uDay;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
  float v=0., a=.5;
  for(int i=0;i<4;i++){ v+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; }
  return v;
}
vec3 screen(vec3 c, vec3 add){ return 1.-(1.-clamp(c,0.,1.))*(1.-clamp(add,0.,1.)); }
vec3 skyBase(vec3 d){
  float h=max(d.y,0.);
  vec3 c=mix(uHorizon,uMid,smoothstep(-.01,.19,h));
  c=mix(c,uTop,smoothstep(.12,.72,h));
  float s=max(dot(d,uSunDir),0.);
  float glow=mix(1.,.5,uDay);
  c=screen(c,uSun*(pow(s,9.)*.2+pow(s,70.)*.42+pow(s,5.)*exp(-h*11.)*.24)*glow);
  c=mix(c,uWater,smoothstep(0.,-.35,d.y));
  return c;
}
vec3 sky(vec3 d){
  vec3 c=skyBase(d);
  float h=max(d.y,0.);
  vec2 q=d.xz/(h+.16);
  float drift=uTime*.008;
  float w=fbm(vec2(q.x*.55+drift,q.y*1.5)+fbm(q*.9-drift)*.9);
  float cover=smoothstep(.46,.86,w)*smoothstep(.015,.2,h);
  float s=max(dot(d,uSunDir),0.);
  vec3 lit=mix(uHorizon,vec3(1.),.35*(1.-uStars))+uSun*pow(s,8.)*.2;
  c=mix(c,lit,cover*mix(.5,.16,uStars));
  c=screen(c,uSun*smoothstep(.9992,.9996,s)*.95);
  if(uStars>.02){
    vec2 g=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)))*46.;
    vec2 id=floor(g), f=fract(g)-.5;
    float r=hash(id);
    vec2 off=(vec2(hash(id+7.),hash(id+19.))-.5)*.7;
    float star=smoothstep(.075*r,0.,length(f-off))*step(.72,r);
    c+=star*uStars*(.55+.45*sin(uTime*(1.+r*2.)+r*60.))*smoothstep(.03,.3,h)*(1.-cover);
  }
  return c;
}`

export const BACKGROUND_VERTEX = /* glsl */ `
varying vec2 vUv;
void main(){ vUv=position.xy; gl_Position=vec4(position.xy,1.,1.); }`

export const BACKGROUND_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec3 uCamera; uniform vec2 uView; uniform float uPitch, uYaw;
uniform vec3 uRipples[${RIPPLE_COUNT}];
${SKY}
void main(){
  vec3 d=normalize(vec3(vUv*uView,-1.));
  float cp=cos(uPitch), sp=sin(uPitch), cy=cos(uYaw), sy=sin(uYaw);
  d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);
  d=vec3(d.x*cy+d.z*sy,d.y,-d.x*sy+d.z*cy);
  vec3 c;
  if(d.y>0.){ c=sky(d); }
  else{
    float t=uCamera.y/max(-d.y,.0008);
    vec2 p=uCamera.xz+d.xz*t;
    float fade=1./(1.+t*.055);
    vec2 n=vec2(0.);
    n+=vec2(noise(p*vec2(.9,2.6)+uTime*vec2(.12,.34))-.5,noise(p*vec2(.8,2.9)-uTime*vec2(.1,.3)+9.)-.5)*.2;
    n+=vec2(noise(p*vec2(3.1,8.)+uTime*.6)-.5,noise(p*vec2(2.7,9.)-uTime*.55+4.)-.5)*.07;
    for(int i=0;i<${RIPPLE_COUNT};i++){
      float age=uTime-uRipples[i].z;
      if(age<0.||age>4.) continue;
      vec2 a=p-uRipples[i].xy; float l=length(a), k=l-age*.95;
      n+=a/(l+.001)*sin(k*17.)*exp(-abs(k)*4.5)*exp(-age*1.15)*.3;
    }
    vec3 normal=normalize(vec3(n.x*fade,1.,n.y*fade));
    vec3 r=reflect(d,normal); r.y=abs(r.y)+.002;
    // Close to the viewer you look down into the water, so it is darker and calmer there.
    float near=smoothstep(3.,20.,t);
    float fresnel=(.05+.12*near)+(.35+.5*near)*pow(1.-clamp(dot(-d,normal),0.,1.),3.2);
    c=mix(uWater,sky(normalize(r)),fresnel);
    float g=max(dot(normalize(r),uSunDir),0.);
    c=screen(c,uSun*(pow(g,240.)*.9+pow(g,30.)*.12)*mix(.35,1.,near));
    c=mix(c,skyBase(vec3(d.x,.004,d.z)),smoothstep(30.,190.,t));
  }
  c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`

export const GLASS_VERTEX = /* glsl */ `
uniform float uTime, uMirror;
varying vec3 vWorld, vNormalW;
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  #endif
  vec4 w=modelMatrix*p;
  if(uMirror>.5) w.x+=sin(w.y*13.+uTime*1.8)*.028*min(1.,-w.y*2.);
  vWorld=w.xyz; vNormalW=normalize(mat3(modelMatrix)*n);
  gl_Position=projectionMatrix*viewMatrix*w;
}`

export const GLASS_FRAGMENT = /* glsl */ `
precision highp float;
varying vec3 vWorld, vNormalW;
uniform float uMirror, uBack, uWarm;
uniform vec3 uTint;
${SKY}
void main(){
  if(uMirror<.5 ? vWorld.y<0. : vWorld.y>0.) discard;
  vec3 v=normalize(vWorld-cameraPosition);
  vec3 n=normalize(vNormalW); if(dot(n,v)>0.) n=-n;
  float facing=clamp(dot(-v,n),0.,1.);
  float fresnel=.05+.95*pow(1.-facing,3.6);
  // Three slightly different refraction strengths split the light, like a prism.
  vec3 rr=refract(v,n,1./1.24), rg=refract(v,n,1./1.31), rb=refract(v,n,1./1.39);
  vec3 bend=vec3(sky(normalize(rr*vec3(1.6,-1.25,1.))).r, sky(normalize(rg*vec3(1.6,-1.25,1.))).g, sky(normalize(rb*vec3(1.6,-1.25,1.))).b);
  // Thicker glass at the edges absorbs more light, which keeps the shape readable against a pale sky.
  vec3 depth=mix(vec3(.3,.47,.84),vec3(1.),pow(facing,.75));
  vec3 body=bend*uTint*mix(vec3(1.),depth*vec3(.92,.98,1.04),uDay);
  vec3 rl=reflect(v,n);
  vec3 mirror=sky(normalize(vec3(rl.x,abs(rl.y),rl.z)));
  vec3 film=.5+.5*cos(6.2831*(facing*1.15+vec3(0.,.33,.67))+1.2);
  vec3 c=mix(body,mirror*mix(1.1,.95,uDay),fresnel*mix(1.,.72,uDay));
  c+=film*fresnel*(1.-fresnel)*.55*(uSun*.5+.35);
  float s=max(dot(rl,uSunDir),0.);
  c+=uSun*(pow(s,90.)*1.5+pow(s,9.)*.16);
  vec3 key=normalize(vec3(-.55,.75,.5));
  c+=pow(max(dot(rl,key),0.),70.)*.55;
  c+=uWarm*vec3(1.,.42,.1)*(.22+.5*fresnel);
  float a=uBack>.5?.6:mix(mix(.7,.72,uDay),1.,fresnel);
  a=mix(a,.96,uWarm*.7);
  if(uMirror>.5) a*=.42*exp(vWorld.y*.55);
  gl_FragColor=vec4(c,a);
}`
