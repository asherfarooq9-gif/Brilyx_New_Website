export const RIPPLE_COUNT = 10

export const SKY = /* glsl */ `
uniform vec3 uTop, uMid, uHorizon, uWater, uSun, uSunDir;
uniform float uStars, uTime, uDay, uAurora, uTitleRise, uTitleZ;
uniform vec3 uInk;
uniform vec4 uTitleBox;
uniform sampler2D uTitle;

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
float ridge(float az,float seed,float scale){
  float n=noise(vec2(az*scale+seed*11.,seed))*.6+noise(vec2(az*scale*2.7+seed*5.,seed+3.))*.28+noise(vec2(az*scale*8.,seed+6.))*.08;
  // The hills open up around the sun, so it always has clear water beneath it.
  float gap=az-atan(uSunDir.x,-uSunDir.z);
  return n*(1.-.82*exp(-gap*gap*26.));
}
/** Layered hills on the far shore, each paler with distance, and lit windows after dark. */
vec3 shore(vec3 c, vec3 d, float lights){
  if(d.y>.17||d.y<-.02) return c;
  float az=atan(d.x,-d.z);
  float s=max(dot(d,uSunDir),0.);
  vec3 ink=mix(uWater*.55,uWater*.9,uDay);
  vec3 haze=mix(uHorizon,uMid,.45);
  vec3 far=mix(haze,ink,.24), middle=mix(haze,ink,.5), near=mix(haze,ink,.8);
  far=screen(far,uSun*pow(s,12.)*.25);
  c=mix(c,far,smoothstep(.0014,-.0014,d.y-ridge(az,1.,4.2)*.155));
  c=mix(c,middle,smoothstep(.0012,-.0012,d.y-ridge(az,2.,6.)*.092));
  float h=ridge(az,3.,9.)*.045;
  c=mix(c,near,smoothstep(.001,-.001,d.y-h));
  float dark=1.-smoothstep(0.,.35,uDay);
  if(dark*lights>.01){
    vec2 g=vec2(az*230.,d.y*330.), id=floor(g), f=fract(g)-.5;
    float r=hash(id+3.);
    float on=step(.8,r)*step(d.y,h*.8)*smoothstep(-.001,.003,d.y);
    float blink=.75+.25*sin(uTime*(.4+r)+r*90.);
    c+=vec3(1.,.72,.38)*smoothstep(.34,.05,length(f))*on*blink*dark*.95;
  }
  return c;
}
/** Headline letters stand in the sea on a plane behind the glass, so water reflects them and glass bends them. */
vec4 letters(vec3 ro, vec3 rd){
  if(rd.z>-.0001||uTitleRise<.003) return vec4(0.);
  float t=(uTitleZ-ro.z)/rd.z; if(t<0.) return vec4(0.);
  vec3 p=ro+rd*t;
  if(p.y<0.) return vec4(0.);
  vec2 q=(p.xy-uTitleBox.xy)/uTitleBox.zw;
  if(q.x<0.||q.x>1.) return vec4(0.);
  float drop=clamp(1.25-uTitleRise*1.75+q.x*.5,0.,1.25);
  q.y+=drop*drop;
  if(q.y>1.) return vec4(0.);
  float a=texture2D(uTitle,vec2(q.x,q.y)).r;
  vec3 ink=mix(uInk,uHorizon,.42*exp(-p.y*.5));
  return vec4(ink,a);
}
vec3 sky(vec3 d){
  vec3 c=skyBase(d);
  float h=max(d.y,0.);
  vec2 q=d.xz/(h+.16);
  float drift=uTime*.008;
  float w=fbm(vec2(q.x*.55+drift,q.y*1.5)+fbm(q*.9-drift)*.9);
  float cover=smoothstep(.46,.86,w)*smoothstep(.015,.2,h);
  float s=max(dot(d,uSunDir),0.);
  // Clouds are brighter on the edge that faces the sun.
  float edge=clamp((w-fbm(vec2(q.x*.55+drift,q.y*1.5)+uSunDir.xy*.5))*1.6+.5,0.,1.);
  vec3 lit=mix(uHorizon,vec3(1.),.4*(1.-uStars))+uSun*pow(s,8.)*.25;
  vec3 shade=mix(uMid,uHorizon,.35);
  c=mix(c,mix(shade,lit,edge),cover*mix(.68,.24,uStars));
  c=screen(c,uSun*smoothstep(.9992,.9996,s)*.95);
  if(uAurora>.01&&d.y>0.){
    float az=atan(d.x,-d.z);
    for(int i=0;i<2;i++){
      float k=float(i);
      float wave=fbm(vec2(az*1.5+k*7.+uTime*.022,uTime*.035+k*3.));
      float foot=.13+.2*k+wave*.34;
      float up=d.y-foot;
      float rays=.35+.65*noise(vec2(az*34.+wave*13.,uTime*.22+k*9.));
      float curtain=smoothstep(-.015,.03,up)*exp(-max(up,0.)*(5.5+2.*k))*rays*smoothstep(.25,.6,noise(vec2(az*2.1-uTime*.03,k*5.+uTime*.02)));
      vec3 tone=mix(vec3(.16,.86,.72),vec3(.5,.32,1.),smoothstep(0.,.3,up));
      c=screen(c,tone*curtain*uAurora*(.6-.15*k));
    }
  }
  if(uStars>.02){
    vec2 g=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)))*46.;
    vec2 id=floor(g), f=fract(g)-.5;
    float r=hash(id);
    vec2 off=(vec2(hash(id+7.),hash(id+19.))-.5)*.7;
    float star=smoothstep(.075*r,0.,length(f-off))*step(.72,r);
    c+=star*uStars*(.55+.45*sin(uTime*(1.+r*2.)+r*60.))*smoothstep(.03,.3,h)*(1.-cover);
    // One shooting star every few seconds, somewhere new each time.
    float turn=floor(uTime/6.5), life=fract(uTime/6.5)*7.;
    if(life<1.){
      vec2 sp=vec2(atan(d.x,-d.z),d.y);
      vec2 from=vec2((hash(vec2(turn,2.))-.5)*.9,.35+hash(vec2(turn,5.))*.35), way=normalize(vec2(-1.,-.42));
      vec2 rel=sp-from-way*life*.42; float along=dot(rel,-way), across=abs(dot(rel,vec2(way.y,-way.x)));
      c+=uStars*smoothstep(.0016,0.,across)*smoothstep(.16,0.,along)*step(0.,along)*sin(life*3.1416)*1.2;
    }
  }
  return shore(c,d,1.);
}
/** A lighter version for what is seen through the glass. */
vec3 skyThrough(vec3 ro, vec3 d){
  vec3 c=shore(skyBase(d),d,0.);
  c=screen(c,uSun*smoothstep(.998,.9996,max(dot(d,uSunDir),0.))*.9);
  vec4 l=letters(ro,d);
  return mix(c,l.rgb,l.a);
}
`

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
  vec4 title=letters(uCamera,d);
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
    r=normalize(r);
    vec3 seen=sky(r);
    vec4 echo=letters(vec3(p.x,.01,p.y),r);
    echo.a*=smoothstep(6.5,16.,t);
    seen=mix(seen,echo.rgb,echo.a);
    c=mix(uWater,seen,mix(fresnel,min(1.,fresnel+.22),echo.a));
    float g=max(dot(r,uSunDir),0.)*(1.-echo.a);
    c=screen(c,uSun*(pow(g,240.)*.9+pow(g,30.)*.12)*mix(.35,1.,near));
    c=mix(c,skyBase(vec3(d.x,.004,d.z)),smoothstep(30.,190.,t));
  }
  c=mix(c,title.rgb,title.a);
  c*=1.-.13*dot(vUv,vUv)*.5;
  c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.03;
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
  vec3 rr=refract(v,n,1./1.165), rg=refract(v,n,1./1.185), rb=refract(v,n,1./1.21);
  vec3 bend=vec3(skyThrough(vWorld,normalize(rr)).r, skyThrough(vWorld,normalize(rg)).g, skyThrough(vWorld,normalize(rb)).b);
  // Thicker glass at the edges absorbs more light, which keeps the shape readable against a pale sky.
  vec3 depth=mix(vec3(.42,.58,.9),vec3(1.),pow(facing,.6));
  vec3 body=bend*uTint*mix(vec3(1.),depth*vec3(.97,1.,1.03),uDay);
  vec3 rl=reflect(v,n);
  vec3 mirror=skyThrough(vWorld,normalize(vec3(rl.x,abs(rl.y),rl.z)));
  vec3 film=.5+.5*cos(6.2831*(facing*1.15+vec3(0.,.33,.67))+1.2);
  vec3 c=mix(body,mirror*mix(1.1,.95,uDay),fresnel*mix(1.,.72,uDay));
  c+=film*fresnel*(1.-fresnel)*.55*(uSun*.5+.35);
  float s=max(dot(rl,uSunDir),0.);
  c+=uSun*(pow(s,90.)*1.5+pow(s,9.)*.16);
  vec3 key=normalize(vec3(-.55,.75,.5));
  c+=pow(max(dot(rl,key),0.),70.)*.55;
  c+=uWarm*vec3(1.,.42,.1)*(.22+.5*fresnel);
  float a=uBack>.5?.35:mix(.9,1.,fresnel);
  a=mix(a,.96,uWarm*.7);
  if(uMirror>.5) a*=.42*exp(vWorld.y*.55);
  gl_FragColor=vec4(c,a);
}`

/** A small flock of the logo's triangles, folded into wings. */
export const BIRD_VERTEX = /* glsl */ `
attribute vec4 seed;
uniform float uTime, uDay;
varying float vShade;
void main(){
  float t=uTime*.055+seed.x*.09;
  float loop=fract(t)*2.-1.;
  vec3 at=vec3(-loop*8.5+seed.y*1.5,2.55+seed.z*.75+sin(uTime*.35+seed.x*6.)*.13+loop*.5,-2.2+seed.w*1.3);
  float flap=sin(uTime*(6.5+seed.w*1.5)+seed.x*40.)*.55+.12;
  vec3 p=position*.085*(.75+seed.w*.5);
  p.y+=abs(position.x)*flap*.085;
  vShade=step(0.,position.x);
  gl_Position=projectionMatrix*viewMatrix*vec4(at+p,1.);
}`
export const BIRD_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uDay; uniform vec3 uInk; varying float vShade;
void main(){ gl_FragColor=vec4(mix(uInk,vec3(1.),vShade*.22),smoothstep(.35,.75,uDay)*.85); }`
