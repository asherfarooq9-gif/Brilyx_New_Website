import * as THREE from "three"
import { skyAt } from "./hours"
import { OBJECT_NAMES, createObjects, type ObjectName } from "./objects"
import { BACKGROUND_FRAGMENT, BACKGROUND_VERTEX, GLASS_FRAGMENT, GLASS_VERTEX, RIPPLE_COUNT } from "./shaders"

export type WorldTarget = {
  hour: number
  /** 0 looks at the horizon, 1 looks up into open sky. */
  look: number
  object: ObjectName | null
  /** 0 is under the water, 1 is fully risen. */
  rise: number
}

export type World = {
  target: WorldTarget
  pointer: { x: number; y: number }
  spin: (dx: number, dy: number) => void
  ripple: (clientX: number, clientY: number) => void
  start: () => void
  stop: () => void
  renderOnce: () => void
  resize: () => void
  destroy: () => void
}

const FOV = 35
const CAMERA_HEIGHT = 1.02
const PITCH_HORIZON = 0.118
/** On phones the horizon sits higher, so the copy below it is over dark water. */
const PITCH_HORIZON_NARROW = 0.035
const PITCH_SKY = 0.5
const WIDE_ASPECT = 1.05
/** Quality steps: the renderer drops one whenever frames stay slow. */
const PIXEL_RATIOS = [1.5, 1.15, 0.85, 0.6] as const
const SLOW_FRAME_MS = 24

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const follow = (rate: number, delta: number) => 1 - Math.exp(-rate * delta)

