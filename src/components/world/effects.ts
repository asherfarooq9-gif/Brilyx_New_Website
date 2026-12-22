import * as THREE from "three"
import { SKY } from "./shaders"

const LANTERNS = 38
const SHEETS = 30
const BUBBLES = 34
const SPARKS = 160

type Uniforms = Record<string, THREE.IUniform>

export type EffectState = {
  time: number
  delta: number
  hour: number
  look: number
  /** How far the page objects have risen, 0 to 1. */
  pages: number
  voice: number
  /** False on pages where ordinary text sits over the water. */
  hasTitle: boolean
  /** Where the glass object stands and how big it is. */
  place: { x: number; height: number; scale: number }
  aspect: number
}

const smooth = THREE.MathUtils.smoothstep
/** 1 between the inner hours, easing to 0 at the outer ones. */
const during = (hour: number, start: number, full: number, fade: number, end: number) => smooth(hour, start, full) * (1 - smooth(hour, fade, end))

const LANTERN_VERTEX = /* glsl */ `
attribute vec4 seed;
uniform float uTime, uAmount, uMirror;
varying vec2 vUv; varying float vLife, vSeed;
void main(){
  vUv=position.xy; vSeed=seed.x;
  float life=fract(seed.y+uTime*(.012+seed.w*.01));
  float depth=mix(-1.5,-17.,seed.z);
  vec3 at=vec3((seed.x-.5)*(9.-depth*1.15),life*(4.5-depth*.75)+.1,depth);
  at.x+=sin(uTime*.22+seed.w*30.)*.35+life*1.1;
  vLife=smoothstep(0.,.06,life)*(1.-smoothstep(.72,1.,life))*step(seed.w*.98,uAmount);
  float size=.17+.1*seed.w;
  vec2 q=position.xy*vec2(1.,1.12)*size*3.4;
  float tilt=sin(uTime*.7+seed.x*20.)*.09;
  q=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*q;
  vec3 p=at+vec3(q,0.);
  if(uMirror>.5){ p.y=-p.y*1.05; p.x+=sin(p.y*9.+uTime*2.)*.05; }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const LANTERN_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime, uMirror, uDim; varying vec2 vUv; varying float vLife, vSeed;
void main(){
  vec2 p=vUv*3.4;
  // A paper lantern: wide shoulders, narrower mouth, brightest near the flame.
  float w=mix(.46,.66,smoothstep(-.75,.45,p.y));
  float body=smoothstep(.05,-.05,abs(p.x)-w)*smoothstep(.05,-.05,abs(p.y)-.78);
  float flame=.82+.18*sin(uTime*(5.+vSeed*4.)+vSeed*50.);
  vec3 paper=mix(vec3(1.,.42,.16),vec3(1.,.86,.52),smoothstep(.55,-.8,p.y)*flame);
  paper*=.9+.1*cos(p.x/w*4.);
  float glow=exp(-dot(p,p)*.95)*.5*flame*smoothstep(1.7,.7,length(p));
  float a=max(body*.97,glow)*vLife;
  vec3 c=mix(vec3(1.,.52,.2),paper,body);
  gl_FragColor=vec4(c,a*(uMirror>.5?.34:1.)*uDim);
}`

