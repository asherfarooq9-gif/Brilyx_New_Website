import type { ObjectKey } from "./object-keys"

export type Scene = {
  object: ObjectKey
  /** Vertical position of the object: 0 is the middle, positive is lower. */
  drop: number
  /** Object size on wide and tall screens. */
  size: readonly [wide: number, tall: number]
}

/** Every chrome scene on the site. After changing one, run `node scripts/render-stage.mjs` to redraw its pictures. */
export const SCENES = {
  hero: { object: "logo", drop: 0.54, size: [0.72, 0.6] },
  reads: { object: "pages", drop: -0.24, size: [0.95, 0.66] },
  answers: { object: "voice", drop: -0.24, size: [0.95, 0.66] },
  acts: { object: "links", drop: -0.24, size: [0.95, 0.66] },
  close: { object: "logo", drop: 0.5, size: [0.76, 0.66] },
} as const satisfies Record<string, Scene>

export type SceneName = keyof typeof SCENES
