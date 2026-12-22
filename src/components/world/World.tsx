"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { clockAt, skyAt, toneAt, type Rgb } from "./hours"
import { OBJECT_KEYS, type ObjectKey } from "./object-keys"
import type { World as WorldEngine, WorldTarget } from "./world"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
/** Part of the window height over which one section's light blends into the next. */
const BLEND = 0.34
const RIPPLE_GAP_MS = 70
const INTERACTIVE = "a, button, input, select, textarea, summary, label, dialog, .demo, .case-shot, .form"

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const css = (color: Rgb) => `rgb(${color.map((channel) => Math.round(channel * 255)).join(" ")})`
const isObjectKey = (value: string | undefined): value is ObjectKey => OBJECT_KEYS.some((key) => key === value)

type Scene = { top: number; height: number; from: number; to: number; look: number; object: ObjectKey | null; title: readonly string[] | null; isFirst: boolean }

const titles = new Map<string, readonly string[]>()
/** Lines are separated by "|". The same text always returns the same array, so the renderer can compare by identity. */
function readTitle(section: HTMLElement, isNarrow: boolean): readonly string[] | null {
  const heading = section.querySelector<HTMLElement>("[data-wide]")
  const text = isNarrow ? heading?.dataset.narrow : heading?.dataset.wide
  if (!text) return null
  const known = titles.get(text)
  if (known) return known
  const lines = text.split("|")
  titles.set(text, lines)
  return lines
}

/** Reads data-hour="from to", data-look and data-object from every section on the page. */
function readScenes(): Scene[] {
  const isNarrow = window.innerWidth / window.innerHeight <= 1.05
  return Array.from(document.querySelectorAll<HTMLElement>("[data-hour]")).map((element, index) => {
    const box = element.getBoundingClientRect()
    const [from, to = from] = (element.dataset.hour ?? "12").split(" ").map(Number)
    const { object } = element.dataset
    return {
      top: box.top + window.scrollY,
      height: box.height,
      from,
      to,
      look: element.dataset.look === "horizon" ? 0 : 1,
      object: isObjectKey(object) ? object : null,
      title: readTitle(element, isNarrow),
      isFirst: index === 0,
    }
  })
}

function targetAt(scenes: readonly Scene[], scroll: number, view: number): WorldTarget | null {
  if (scenes.length === 0) return null
  const centre = scroll + view / 2
  const found = scenes.findIndex((scene) => centre < scene.top + scene.height)
  const index = found === -1 ? scenes.length - 1 : found
  const scene = scenes[index]
  const progress = clamp((centre - scene.top) / scene.height)
  const values = { hour: scene.from + (scene.to - scene.from) * progress, look: scene.look }

  const zone = view * BLEND
  const before = scenes[index - 1]
  const after = scenes[index + 1]
  const intoStart = centre - scene.top
  const toEnd = scene.top + scene.height - centre
  if (before && intoStart < zone) {
    const t = 0.5 + 0.5 * smooth(0, zone, intoStart)
    values.hour = before.to + (values.hour - before.to) * t
    values.look = before.look + (values.look - before.look) * t
  } else if (after && toEnd < zone) {
    const t = 0.5 - 0.5 * smooth(0, zone, toEnd)
    values.hour += (after.from - values.hour) * t
    values.look += (after.look - values.look) * t
  }

  // The copy starts scrolling away here, so the letters sink and it never crosses them.
  const step = view / scene.height
  const leave = 1 - step * 0.5
  const up = scene.isFirst ? 1 : smooth(step * 0.36, step * 0.66, progress)
  const down = after ? 1 - smooth(leave, leave + step * 0.26, progress) : 1
  const titleUp = scene.isFirst ? 1 : smooth(step * 0.3, step * 0.5, progress)
  const titleDown = after ? 1 - smooth(leave, leave + step * 0.2, progress) : 1
  return { ...values, object: scene.object, rise: up * down, title: scene.title, titleRise: titleUp * titleDown }
}

