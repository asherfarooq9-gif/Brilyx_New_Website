import * as THREE from "three"
import { skyAt } from "./hours"
import { OBJECT_NAMES, createObjects, type ObjectName } from "./objects"
import { createEffects } from "./effects"
import { createTitle } from "./title"
import { BIRD_FRAGMENT, BIRD_VERTEX, BACKGROUND_FRAGMENT, BACKGROUND_VERTEX, GLASS_FRAGMENT, GLASS_VERTEX, RIPPLE_COUNT } from "./shaders"

export type WorldTarget = {
  hour: number
  /** 0 looks at the horizon, 1 looks up into open sky. */
  look: number
  object: ObjectName | null
  /** 0 is under the water, 1 is fully risen. */
  rise: number
  /** Headline that stands in the sea, already split into lines. */
  title: readonly string[] | null
  titleRise: number
}

export type World = {
  target: WorldTarget
  pointer: { x: number; y: number }
  spin: (dx: number, dy: number) => void
  /** Touches the scene: a ripple on water and a few sparks. A press sends out many more. */
  touch: (clientX: number, clientY: number, isPress: boolean) => void
  start: () => void
  stop: () => void
  renderOnce: () => void
  resize: () => void
  destroy: () => void
}

const FOV = 35
const CAMERA_HEIGHT = 1.02
const PITCH_HORIZON = 0.1
/** On phones the horizon sits higher, so the copy below it is over dark water. */
const PITCH_HORIZON_NARROW = 0.004
const PITCH_SKY = 0.5
const WIDE_ASPECT = 1.05
const TITLE_Z = -20
const INK_DAY = new THREE.Vector3(0.055, 0.095, 0.24)
const INK_NIGHT = new THREE.Vector3(1, 0.985, 0.97)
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

  const target: WorldTarget = { hour: 5.6, look: 0, object: null, rise: 0, title: null, titleRise: 0 }
  const pointer = { x: 0, y: 0 }
  // Starts in the dark, so the first thing you see is the sun coming up.
  const shown = { hour: 27.4, look: 0, x: 0, y: 0 }
  const rises: Record<ObjectName, number> = { logo: 0, pages: 0, voice: 0, links: 0 }
  const velocity = { x: 0, y: 0 }
  const turn = { x: 0, y: 0 }

  const title = createTitle(renderer.capabilities.getMaxAnisotropy())
  let shownTitle: readonly string[] | null = null
  let titleRise = 0

  const shared = {
    uTop: { value: new THREE.Vector3() },
    uMid: { value: new THREE.Vector3() },
    uHorizon: { value: new THREE.Vector3() },
    uWater: { value: new THREE.Vector3() },
    uSun: { value: new THREE.Vector3() },
    uSunDir: { value: new THREE.Vector3() },
    uStars: { value: 0 },
    uDay: { value: 0 },
    uAurora: { value: 0 },
    uInk: { value: new THREE.Vector3(1, 1, 1) },
    uTitle: { value: title.texture },
    uTitleBox: { value: new THREE.Vector4(0, 0, 1, 1) },
    uTitleRise: { value: 0 },
    uTitleZ: { value: TITLE_Z },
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

  const BIRDS = 13
  const flock = new THREE.InstancedBufferGeometry()
  flock.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.45, 0, 0, 0.55, 1, 0, 0.25, 0, 0, -0.45, -1, 0, 0.25, 0, 0, 0.55], 3))
  flock.setAttribute("seed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: BIRDS * 4 }, () => Math.random()), 4))
  flock.instanceCount = BIRDS
  const birdMaterial = new THREE.ShaderMaterial({ vertexShader: BIRD_VERTEX, fragmentShader: BIRD_FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: shared })
  materials.push(birdMaterial)
  const birds = new THREE.Mesh(flock, birdMaterial)
  birds.frustumCulled = false
  birds.renderOrder = -1
  scene.add(birds)

  const effects = createEffects(scene, shared)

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
    placeTitle()
    effects.setPixels(height * renderer.getPixelRatio(), THREE.MathUtils.degToRad(FOV))
  }

  function dropRipple(x: number, z: number) {
    ripples[nextRipple].set(x, z, shared.uTime.value)
    nextRipple = (nextRipple + 1) % RIPPLE_COUNT
  }

  /** Fits the headline to the window: as wide as it can be without leaving the sky. */
  function placeTitle() {
    if (!shownTitle) return
    const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (6 - TITLE_Z)
    const viewWidth = viewHeight * aspect
    const isWide = aspect > WIDE_ASPECT
    const margin = isWide ? Math.max(0.04, 0.5 - 0.5 * Math.min(1, 1768 / (canvas.clientWidth || 1)) + 0.04) : 0.05
    const size = Math.min((viewWidth * (1 - margin * 2)) / title.width, (viewHeight * (isWide ? 0.56 : 0.46)) / title.height)
    shared.uTitleBox.value.set(-viewWidth / 2 + viewWidth * margin - title.padding * size, -title.descent * size, title.boxWidth * size, title.boxHeight * size)
  }

  const placement = (name: ObjectName) => {
    const isWide = aspect > WIDE_ASPECT
    const size = name === "voice" ? 0.86 : 0.9
    return isWide
      ? { x: Math.min(1.95, aspect * 1.08), scale: size * 0.8, height: 2.1 }
      : { x: aspect * 0.52, scale: size * Math.min(0.42, 0.15 + aspect * 0.34), height: 0.5 }
  }

  function draw(delta: number) {
    const time = shared.uTime.value
    // Take the short way round when the day wraps past dawn.
    if (Math.abs(target.hour - shown.hour) > 12) shown.hour += target.hour > shown.hour ? 24 : -24
    shown.hour = mix(shown.hour, target.hour, follow(shared.uTime.value < 3 ? 1.5 : 4.5, delta))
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
    const clock = shown.hour < 5.6 ? shown.hour + 24 : shown.hour
    shared.uAurora.value = THREE.MathUtils.smoothstep(clock, 23.6, 25) * (1 - THREE.MathUtils.smoothstep(clock, 27.6, 28.9))

    shared.uInk.value.lerpVectors(INK_NIGHT, INK_DAY, THREE.MathUtils.smoothstep(sky.day, 0.3, 0.6))
    const isSame = target.title === shownTitle
    titleRise = mix(titleRise, isSame && target.title ? target.titleRise : 0, follow(isSame ? 2.1 : 6, delta))
    if (!isSame && titleRise < 0.03) {
      shownTitle = target.title
      titleRise = 0
      if (shownTitle) {
        title.draw(shownTitle)
        placeTitle()
      }
    }
    shared.uTitleRise.value = titleRise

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
      const y = mix(-1.5, place.height, rise) + Math.sin(time * 0.75) * 0.035 * rise
      const isMoving = Math.abs(rise - before) > 0.0015 && y < 1.15 * place.scale && y > -1.05 * place.scale
      if (isMoving && Math.random() < delta * 9) dropRipple(place.x + (Math.random() - 0.5) * 1.3, (Math.random() - 0.5) * 0.5)
      sets.forEach((objects) => {
        const { group, animate } = objects[name]
        group.visible = rise > 0.01
        if (!group.visible) return
        animate(time)
        // The glass drifts towards the pointer like a lens over the letters.
        group.position.set(place.x + shown.x * 0.42 * rise, y - shown.y * 0.2 * rise, 0)
        group.scale.setScalar(place.scale)
        group.rotation.set(turn.x + shown.y * -0.1, -0.42 + turn.y + shown.x * 0.28 + Math.sin(time * 0.3) * 0.14 + (1 - rise) * 1.5, 0)
      })
    })

    if (rises.voice > 0.6 && Math.random() < delta * 2.2) dropRipple(placement("voice").x, 0)
    effects.update({ time, delta, hour: shown.hour, look: shown.look, pages: rises.pages, voice: rises.voice, hasTitle: shownTitle !== null, place: placement("pages"), aspect })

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
    touch(clientX, clientY, isPress) {
      const ray = new THREE.Vector3((clientX / canvas.clientWidth) * 2 - 1, 1 - (clientY / canvas.clientHeight) * 2, 0.5)
      ray.unproject(camera).sub(camera.position).normalize()
      effects.burst(ray.clone().multiplyScalar(5).add(camera.position), isPress ? 26 : 1, isPress ? 2.4 : 0.3)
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
      shownTitle = target.title
      titleRise = target.title ? target.titleRise : 0
      if (shownTitle) {
        title.draw(shownTitle)
        placeTitle()
      }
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
      title.dispose()
      effects.dispose()
      renderer.dispose()
    },
  }
}
