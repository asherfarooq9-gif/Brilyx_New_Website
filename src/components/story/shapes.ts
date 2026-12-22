import { mark } from "@/components/ui/logo-paths"

/** Colour roles, resolved in the shader. */
const WHITE = 0
const NAVY = 1
const SIGNAL = 2
const SKY = 3

export const SHAPE_COUNT = 5
/** Share of triangles that carry the signal colour. The same ones stay orange through every shape. */
const SIGNAL_SHARE = 0.11

type Point = readonly [x: number, y: number, z: number, color: number]
type Shape = { signal: () => Point; body: () => Point }

function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

const random = createRandom(27)
const between = (min: number, max: number) => min + random() * (max - min)
const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)]

/** Samples points inside an SVG path by drawing it to a small canvas. */
function pathSampler(path: string, width: number, height: number): () => readonly [number, number] {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d", { willReadFrequently: true })
  const inside: number[] = []
  if (context) {
    context.fill(new Path2D(path), "evenodd")
    const { data } = context.getImageData(0, 0, width, height)
    for (let i = 0; i < width * height; i += 1) if (data[i * 4 + 3] > 128) inside.push(i)
  }
  return () => {
    if (inside.length === 0) return [0, 0]
    const index = pick(inside)
    const x = (index % width) + random()
    const y = Math.floor(index / width) + random()
    return [((x - width / 2) / height) * 2.3, -(y / height - 0.5) * 2.3]
  }
}

function logoShape(): Shape {
  const body = pathSampler(mark.body, 469, 533)
  const accent = pathSampler(mark.accent, 469, 533)
  return {
    body: () => {
      const [x, y] = body()
      return [x, y, between(-0.14, 0.14), random() < 0.12 ? SKY : WHITE]
    },
    signal: () => {
      const [x, y] = accent()
      return [x, y, between(-0.14, 0.14), SIGNAL]
    },
  }
}

/** Four pages in a row; one passage on the front page is lit. */
function pagesShape(): Shape {
  const LINES = 15
  const widths = Array.from({ length: 4 * LINES }, (_, i) => (i % 5 === 4 ? between(0.3, 0.55) : between(0.78, 0.98)))
  const place = (page: number, u: number, v: number): readonly [number, number, number] => {
    const width = 1.02
    const height = 1.5
    const turn = 0.42
    const x = (u - 0.5) * width
    return [
      x * Math.cos(turn) + 0.42 - page * 0.38,
      (v - 0.5) * height - 0.16 + page * 0.12,
      x * Math.sin(turn) - page * 0.42 + 0.35,
    ]
  }
  return {
    body: () => {
      const page = Math.floor(Math.pow(random(), 1.35) * 4)
      if (random() < 0.24) {
        const edge = random()
        const side = Math.floor(random() * 4)
        const u = side === 0 ? 0 : side === 1 ? 1 : edge
        const v = side === 2 ? 0 : side === 3 ? 1 : edge
        return [...place(page, u, v), WHITE]
      }
      let line = Math.floor(random() * LINES)
      if (page === 0 && line >= 7 && line <= 9) line = 12
      const u = 0.1 + random() * 0.8 * widths[page * LINES + line]
      return [...place(page, u, 0.08 + (line / LINES) * 0.87 + between(-0.007, 0.007)), page === 0 ? WHITE : SKY]
    },
    signal: () => {
      const line = 7 + Math.floor(random() * 3)
      const u = 0.1 + random() * 0.8 * (line === 7 ? 0.5 : 0.96)
      return [...place(0, u, 0.08 + (line / LINES) * 0.87 + between(-0.013, 0.013)), SIGNAL]
    },
  }
}

/** A spoken phrase as a bar waveform. */
function voiceShape(): Shape {
  const BARS = 31
  const heights = Array.from({ length: BARS }, (_, i) => {
    const t = i / (BARS - 1)
    const phrase = Math.abs(Math.sin(t * 9.2 + 0.6)) * 0.75 + Math.abs(Math.sin(t * 23)) * 0.35
    return (0.08 + phrase * Math.sin(Math.PI * t) ** 0.7) * 0.95
  })
  const weighted = heights.flatMap((height, i) => Array<number>(Math.ceil(height * 24)).fill(i))
  const lit = (bar: number) => bar >= 12 && bar <= 18
  const bodyBars = weighted.filter((bar) => !lit(bar))
  const litBars = weighted.filter(lit)
  const point = (bar: number, color: number): Point => [
    (bar / (BARS - 1) - 0.5) * 2.7 + between(-0.012, 0.012),
    between(-1, 1) * heights[bar],
    between(-0.05, 0.05),
    color,
  ]
  return {
    body: () => {
      const bar = pick(bodyBars)
      return point(bar, bar > 18 ? SKY : WHITE)
    },
    signal: () => point(pick(litBars), SIGNAL),
  }
}