export function createWorld(canvas: HTMLCanvasElement): World | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  } catch {
    return null
  }
  // Colours are authored for the screen, so skip three's linear-to-sRGB conversion.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.autoClear = false

  const target: WorldTarget = { hour: 5.6, look: 0, object: null, rise: 0 }
  const pointer = { x: 0, y: 0 }
  const shown = { hour: 5.6, look: 0, x: 0, y: 0 }
  const rises: Record<ObjectName, number> = { logo: 0, pages: 0, voice: 0, links: 0 }
  const velocity = { x: 0, y: 0 }
  const turn = { x: 0, y: 0 }

  const shared = {
    uTop: { value: new THREE.Vector3() },
    uMid: { value: new THREE.Vector3() },
    uHorizon: { value: new THREE.Vector3() },
    uWater: { value: new THREE.Vector3() },
    uSun: { value: new THREE.Vector3() },
    uSunDir: { value: new THREE.Vector3() },
    uStars: { value: 0 },
    uDay: { value: 0 },
    uTime: { value: 0 },
  }
  const ripples = Array.from({ length: RIPPLE_COUNT }, () => new THREE.Vector3(0, 0, -100))
  let nextRipple = 0

  const background = new THREE.ShaderMaterial({
    vertexShader: BACKGROUND_VERTEX,
    fragmentShader: BACKGROUND_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...shared,
      uCamera: { value: new THREE.Vector3() },
      uView: { value: new THREE.Vector2() },
      uPitch: { value: 0 },
      uYaw: { value: 0 },
      uRipples: { value: ripples },
    },
  })
  const backScene = new THREE.Scene()
  const triangle = new THREE.BufferGeometry()
  triangle.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const backdrop = new THREE.Mesh(triangle, background)
  backdrop.frustumCulled = false
  backScene.add(backdrop)

  const materials: THREE.Material[] = []
  const glass = (isMirror: boolean, isBack: boolean, isWarm: boolean) => {
    const material = new THREE.ShaderMaterial({
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_FRAGMENT,
      transparent: true,
      depthWrite: !isBack,
      side: isBack ? THREE.BackSide : THREE.FrontSide,
      uniforms: {
        ...shared,
        uMirror: { value: isMirror ? 1 : 0 },
        uBack: { value: isBack ? 1 : 0 },
        uWarm: { value: isWarm ? 1 : 0 },
        uTint: { value: isWarm ? new THREE.Vector3(1.05, 0.6, 0.3) : new THREE.Vector3(0.93, 0.98, 1.06) },
      },
    })
    materials.push(material)
    return material
  }

  const scene = new THREE.Scene()
  function createSet(isMirror: boolean) {
    const variants = [false, true].map((isWarm) => ({ back: glass(isMirror, true, isWarm), front: glass(isMirror, false, isWarm) }))
    const objects = createObjects((parent, geometry, isWarm = false) => {
      const { back, front } = variants[isWarm ? 1 : 0]
      const piece = new THREE.Group()
      const inner = new THREE.Mesh(geometry, back)
      const outer = new THREE.Mesh(geometry, front)
      inner.renderOrder = isMirror ? 0 : 2
      outer.renderOrder = isMirror ? 1 : 3
      piece.add(inner, outer)
      parent.add(piece)
      return piece
    })
    const root = new THREE.Group()
    root.scale.y = isMirror ? -1 : 1
    OBJECT_NAMES.forEach((name) => root.add(objects[name].group))
    scene.add(root)
    return objects
  }
  const sets = [createSet(false), createSet(true)]

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50)
  camera.rotation.order = "YXZ"
  let quality = 0
  let slowFrames = 0
  let frame = 0
  let last = 0
  let aspect = 1

  function resize() {
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    aspect = width / height
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, PIXEL_RATIOS[quality]))
    renderer.setSize(width, height, false)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    background.uniforms.uView.value.set(half * aspect, half)
  }

  function dropRipple(x: number, z: number) {
    ripples[nextRipple].set(x, z, shared.uTime.value)
    nextRipple = (nextRipple + 1) % RIPPLE_COUNT
  }

  const placement = (name: ObjectName) => {
    const isWide = aspect > WIDE_ASPECT
    const size = name === "voice" ? 0.95 : 1
    return isWide
      ? { x: Math.min(1.5, aspect * 0.86), scale: size, height: 1.56 }
      : { x: 0, scale: size * Math.min(0.6, 0.33 + aspect * 0.46), height: 1.24 }
  }

  function draw(delta: number) {
    const time = shared.uTime.value
    // Take the short way round when the day wraps past dawn.
    if (Math.abs(target.hour - shown.hour) > 12) shown.hour += target.hour > shown.hour ? 24 : -24
    shown.hour = mix(shown.hour, target.hour, follow(4.5, delta))
    shown.look = mix(shown.look, target.look, follow(4, delta))
    shown.x = mix(shown.x, pointer.x, follow(3, delta))
    shown.y = mix(shown.y, pointer.y, follow(3, delta))

    const sky = skyAt(shown.hour)
    shared.uTop.value.fromArray(sky.top)
    shared.uMid.value.fromArray(sky.mid)
    shared.uHorizon.value.fromArray(sky.horizon)
    shared.uWater.value.fromArray(sky.water)
    shared.uSun.value.fromArray(sky.sun)
    shared.uSunDir.value.set(sky.sunSide, sky.sunHeight, -1).normalize()
    shared.uStars.value = sky.stars
    shared.uDay.value = sky.day

    const pitch = mix(aspect > WIDE_ASPECT ? PITCH_HORIZON : PITCH_HORIZON_NARROW, PITCH_SKY, shown.look) + shown.y * 0.012
    const yaw = -shown.x * 0.03
    camera.position.set(shown.x * 0.14, CAMERA_HEIGHT, 6)
    camera.rotation.set(pitch, yaw, 0)
    background.uniforms.uCamera.value.copy(camera.position)
    background.uniforms.uPitch.value = pitch
    background.uniforms.uYaw.value = yaw

    turn.y += velocity.x * delta
    turn.x = mix(turn.x + velocity.y * delta, 0, follow(1.2, delta))
    velocity.x *= Math.exp(-2.1 * delta)
    velocity.y *= Math.exp(-3 * delta)
    turn.y = mix(turn.y, 0, follow(0.35, delta))

    OBJECT_NAMES.forEach((name) => {
      const goal = name === target.object ? target.rise : 0
      const before = rises[name]
      rises[name] = mix(before, goal, follow(3.2, delta))
      const rise = rises[name]
      const place = placement(name)
      const y = mix(-1.75, place.height, rise) + Math.sin(time * 0.75) * 0.035 * rise
      const isMoving = Math.abs(rise - before) > 0.0015 && y < 1.15 * place.scale && y > -1.05 * place.scale
      if (isMoving && Math.random() < delta * 9) dropRipple(place.x + (Math.random() - 0.5) * 1.3, (Math.random() - 0.5) * 0.5)
      sets.forEach((objects) => {
        const { group, animate } = objects[name]
        group.visible = rise > 0.01
        if (!group.visible) return
        animate(time)
        group.position.set(place.x, y, 0)
        group.scale.setScalar(place.scale)
        group.rotation.set(turn.x + shown.y * -0.1, -0.42 + turn.y + shown.x * 0.28 + Math.sin(time * 0.3) * 0.14 + (1 - rise) * 1.5, 0)
      })
    })

    renderer.clear()
    renderer.render(backScene, camera)
    renderer.render(scene, camera)
  }

  function loop(now: number) {
    const elapsed = now - last
    last = now
    const delta = Math.min(0.05, elapsed / 1000)
    shared.uTime.value += delta
    draw(delta)
    if (elapsed < 400) slowFrames = elapsed > SLOW_FRAME_MS ? slowFrames + 1 : Math.max(0, slowFrames - 2)
    if (slowFrames > 40 && quality < PIXEL_RATIOS.length - 1) {
      quality += 1
      slowFrames = 0
      resize()
    }
    frame = requestAnimationFrame(loop)
  }

  resize()
  return {
    target,
    pointer,
    resize,
    spin(dx, dy) {
      velocity.x = THREE.MathUtils.clamp(velocity.x + dx * 0.05, -9, 9)
      velocity.y = THREE.MathUtils.clamp(velocity.y + dy * 0.03, -4, 4)
    },
    ripple(clientX, clientY) {
      const ray = new THREE.Vector3((clientX / canvas.clientWidth) * 2 - 1, 1 - (clientY / canvas.clientHeight) * 2, 0.5)
      ray.unproject(camera).sub(camera.position).normalize()
      if (ray.y > -0.012) return
      const distance = -camera.position.y / ray.y
      dropRipple(camera.position.x + ray.x * distance, camera.position.z + ray.z * distance)
    },
    start() {
      cancelAnimationFrame(frame)
      last = performance.now()
      frame = requestAnimationFrame(loop)
    },
    stop: () => cancelAnimationFrame(frame),
    /** Jumps straight to the target. Used when motion is reduced. */
    renderOnce() {
      OBJECT_NAMES.forEach((name) => {
        rises[name] = name === target.object ? target.rise : 0
      })
      shown.hour = target.hour
      shown.look = target.look
      draw(0)
    },
    destroy() {
      cancelAnimationFrame(frame)
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) node.geometry.dispose()
      })
      materials.forEach((material) => material.dispose())
      background.dispose()
      triangle.dispose()
      renderer.dispose()
    },
  }
}
