import * as THREE from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { mark } from "@/components/ui/logo-paths"
import type { ObjectKey } from "./object-keys"

/** Adds one piece of metal. Accent pieces are the brighter ones. */
type AddPiece = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, isAccent?: boolean) => THREE.Object3D
export type StageObject = { group: THREE.Group; animate: (time: number) => void }

const LOGO_UNITS = 533

const extruded = new Map<string, THREE.BufferGeometry>()

/** The logo appears twice (with its reflection) and in two sections, so its slow-to-build shape is kept. */
function extrudePath(path: string): THREE.BufferGeometry {
  const geometry = extruded.get(path) ?? buildExtrusion(path)
  extruded.set(path, geometry)
  return geometry
}

function buildExtrusion(path: string): THREE.BufferGeometry {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${path}"/></svg>`)
  const shapes = data.paths.flatMap((item) => item.toShapes())
  const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 84, bevelEnabled: true, bevelThickness: 17, bevelSize: 13, bevelOffset: -9, bevelSegments: 6, curveSegments: 5 })
  geometry.translate(-469 / 2, -LOGO_UNITS / 2, -42)
  const scale = 2.05 / LOGO_UNITS
  // Rotating keeps the winding order right while turning SVG's downward y-axis up.
  geometry.scale(scale, scale, scale).rotateX(Math.PI)
  geometry.deleteAttribute("uv")
  geometry.deleteAttribute("normal")
  return toCreasedNormals(mergeVertices(geometry, 0.004), 0.75)
}

function createLogo(add: AddPiece): StageObject {
  const group = new THREE.Group()
  add(group, extrudePath(mark.body))
  const wedge = add(group, extrudePath(mark.accent), true)
  return {
    group,
    animate: (time) => {
      wedge.position.z = Math.sin(time * 0.8) * 0.07
    },
  }
}

function createPages(add: AddPiece): StageObject {
  const group = new THREE.Group()
  const COUNT = 5
  const sheet = new RoundedBoxGeometry(1.2, 1.62, 0.07, 6, 0.034)
  const pages = Array.from({ length: COUNT }, (_, page) => {
    const holder = new THREE.Group()
    add(holder, sheet)
    for (let line = 0; line < 6; line += 1) {
      const isAccent = page === 0 && line === 2
      const width = line === 5 ? 0.45 : 0.86 - (line % 2) * 0.12
      const strip = add(holder, new RoundedBoxGeometry(width, 0.075, 0.05, 3, 0.02), isAccent)
      strip.position.set((width - 0.86) / 2, 0.52 - line * 0.2, 0.04)
    }
    group.add(holder)
    return holder
  })
  return {
    group,
    animate: (time) => {
      pages.forEach((page, i) => {
        const spread = i - (COUNT - 1) / 2
        page.position.set(-spread * 0.3, Math.sin(time * 0.7 + i * 0.7) * 0.05, -i * 0.3 + 0.55)
        page.rotation.set(0, -0.5 - spread * 0.1 + Math.sin(time * 0.5 + i * 0.5) * 0.06, spread * 0.045)
      })
    },
  }
}

function createVoice(add: AddPiece): StageObject {
  const group = new THREE.Group()
  const COUNT = 13
  const RADIUS = 0.078
  const bars = Array.from({ length: COUNT }, (_, i) => {
    const bar = add(group, new THREE.CapsuleGeometry(RADIUS, 1, 8, 20), i === 6)
    bar.position.x = (i - (COUNT - 1) / 2) * 0.215
    return bar
  })
  return {
    group,
    animate: (time) => {
      bars.forEach((bar, i) => {
        const envelope = Math.sin((Math.PI * (i + 0.8)) / (COUNT + 0.6))
        const speech = 0.55 + 0.45 * Math.sin(time * 2.3 + i * 1.7) * Math.cos(time * 1.1 + i * 0.6)
        bar.scale.y = 0.16 + envelope * speech * 1.35
        bar.position.z = Math.cos(((i - 6) / 6) * 1.2) * 0.35
      })
    },
  }
}

function createLinks(add: AddPiece): StageObject {
  const group = new THREE.Group()
  const rings = [0.98, 0.76, 0.54].map((radius) => add(group, new THREE.TorusGeometry(radius, 0.085, 28, 110)))
  const RADII = [0.98, 0.76, 0.54]
  // One bead travels round each ring, like work moving between tools.
  const beads = rings.map((ring) => add(ring, new THREE.SphereGeometry(0.125, 28, 20), true))
  const core = add(group, new THREE.SphereGeometry(0.24, 48, 32), true)
  return {
    group,
    animate: (time) => {
      rings[0].rotation.set(1.15 + time * 0.22, 0.3, time * 0.1)
      rings[1].rotation.set(0.4, 1 + time * 0.34, 0.2)
      rings[2].rotation.set(time * 0.45, 0.5, 1.2 + time * 0.2)
      beads.forEach((bead, i) => {
        const angle = time * (0.9 + i * 0.35) + i * 2
        bead.position.set(Math.cos(angle) * RADII[i], Math.sin(angle) * RADII[i], 0)
      })
      core.scale.setScalar(1 + Math.sin(time * 1.6) * 0.05)
    },
  }
}

const BUILDERS: Record<ObjectKey, (add: AddPiece) => StageObject> = { logo: createLogo, pages: createPages, voice: createVoice, links: createLinks }

export const createObject = (key: ObjectKey, add: AddPiece): StageObject => BUILDERS[key](add)