/** The headline is drawn to a canvas, so its font has to be ready first. */
async function loadTitleFont() {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display").split(",")[0]
  // If it fails the letters are drawn in a fallback serif, which is better than no scene.
  await document.fonts.load(`400 100px ${family}`).catch(() => [])
}

/** The sky, water and glass behind every page. Scrolling moves the clock. */
export function World() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const refreshRef = useRef<(() => void) | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const root = document.documentElement
    const clock = document.querySelector<HTMLElement>("[data-clock]")
    const isStill = window.matchMedia(REDUCED_MOTION).matches
    let scenes: Scene[] = []
    let engine: WorldEngine | null = null
    let isActive = true
    let lastRipple = 0
    let drag: { x: number; y: number } | null = null
    let paintedHour = Number.NaN

    /** Text colour, clock and the plain gradient that shows if WebGL is missing. */
    function paint(hour: number) {
      if (Math.abs(hour - paintedHour) < 0.004) return
      paintedHour = hour
      root.dataset.tone = toneAt(hour)
      if (clock) clock.textContent = clockAt(hour)
      root.style.setProperty("--day", String(clamp((hour - 5.6) / 24)))
      if (engine) return
      const sky = skyAt(hour)
      root.style.setProperty("--sky", `linear-gradient(${css(sky.top)}, ${css(sky.mid)} 60%, ${css(sky.horizon)})`)
    }

    function update() {
      const target = targetAt(scenes, window.scrollY, window.innerHeight)
      if (!target) return
      paint(target.hour)
      if (!engine) return
      Object.assign(engine.target, target)
      if (isStill) engine.renderOnce()
    }

    function measure() {
      scenes = readScenes()
      update()
    }
    refreshRef.current = measure
    measure()

    const sizes = new ResizeObserver(() => {
      engine?.resize()
      measure()
    })
    sizes.observe(document.body)
    sizes.observe(canvas)
    window.addEventListener("scroll", update, { passive: true })

    function onMove(event: PointerEvent) {
      if (!engine) return
      if (event.pointerType === "mouse") {
        engine.pointer.x = (event.clientX / window.innerWidth) * 2 - 1
        engine.pointer.y = (event.clientY / window.innerHeight) * 2 - 1
      }
      if (drag) {
        engine.spin(event.clientX - drag.x, event.clientY - drag.y)
        drag = { x: event.clientX, y: event.clientY }
      }
      if (event.timeStamp - lastRipple > RIPPLE_GAP_MS) {
        lastRipple = event.timeStamp
        engine.touch(event.clientX, event.clientY, false)
      }
    }
    function onDown(event: PointerEvent) {
      if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return
      drag = { x: event.clientX, y: event.clientY }
      if (event.pointerType === "mouse") root.dataset.dragging = "true"
      engine?.touch(event.clientX, event.clientY, true)
    }
    function onUp() {
      drag = null
      delete root.dataset.dragging
    }
    function onVisibility() {
      if (document.hidden) engine?.stop()
      else if (!isStill) engine?.start()
    }

    // The 3D code loads after the page is readable.
    Promise.all([import("./world"), loadTitleFont()]).then(([{ createWorld }]) => {
      if (!isActive) return
      engine = createWorld(canvas)
      if (!engine) {
        root.classList.remove("gl")
        return
      }
      root.classList.add("gl")
      canvas.dataset.ready = "true"
      update()
      if (isStill) return
      window.addEventListener("pointermove", onMove, { passive: true })
      window.addEventListener("pointerdown", onDown, { passive: true })
      window.addEventListener("pointerup", onUp)
      window.addEventListener("pointercancel", onUp)
      document.addEventListener("visibilitychange", onVisibility)
      engine.start()
    }).catch((error: unknown) => {
      root.classList.remove("gl")
      console.error("[world] 3D background unavailable", error)
    })

    return () => {
      isActive = false
      sizes.disconnect()
      window.removeEventListener("scroll", update)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      document.removeEventListener("visibilitychange", onVisibility)
      engine?.destroy()
    }
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => refreshRef.current?.())
    return () => cancelAnimationFrame(frame)
  }, [pathname])

  return <canvas ref={canvasRef} className="world" aria-hidden />
}
