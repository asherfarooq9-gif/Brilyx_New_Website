// Draws the still pictures and short films in public/stage from the live 3D scenes.
// Phones and slow computers see these instead of live 3D.
//
//   npm install --no-save playwright && npx playwright install chromium   (once)
//   node scripts/render-stage.mjs            (needs ffmpeg)
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { chromium } from "playwright"
import { build } from "vite"

const ROOT = path.resolve(import.meta.dirname, "..")
const OUT = path.join(ROOT, "public/stage")
const FPS = 30
const SECONDS = 6
const SHAPES = { wide: [1600, 900], tall: [864, 1152] }

const work = mkdtempSync(path.join(tmpdir(), "stage-"))
const entry = path.join(work, "entry.ts")
writeFileSync(
  entry,
  `import { createStage } from "@/components/stage/engine"
import { SCENES } from "@/components/stage/scenes"
let engine, canvas, sheet
Object.assign(window, {
  names: Object.keys(SCENES),
  open(name, width, height) {
    engine?.destroy()
    document.body.innerHTML = ""
    canvas = document.createElement("canvas")
    canvas.style.cssText = \`width:\${width}px;height:\${height}px\`
    document.body.append(canvas)
    sheet = document.createElement("canvas")
    sheet.width = width
    sheet.height = height
    const { object, drop, size } = SCENES[name]
    engine = createStage(canvas, [object], { drop, size, allowSoftware: true })
  },
  draw(seconds, turn, type) {
    engine.drawAt(seconds, turn)
    const pen = sheet.getContext("2d")
    pen.drawImage(canvas, 0, 0, sheet.width, sheet.height)
    // Fade the sides, so the picture has no visible edge on wider screens.
    const fade = pen.createLinearGradient(0, 0, sheet.width, 0)
    ;[[0, 1], [0.16, 0], [0.84, 0], [1, 1]].forEach(([at, dark]) => fade.addColorStop(at, \`rgba(0,0,0,\${dark})\`))
    pen.fillStyle = fade
    pen.fillRect(0, 0, sheet.width, sheet.height)
    return sheet.toDataURL(type, 0.95)
  },
})`,
)
await build({ root: ROOT, configFile: false, logLevel: "warn", resolve: { alias: { "@": path.join(ROOT, "src"), three: path.join(ROOT, "node_modules/three") } }, build: { outDir: path.join(work, "js"), lib: { entry, formats: ["iife"], name: "stage", fileName: () => "stage.js" } } })

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] })
const page = await browser.newPage()
page.on("pageerror", (error) => console.error(error))
await page.addScriptTag({ path: path.join(work, "js/stage.js") })

/** Time swings back and forth, so the last frame meets the first. */
const moment = (phase) => [4 + 1.5 * Math.sin(phase), 0.18 + 0.42 * Math.sin(phase + 0.9)]
const only = process.argv.slice(2)
for (const name of (await page.evaluate("names")).filter((item) => !only.length || only.includes(item))) {
  for (const [shape, [width, height]] of Object.entries(SHAPES)) {
    await page.evaluate(([n, w, h]) => window.open(n, w, h), [name, width, height])
    const save = async (file, phase) => {
      const data = await page.evaluate(([[s, t]]) => window.draw(s, t, "image/jpeg"), [moment(phase)])
      writeFileSync(file, Buffer.from(data.split(",")[1], "base64"))
    }
    const still = path.join(work, "still.jpg")
    await save(still, 0)
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", still, "-c:v", "libwebp", "-quality", "82", path.join(OUT, `${name}-${shape}.webp`)])
    if (shape === "wide") continue
    const frames = FPS * SECONDS
    for (let i = 0; i < frames; i += 1) await save(path.join(work, `${String(i).padStart(4, "0")}.jpg`), (i / frames) * Math.PI * 2)
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(work, "%04d.jpg"), "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(OUT, `${name}.mp4`)])
  }
  console.log(name)
}
await browser.close()
rmSync(work, { recursive: true })
