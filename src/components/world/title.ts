import * as THREE from "three"

const FONT_PX = 380
const LINE_HEIGHT = 0.86
/** Imbue's capitals reach this share of the font size above the baseline; its descenders go this far below. */
const ASCENT = 0.86
const DESCENT = 0.22
const PADDING = 0.06
const TEXTURE_WIDTH = 2048
const TEXTURE_HEIGHT = 1536

/** Draws a headline to a texture. All sizes it reports are in ems, so the caller can scale it to the scene. */
export function createTitle(anisotropy: number) {
  const canvas = document.createElement("canvas")
  canvas.width = TEXTURE_WIDTH
  canvas.height = TEXTURE_HEIGHT
  const context = canvas.getContext("2d")
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = Math.min(8, anisotropy)
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.colorSpace = THREE.NoColorSpace
  const size = { width: 1, height: 1, boxWidth: 1, boxHeight: 1, descent: DESCENT, padding: PADDING }

  function draw(lines: readonly string[]) {
    if (!context) return
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "serif"
    const setFont = (px: number) => {
      context.font = `400 ${px}px ${family}`
      context.letterSpacing = `${-0.018 * px}px`
    }
    setFont(100)
    const widest = Math.max(...lines.map((line) => context.measureText(line).width)) / 100
    const blockHeight = ASCENT + DESCENT + (lines.length - 1) * LINE_HEIGHT
    const px = Math.min(FONT_PX, TEXTURE_WIDTH / (widest + PADDING * 2), TEXTURE_HEIGHT / blockHeight)
    setFont(px)
    context.fillStyle = "#000"
    context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT)
    context.fillStyle = "#fff"
    lines.forEach((line, index) => {
      const fromBottom = DESCENT + (lines.length - 1 - index) * LINE_HEIGHT
      context.fillText(line, PADDING * px, TEXTURE_HEIGHT - fromBottom * px)
    })
    texture.needsUpdate = true
    size.width = widest
    size.height = blockHeight - DESCENT
    size.boxWidth = TEXTURE_WIDTH / px
    size.boxHeight = TEXTURE_HEIGHT / px
  }

  return Object.assign(size, { texture, draw, dispose: () => texture.dispose() })
}
