import { SHAPE_COUNT, createRandomBuffer, createShapeBuffers } from "./shapes"

const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 seed;
layout(location=2) in vec4 s0;
layout(location=3) in vec4 s1;
layout(location=4) in vec4 s2;
layout(location=5) in vec4 s3;
layout(location=6) in vec4 s4;
uniform float uStage, uTime, uAspect, uScale, uIntro, uPush;
uniform vec2 uOffset, uPointer;
out vec4 vColor;

vec4 shape(int i){ return i==0?s0:i==1?s1:i==2?s2:i==3?s3:s4; }
vec3 tint(float c){
  if(c<.5) return vec3(1.);
  if(c<1.5) return vec3(.059,.114,.22);
  if(c<2.5) return vec3(1.,.478,.184);
  return vec3(.68,.78,1.);
}
void main(){
  int a=int(clamp(floor(uStage),0.,3.));
  float f=clamp(uStage-float(a),0.,1.);
  float m=smoothstep(seed.x*.45,seed.x*.45+.55,f);
  vec4 A=shape(a),B=shape(a+1);
  vec3 p=mix(A.xyz,B.xyz,m);
  float fly=sin(m*3.14159);

  // The waveform breathes as if someone is speaking.
  float voice=max(0.,1.-abs(uStage-2.)*1.6);
  p.y*=1.-voice*(.28+.28*sin(uTime*3.2+p.x*5.5)*cos(uTime*1.7+p.x*2.));

  vec3 dir=normalize(seed.yzw-.5+1e-4);
  p+=dir*fly*(.35+seed.x*.5);
  float gather=1.-uIntro;
  p+=dir*gather*(1.2+seed.x*2.);
  p+=.006*vec3(sin(uTime+seed.y*40.),cos(uTime*.9+seed.z*40.),0.);

  float ry=(sin(uTime*.32)*.2+uPointer.x*.22)*(1.-voice*.6), rx=-uPointer.y*.12+.04*sin(uTime*.25);
  p.xz=mat2(cos(ry),sin(ry),-sin(ry),cos(ry))*p.xz;
  p.yz=mat2(cos(rx),sin(rx),-sin(rx),cos(rx))*p.yz;

  float persp=3.6/(3.6-p.z);
  vec2 c=p.xy*persp*uScale;

  // Triangles step aside around the pointer.
  vec2 q=uPointer*vec2(uAspect,1.)-uOffset*vec2(uAspect,1.);
  vec2 away=c-q; float d=length(away);
  c+=normalize(away+1e-4)*.13*uPush*smoothstep(.34,0.,d);

  float spin=(fly+gather)*(seed.y-.5)*14.+(seed.w-.5)*.25;
  float tilt=cos((fly+gather)*seed.z*9.);
  vec2 k=corner; k.y*=mix(1.,abs(tilt),.8);
  k=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*k;
  float size=(.0085+.0085*seed.z*seed.z)*persp*uScale/.62;
  c+=k*size;
  gl_Position=vec4(c.x/uAspect+uOffset.x,c.y+uOffset.y,-p.z*.2,1.);

  vec3 col=mix(tint(A.w),tint(B.w),step(.5,m));
  float light=.86+.14*tilt;
  // Facets: each triangle catches a slightly different amount of light.
  col=mix(col,A.w>1.5&&A.w<2.5?vec3(.93,.36,.08):A.w>2.5?vec3(.55,.67,.98):vec3(.62,.74,1.),step(.62,seed.y)*seed.w*.6);
  float far=smoothstep(.1,-1.3,p.z)*.62;
  vColor=vec4(mix(col*light,vec3(.169,.341,.851),far),1.);
}`

const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vColor; out vec4 color;
void main(){ color=vColor; }`

export type Frame = {
  /** 0 to 4: which shape, with fractions meaning "in transit". */
  stage: number
  time: number
  /** 0 = scattered, 1 = assembled. */
  intro: number
  /** Pointer in clip space, -1 to 1. */
  pointer: readonly [number, number]
  /** 0 to 1: how strongly triangles avoid the pointer. */
  push: number
}

export type Renderer = { draw: (frame: Frame) => void; resize: () => void; destroy: () => void }

const WIDE_QUERY = "(min-width: 900px)"

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

/** Returns null when WebGL2 is unavailable, so the caller can fall back to the flat logo. */
export function createRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" })
  if (!gl) return null
  const program = gl.createProgram()
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  if (!program || !vertex || !fragment) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const count = window.matchMedia(WIDE_QUERY).matches ? 13000 : 6500
  const buffers: (WebGLBuffer | null)[] = []
  const upload = (location: number, data: Float32Array, size: number, divisor: number) => {
    const buffer = gl.createBuffer()
    buffers.push(buffer)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0)
    gl.vertexAttribDivisor(location, divisor)
  }
  // The triangle from the logo, pointing right.
  upload(0, new Float32Array([-0.8, 0.95, -0.8, -0.95, 1.15, 0]), 2, 0)
  upload(1, createRandomBuffer(count), 4, 1)
  createShapeBuffers(count).forEach((data, i) => upload(2 + i, data, 4, 1))

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const locations = {
    stage: uniform("uStage"),
    time: uniform("uTime"),
    intro: uniform("uIntro"),
    aspect: uniform("uAspect"),
    scale: uniform("uScale"),
    offset: uniform("uOffset"),
    pointer: uniform("uPointer"),
    push: uniform("uPush"),
  }
  gl.enable(gl.DEPTH_TEST)

  function resize() {
    if (!gl) return
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio))
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio))
    canvas.width = width
    canvas.height = height
    const aspect = width / height
    const isWide = window.matchMedia(WIDE_QUERY).matches
    gl.viewport(0, 0, width, height)
    gl.uniform1f(locations.aspect, aspect)
    // Wide: right-hand side. Narrow: upper half, above the copy.
    gl.uniform1f(locations.scale, isWide ? Math.min(0.62, aspect * 0.35) : Math.min(0.32, aspect * 0.56))
    gl.uniform2f(locations.offset, isWide ? 0.47 : 0, isWide ? 0 : 0.42)
  }
  resize()

  return {
    resize,
    draw({ stage, time, intro, pointer, push }) {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(locations.stage, Math.min(SHAPE_COUNT - 1, Math.max(0, stage)))
      gl.uniform1f(locations.time, time)
      gl.uniform1f(locations.intro, intro)
      gl.uniform2f(locations.pointer, pointer[0], pointer[1])
      gl.uniform1f(locations.push, push)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, count)
    },
    destroy() {
      buffers.forEach((buffer) => gl.deleteBuffer(buffer))
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    },
  }
}
