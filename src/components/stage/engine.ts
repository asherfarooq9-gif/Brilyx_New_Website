import * as THREE from "three"
import type { ObjectKey } from "./object-keys"
import { createObject, type StageObject } from "./objects"
import { FLOOR_FRAGMENT, FLOOR_VERTEX, METAL_FRAGMENT, METAL_VERTEX, PANORAMA_FRAGMENT, RIPPLE_COUNT } from "./shaders"
import { createNoiseTextures } from "./textures"

export type StageOptions = {
  /** Vertical position of the object: 0 is the middle of the canvas, positive is lower. */
  drop: number
  /** Object size on wide and narrow screens. */
  size: readonly [wide: number, narrow: number]
  /** Called when the device can't keep up even at the lowest quality. */
  onTooSlow?: () => void
  /** Allows software rendering, which is far too slow for live use. Only the picture script needs it. */
  allowSoftware?: boolean
}

export type StageEngine = {
  show: (key: ObjectKey) => void
  /** Extra turn from scrolling, in radians. */
  setTurn: (radians: number) => void
  pointer: { x: number; y: number }
  spin: (dx: number) => void
  ripple: (x: number, y: number) => void
  start: () => void
  stop: () => void
  /** Resolves when the shaders are ready, so the first frame doesn't freeze the page. */
  ready: Promise<unknown>
  /** Draws one exact moment, for the picture script. */
  drawAt: (seconds: number, radians: number) => void
  resize: () => void
  destroy: () => void
}

const FOV = 32
const CAMERA_HEIGHT = 1.35
const CAMERA_DISTANCE = 6.6
/** Quality steps: the renderer drops one whenever frames stay slow. */
const PIXEL_RATIOS = [1.5, 1.15, 0.85, 0.65] as const
const SLOW_FRAME_MS = 24
const TOO_SLOW_FRAME_MS = 45
const PANORAMA_SIZE = [512, 256] as const

const follow = (rate: number, delta: number) => 1 - Math.exp(-rate * delta)