const SHEET_VERTEX = /* glsl */ `
attribute vec4 seed;
uniform float uTime, uAmount; uniform vec3 uGoal;
varying vec2 vUv; varying float vLight, vAlpha;
mat3 turn(vec3 a){ vec3 s=sin(a), c=cos(a); return mat3(c.y*c.z,c.y*s.z,-s.y, s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y, c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y); }
void main(){
  vUv=uv;
  float t=fract(seed.x+uTime*(.06+seed.w*.035));
  vec3 from=vec3(-9.-seed.y*5.,1.2+seed.z*3.4,-11.+seed.y*5.);
  vec3 bend=vec3(-1.6+seed.y*1.5,3.4+seed.w*1.1,-3.6);
  vec3 at=mix(mix(from,bend,t),mix(bend,uGoal,t),t);
  float calm=smoothstep(.72,1.,t);
  vec3 p=position*vec3(.3,.4,1.)*mix(1.,.75,calm);
  p.z+=sin(position.x*3.+uTime*4.+seed.x*30.)*.045;
  mat3 m=turn(mix(vec3(uTime*(.8+seed.y)+seed.x*9.,uTime*.7+seed.z*9.,seed.w*6.),vec3(0.,-.5,0.),calm));
  vLight=.72+.28*abs((m*vec3(0.,0.,1.)).z);
  vAlpha=smoothstep(0.,.12,t)*(1.-smoothstep(.93,1.,t))*uAmount;
  gl_Position=projectionMatrix*viewMatrix*vec4(at+m*p,1.);
}`
const SHEET_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv; varying float vLight, vAlpha;
void main(){
  float line=step(.16,vUv.x)*step(vUv.x,.84)*step(.2,vUv.y)*step(vUv.y,.82)*step(.62,fract(vUv.y*8.));
  vec3 c=mix(vec3(1.,.995,.98),vec3(.42,.5,.72),line*.55);
  if(vUv.y>.6&&vUv.y<.69) c=mix(c,vec3(1.,.56,.27),line);
  gl_FragColor=vec4(c*vLight,vAlpha);
}`

const BUBBLE_VERTEX = /* glsl */ `
attribute vec4 seed;
uniform float uTime, uAmount; uniform vec3 uGoal; uniform float uSpread;
varying vec2 vUv; varying float vAlpha;
void main(){
  vUv=position.xy*2.;
  float t=fract(seed.x+uTime*(.05+seed.w*.06));
  vec3 at=vec3(uGoal.x+(seed.y-.5)*uSpread+sin(uTime*.9+seed.z*20.)*.12,t*(3.4+seed.z),(seed.z-.5)*2.2);
  float size=(.05+.15*seed.w*seed.w)*smoothstep(0.,.15,t)*(.7+.3*uSpread/3.4);
  vAlpha=smoothstep(0.,.05,t)*(1.-smoothstep(.82,1.,t))*uAmount;
  gl_Position=projectionMatrix*viewMatrix*vec4(at+vec3(position.xy*size*2.,0.),1.);
}`
const BUBBLE_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv; varying float vAlpha;
void main(){
  float r=length(vUv); if(r>1.) discard;
  float rim=pow(r,5.)*smoothstep(1.,.93,r);
  float shine=smoothstep(.26,.05,length(vUv-vec2(-.36,.42)))+smoothstep(.12,.02,length(vUv-vec2(.4,-.42)))*.6;
  vec3 film=.6+.4*cos(6.28*(r*.8+vUv.y*.35+vec3(0.,.33,.66)));
  vec3 c=mix(film,vec3(1.),clamp(shine,0.,1.));
  gl_FragColor=vec4(c,(rim*.85+shine*.95+.07)*vAlpha);
}`

const SPARK_VERTEX = /* glsl */ `
attribute vec4 state; // life, size, spin, warm
uniform float uPixels;
varying float vLife, vSpin, vWarm;
void main(){
  vLife=state.x; vSpin=state.z; vWarm=state.w;
  vec4 v=viewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=state.y*uPixels*sin(clamp(state.x,0.,1.)*3.1416*.5)/-v.z;
}`
const SPARK_FRAGMENT = /* glsl */ `
precision highp float;
varying float vLife, vSpin, vWarm;
void main(){
  if(vLife<=0.) discard;
  vec2 p=gl_PointCoord*2.-1.;
  p=mat2(cos(vSpin),sin(vSpin),-sin(vSpin),cos(vSpin))*p;
  // The logo's triangle again.
  float d=max(-p.x-.6,max(p.x*.45+p.y*.9,p.x*.45-p.y*.9)-.42);
  float a=smoothstep(.06,-.06,d);
  if(a<.01) discard;
  gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.56,.27),vWarm),a*min(1.,vLife*2.));
}`

const BOAT_VERTEX = /* glsl */ `
attribute vec3 tint;
uniform float uTime, uMirror; uniform vec3 uAt;
varying vec3 vTint, vWorld; varying float vY;
uniform float uSize;
void main(){
  float sway=sin(uTime*.8)*.045;
  vec3 p=position; p.xy=mat2(cos(sway),sin(sway),-sin(sway),cos(sway))*p.xy;
  p.x+=max(0.,p.y)*max(0.,p.y)*.03*sin(uTime*1.3);
  vec3 w=p*uSize+uAt; w.y+=sin(uTime*.9)*.035;
  if(uMirror>.5){ w.y=-w.y; w.x+=sin(w.y*7.+uTime*2.2)*.09*min(1.,-w.y); }
  vTint=tint; vY=w.y; vWorld=w;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`