/** One decision in the middle, with tools connected around it. */
function toolsShape(): Shape {
  const nodes = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + 0.3
    const reach = i % 2 === 0 ? 1.08 : 0.84
    return { x: Math.cos(angle) * reach * 0.94, y: Math.sin(angle) * reach * 0.95, z: i % 2 === 0 ? 0.32 : -0.32, r: i % 2 === 0 ? 0.17 : 0.125 }
  })
  const onSphere = (cx: number, cy: number, cz: number, r: number): readonly [number, number, number] => {
    const z = between(-1, 1)
    const angle = between(0, Math.PI * 2)
    const flat = Math.sqrt(1 - z * z)
    return [cx + Math.cos(angle) * flat * r, cy + Math.sin(angle) * flat * r, cz + z * r]
  }
  return {
    body: () => {
      const node = pick(nodes)
      if (random() < 0.42) {
        const t = between(0.27, 0.86)
        const wobble = 0.008
        return [node.x * t + between(-wobble, wobble), node.y * t + between(-wobble, wobble), node.z * t, SKY]
      }
      return [...onSphere(node.x, node.y, node.z, node.r), node.r > 0.15 ? WHITE : NAVY]
    },
    signal: () => [...onSphere(0, 0, 0, 0.29), SIGNAL],
  }
}

/** A browser window with a phone in front of it. */
function productShape(): Shape {
  type Box = readonly [x0: number, y0: number, x1: number, y1: number, z: number, color: number, weight: number]
  const boxes: readonly Box[] = [
    [-1.3, 0.72, 0.95, 0.9, 0, WHITE, 4],
    [-1.3, -0.82, -1.27, 0.72, 0, WHITE, 0.8],
    [0.92, -0.82, 0.95, 0.72, 0, WHITE, 0.8],
    [-1.3, -0.85, 0.95, -0.82, 0, WHITE, 1],
    [-1.12, 0.36, -0.1, 0.5, 0, WHITE, 2.2],
    [-1.12, 0.14, -0.35, 0.28, 0, WHITE, 1.8],
    [-1.12, -0.7, -0.55, -0.3, 0, SKY, 2.6],
    [-0.45, -0.7, 0.12, -0.3, 0, SKY, 2.6],
    [0.52, -1.08, 0.56, 0.42, 0.42, WHITE, 1.4],
    [1.24, -1.08, 1.28, 0.42, 0.42, WHITE, 1.4],
    [0.52, 0.42, 1.28, 0.47, 0.42, WHITE, 1],
    [0.52, -1.12, 1.28, -1.08, 0.42, WHITE, 1],
    [0.64, -0.12, 1.16, 0.3, 0.42, NAVY, 3],
    [0.64, -0.32, 1.02, -0.24, 0.42, WHITE, 0.7],
    [0.64, -0.5, 1.12, -0.42, 0.42, WHITE, 0.8],
  ]
  const total = boxes.reduce((sum, box) => sum + box[6], 0)
  const inBox = (box: Box): Point => [between(box[0], box[2]), between(box[1], box[3]), box[4] + between(-0.02, 0.02), box[5]]
  return {
    body: () => {
      let target = random() * total
      const box = boxes.find((item) => (target -= item[6]) <= 0) ?? boxes[0]
      return inBox(box)
    },
    signal: () =>
      random() < 0.55 ? inBox([-1.12, -0.1, -0.68, 0.04, 0, SIGNAL, 1]) : inBox([0.64, -0.94, 1.16, -0.74, 0.42, SIGNAL, 1]),
  }
}

/** Interleaved vec4 (x, y, z, colour) per triangle, one buffer per shape. */
export function createShapeBuffers(count: number): Float32Array[] {
  const signalCount = Math.round(count * SIGNAL_SHARE)
  return [logoShape(), pagesShape(), voiceShape(), toolsShape(), productShape()].map((shape) => {
    const buffer = new Float32Array(count * 4)
    for (let i = 0; i < count; i += 1) buffer.set(i < signalCount ? shape.signal() : shape.body(), i * 4)
    return buffer
  })
}

export function createRandomBuffer(count: number): Float32Array {
  return Float32Array.from({ length: count * 4 }, () => random())
}