export function createStage(canvas: HTMLCanvasElement, keys: readonly ObjectKey[], options: StageOptions): StageEngine | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !options.allowSoftware })
  } catch {
    return null
  }
  // Tones are authored for the screen, so skip three's linear-to-sRGB conversion.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.autoClear = false

  const first = keys[0]
  const time = { value: 0 }
  const textures = createNoiseTextures()
  const panorama = new THREE.WebGLRenderTarget(PANORAMA_SIZE[0], PANORAMA_SIZE[1], { depthBuffer: false, wrapS: THREE.RepeatWrapping })
  const ripples = Array.from({ length: RIPPLE_COUNT }, () => new THREE.Vector3(0, 0, -100))
  let nextRipple = 0
  const floor = new THREE.ShaderMaterial({
    vertexShader: FLOOR_VERTEX,
    fragmentShader: FLOOR_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTime: time,
      uCamera: { value: new THREE.Vector3() },
      uView: { value: new THREE.Vector2() },
      uPitch: { value: 0 },
      uYaw: { value: 0 },
      uFloor: { value: 1 },
      uRipples: { value: ripples },
      uHasRipples: { value: false },
      uSlope: { value: textures.slope },
      uPanorama: { value: panorama.texture },
    },
  })
  const backScene = new THREE.Scene()
  const cover = new THREE.BufferGeometry()
  cover.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const backdrop = new THREE.Mesh(cover, floor)
  backdrop.frustumCulled = false
  backScene.add(backdrop)
  const studio = new THREE.ShaderMaterial({ vertexShader: FLOOR_VERTEX, fragmentShader: PANORAMA_FRAGMENT, depthTest: false, depthWrite: false, uniforms: { uTime: time } })
  const studioScene = new THREE.Scene()
  const studioCover = new THREE.Mesh(cover, studio)
  studioCover.frustumCulled = false
  studioScene.add(studioCover)

  const scene = new THREE.Scene()
  const materials: THREE.ShaderMaterial[] = [floor, studio]
  const actors = [...new Set(keys)].map((key) => {
    // Each object fades on its own, so its metal needs its own opacity.
    const alpha = { value: key === first ? 1 : 0 }
    const copies = [0, 1].map((mirror): StageObject => {
      const metalOf = [0, 1].map((accent) => {
        const material = new THREE.ShaderMaterial({
          vertexShader: METAL_VERTEX,
          fragmentShader: METAL_FRAGMENT,
          transparent: true,
          uniforms: { uTime: time, uMirror: { value: mirror }, uAlpha: alpha, uAccent: { value: accent }, uWobble: { value: textures.wobble }, uPanorama: { value: panorama.texture } },
        })
        materials.push(material)
        return material
      })
      const copy = createObject(key, (parent, geometry, isAccent = false) => {
        const mesh = new THREE.Mesh(geometry, metalOf[isAccent ? 1 : 0])
        mesh.renderOrder = mirror ? 0 : 1
        parent.add(mesh)
        return mesh
      })
      const root = new THREE.Group()
      root.scale.y = mirror ? -1 : 1
      root.add(copy.group)
      scene.add(root)
      return copy
    })
    return { key, alpha, copies }
  })

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40)
  camera.rotation.order = "YXZ"
  const pointer = { x: 0, y: 0 }
  const shown = { x: 0, y: 0, turn: 0 }
  let target: ObjectKey = first
  let turn = 0
  let velocity = 0
  let dragged = 0
  let entrance = 0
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
    floor.uniforms.uView.value.set(half * aspect, half)
  }

  function draw(delta: number) {
    shown.x += (pointer.x - shown.x) * follow(3, delta)
    shown.y += (pointer.y - shown.y) * follow(3, delta)
    shown.turn += (turn - shown.turn) * follow(6, delta)
    entrance += (1 - entrance) * follow(1.6, delta)
    dragged += velocity * delta
    velocity *= Math.exp(-2 * delta)
    dragged *= Math.exp(-0.3 * delta)

    const size = aspect > 1 ? options.size[0] : options.size[1]
    const height = size * 1.12 + 0.12
    const half = THREE.MathUtils.degToRad(FOV / 2)
    const pitch = Math.atan((height - CAMERA_HEIGHT) / CAMERA_DISTANCE) + options.drop * half + shown.y * 0.015
    camera.position.set(shown.x * 0.25, CAMERA_HEIGHT, CAMERA_DISTANCE)
    camera.rotation.set(pitch, shown.x * 0.036, 0)
    floor.uniforms.uCamera.value.copy(camera.position)
    floor.uniforms.uPitch.value = pitch
    floor.uniforms.uYaw.value = shown.x * 0.036
    floor.uniforms.uFloor.value = entrance

    actors.forEach(({ key, alpha, copies }) => {
      const goal = key === target ? 1 : 0
      alpha.value += (goal - alpha.value) * follow(goal ? 3.4 : 7, delta)
      const eased = alpha.value
      copies.forEach(({ group, animate }) => {
        group.visible = eased > 0.01
        if (!group.visible) return
        animate(time.value)
        const wide = key === "voice" ? 0.86 : 1
        group.position.set(0, height + Math.sin(time.value * 0.8) * 0.03 - (1 - eased) * 0.12, 0)
        group.scale.setScalar(size * wide * (0.94 + 0.06 * eased))
        group.rotation.set(shown.y * 0.1, -0.35 + shown.turn + dragged + shown.x * 0.3 + Math.sin(time.value * 0.32) * 0.22 + (1 - entrance) * 1.6, 0)
      })
    })
    floor.uniforms.uHasRipples.value = ripples.some((ripple) => time.value - ripple.z < 4)
    renderer.setRenderTarget(panorama)
    renderer.render(studioScene, camera)
    renderer.setRenderTarget(null)
    renderer.clear()
    renderer.render(backScene, camera)
    renderer.render(scene, camera)
  }

  function loop(now: number) {
    const elapsed = now - last
    last = now
    const delta = Math.min(0.05, elapsed / 1000)
    time.value += delta
    draw(delta)
    if (elapsed < 400) slowFrames = elapsed > SLOW_FRAME_MS ? slowFrames + 1 : Math.max(0, slowFrames - 2)
    if (slowFrames > 40 && quality < PIXEL_RATIOS.length - 1) {
      quality += 1
      slowFrames = 0
      resize()
    } else if (slowFrames > 90 && elapsed > TOO_SLOW_FRAME_MS) {
      options.onTooSlow?.()
      return
    }
    frame = requestAnimationFrame(loop)
  }

  resize()
  return {
    pointer,
    resize,
    show: (key) => {
      target = key
    },
    setTurn: (radians) => {
      turn = radians
    },
    spin: (dx) => {
      velocity = THREE.MathUtils.clamp(velocity + dx * 0.05, -9, 9)
    },
    ripple(x, y) {
      const ray = new THREE.Vector3(x, y, 0.5).unproject(camera).sub(camera.position).normalize()
      if (ray.y > -0.03) return
      const distance = -camera.position.y / ray.y
      ripples[nextRipple].set(camera.position.x + ray.x * distance, camera.position.z + ray.z * distance, time.value)
      nextRipple = (nextRipple + 1) % RIPPLE_COUNT
    },
    start() {
      cancelAnimationFrame(frame)
      last = performance.now()
      frame = requestAnimationFrame(loop)
    },
    stop: () => cancelAnimationFrame(frame),
    ready: renderer.compileAsync(scene, camera),
    drawAt(seconds, radians) {
      entrance = 1
      time.value = seconds
      shown.turn = turn = radians
      draw(0)
    },
    destroy() {
      cancelAnimationFrame(frame)
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) node.geometry.dispose()
      })
      materials.forEach((material) => material.dispose())
      cover.dispose()
      panorama.dispose()
      textures.wobble.dispose()
      textures.slope.dispose()
      renderer.dispose()
    },
  }
}