const BOAT_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uMirror; varying vec3 vTint, vWorld; varying float vY;
${SKY}
void main(){
  // The boat passes behind the headline.
  float hidden=letters(cameraPosition,normalize(vWorld-cameraPosition)).a;
  if(hidden>.98) discard;
  vec3 night=mix(vTint*.62+uHorizon*.2,uWater,.12);
  vec3 c=mix(night,vTint*.94+uHorizon*.06,uDay);
  gl_FragColor=vec4(c,uMirror>.5?.36*exp(vY*.35):1.);
  gl_FragColor.a*=1.-hidden;
}`

const quad = () => new THREE.PlaneGeometry(1, 1)

export function createEffects(scene: THREE.Scene, shared: Uniforms) {
  const disposables: { dispose: () => void }[] = []

  function instanced(base: THREE.BufferGeometry, count: number, vertexShader: string, fragmentShader: string, uniforms: Uniforms, order: number) {
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.index = base.index
    geometry.setAttribute("position", base.getAttribute("position"))
    geometry.setAttribute("uv", base.getAttribute("uv"))
    geometry.setAttribute("seed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, () => Math.random()), 4))
    geometry.instanceCount = count
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...shared, ...uniforms }, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = order
    scene.add(mesh)
    disposables.push(geometry, material)
    return mesh
  }

  const goal = { value: new THREE.Vector3() }
  const lanternAmount = { value: 0 }
  const lanternDim = { value: 1 }
  const lanterns = [0, 1].map((mirror) =>
    instanced(quad(), LANTERNS, LANTERN_VERTEX, LANTERN_FRAGMENT, { uAmount: lanternAmount, uDim: lanternDim, uMirror: { value: mirror } }, mirror ? -4 : -2),
  )
  const sheetAmount = { value: 0 }
  const sheets = instanced(new THREE.PlaneGeometry(1, 1, 6, 1), SHEETS, SHEET_VERTEX, SHEET_FRAGMENT, { uAmount: sheetAmount, uGoal: goal }, 4)
  const bubbleAmount = { value: 0 }
  const bubbleSpread = { value: 3.4 }
  const bubbles = instanced(quad(), BUBBLES, BUBBLE_VERTEX, BUBBLE_FRAGMENT, { uAmount: bubbleAmount, uGoal: goal, uSpread: bubbleSpread }, 5)

  // A small sailing boat. Its big sail is the logo's triangle, and it crosses the sea once a day.
  const boatAt = { value: new THREE.Vector3(0, 0, -26) }
  const boatSize = { value: 1.7 }
  const hull = [0.12, 0.17, 0.36]
  const white = [1, 0.99, 0.97]
  const amber = [1, 0.53, 0.24]
  const parts: readonly (readonly [readonly number[], readonly number[]])[] = [
    [[-0.75, 0.2, 0.85, 0.2, 0.5, -0.06], hull],
    [[-0.75, 0.2, 0.5, -0.06, -0.5, -0.06], hull],
    [[0.03, 0.3, 0.03, 1.95, 1.0, 0.36], amber],
    [[-0.06, 0.3, -0.06, 1.7, -0.74, 0.36], white],
    [[-0.05, 0.2, 0.02, 0.2, 0, 2.05], hull],
  ]
  const boatGeometry = new THREE.BufferGeometry()
  boatGeometry.setAttribute("position", new THREE.Float32BufferAttribute(parts.flatMap(([p]) => [p[0], p[1], 0, p[2], p[3], 0, p[4], p[5], 0]), 3))
  boatGeometry.setAttribute("tint", new THREE.Float32BufferAttribute(parts.flatMap(([, color]) => [...color, ...color, ...color]), 3))
  disposables.push(boatGeometry)
  const boats = [0, 1].map((mirror) => {
    const material = new THREE.ShaderMaterial({ vertexShader: BOAT_VERTEX, fragmentShader: BOAT_FRAGMENT, uniforms: { ...shared, uAt: boatAt, uSize: boatSize, uMirror: { value: mirror } }, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(boatGeometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = -3
    scene.add(mesh)
    disposables.push(material)
    return mesh
  })

  const sparkPosition = new Float32Array(SPARKS * 3)
  const sparkState = new Float32Array(SPARKS * 4)
  const sparkMotion = new Float32Array(SPARKS * 4)
  const sparkGeometry = new THREE.BufferGeometry()
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPosition, 3).setUsage(THREE.DynamicDrawUsage))
  sparkGeometry.setAttribute("state", new THREE.BufferAttribute(sparkState, 4).setUsage(THREE.DynamicDrawUsage))
  const pixels = { value: 1000 }
  const sparkMaterial = new THREE.ShaderMaterial({ vertexShader: SPARK_VERTEX, fragmentShader: SPARK_FRAGMENT, uniforms: { uPixels: pixels }, transparent: true, depthWrite: false, depthTest: false })
  const sparkPoints = new THREE.Points(sparkGeometry, sparkMaterial)
  sparkPoints.frustumCulled = false
  sparkPoints.renderOrder = 9
  scene.add(sparkPoints)
  disposables.push(sparkGeometry, sparkMaterial)
  let nextSpark = 0

  return {
    /** Sends out little triangles from a point in the scene. */
    burst(at: THREE.Vector3, count: number, speed: number) {
      for (let n = 0; n < count; n += 1) {
        const i = nextSpark
        nextSpark = (nextSpark + 1) % SPARKS
        const angle = Math.random() * Math.PI * 2
        const push = speed * (0.35 + Math.random() * 0.65)
        sparkPosition.set([at.x, at.y, at.z], i * 3)
        sparkMotion.set([Math.cos(angle) * push, Math.sin(angle) * push + speed * 0.3, (Math.random() - 0.5) * push, (Math.random() - 0.5) * 7], i * 4)
        sparkState.set([1, 0.05 + Math.random() * 0.075, Math.random() * 6, Math.random() < 0.55 ? 1 : 0], i * 4)
      }
    },
    setPixels: (height: number, fovRadians: number) => {
      pixels.value = height / Math.tan(fovRadians / 2)
    },
    update({ delta, hour, look, pages, voice, hasTitle, place, aspect }: EffectState) {
      const clock = hour < 5.6 ? hour + 24 : hour
      goal.value.set(place.x, place.height, 0.4)
      bubbleSpread.value = 3.6 * place.scale
      lanternAmount.value = during(clock, 17.9, 19.4, 22, 24.2)
      lanternDim.value = THREE.MathUtils.lerp(1, 0.62, look)
      sheetAmount.value = smooth(pages, 0.25, 0.8)
      bubbleAmount.value = smooth(voice, 0.25, 0.8)
      lanterns.forEach((mesh) => (mesh.visible = lanternAmount.value > 0.01))
      boats.forEach((mesh) => (mesh.visible = hasTitle || lanternAmount.value > 0.3))
      sheets.visible = sheetAmount.value > 0.01
      bubbles.visible = bubbleAmount.value > 0.01
      boatAt.value.x = THREE.MathUtils.lerp(-1.08, 1.08, (clock - 5.6) / 24) * 10.2 * aspect
      boatSize.value = aspect > 1 ? 1.7 : 1.25

      for (let i = 0; i < SPARKS; i += 1) {
        if (sparkState[i * 4] <= 0) continue
        sparkState[i * 4] -= delta * 0.85
        sparkState[i * 4 + 2] += sparkMotion[i * 4 + 3] * delta
        sparkMotion[i * 4 + 1] -= delta * 0.7
        for (let axis = 0; axis < 3; axis += 1) {
          sparkMotion[i * 4 + axis] *= Math.exp(-1.6 * delta)
          sparkPosition[i * 3 + axis] += sparkMotion[i * 4 + axis] * delta
        }
      }
      sparkGeometry.getAttribute("position").needsUpdate = true
      sparkGeometry.getAttribute("state").needsUpdate = true
    },
    dispose: () => disposables.forEach((item) => item.dispose()),
  }
}
