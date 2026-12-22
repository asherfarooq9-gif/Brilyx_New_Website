"use client"

import { useEffect, useRef, useState } from "react"
import { Mark } from "@/components/ui/Logo"
import type { StageEngine } from "./engine"
import type { ObjectKey } from "./object-keys"

type StageProps = { object?: ObjectKey; drop?: number; size?: readonly [wide: number, narrow: number]; /** Radians of turn added by scrolling. */ turn?: number }

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
const RIPPLE_GAP_MS = 110
const DEFAULT_SIZE = [1, 0.72] as const

/** Liquid chrome on a mercury floor. Falls back to the flat logo when WebGL is unavailable. */
export function Stage({ object = "logo", drop = 0, size = DEFAULT_SIZE, turn = 0 }: StageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<StageEngine | null>(null)
  const latest = useRef({ object, turn })
  const [hasFailed, setHasFailed] = useState(false)
  const [wide, narrow] = size

  useEffect(() => {
    latest.current = { object, turn }
    const engine = engineRef.current
    engine?.show(object)
    engine?.setTurn(turn)
    if (window.matchMedia(REDUCED_MOTION).matches) engine?.drawStill()
  }, [object, turn])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    const isStill = window.matchMedia(REDUCED_MOTION).matches
    let isActive = true
    let isVisible = false
    let lastX: number | null = null
    let lastRipple = 0

    const sync = () => {
      const engine = engineRef.current
      if (!engine) return
      if (isStill) engine.drawStill()
      else if (isVisible && !document.hidden) engine.start()
      else engine.stop()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      sync()
    })
    const sizes = new ResizeObserver(() => {
      engineRef.current?.resize()
      if (isStill) sync()
    })

    function onMove(event: PointerEvent) {
      const engine = engineRef.current
      if (!engine || !canvas) return
      const box = canvas.getBoundingClientRect()
      const x = ((event.clientX - box.left) / box.width) * 2 - 1
      const y = 1 - ((event.clientY - box.top) / box.height) * 2
      if (event.pointerType === "mouse") {
        engine.pointer.x = x
        engine.pointer.y = -y
      }
      if (lastX !== null) {
        engine.spin(event.clientX - lastX)
        lastX = event.clientX
      }
      if (event.timeStamp - lastRipple > RIPPLE_GAP_MS) {
        lastRipple = event.timeStamp
        engine.ripple(x, y)
      }
    }
    function onDown(event: PointerEvent) {
      if (event.target instanceof Element && event.target.closest("a, button")) return
      lastX = event.clientX
    }
    const onUp = () => {
      lastX = null
    }

    // The 3D code loads after the page is readable.
    import("./engine")
      .then(({ createStage }) => {
        if (!isActive) return
        const engine = createStage(canvas, latest.current.object, { drop, size: [wide, narrow] })
        if (!engine) {
          setHasFailed(true)
          return
        }
        engine.setTurn(latest.current.turn)
        engineRef.current = engine
        canvas.dataset.ready = "true"
        visibility.observe(canvas)
        sizes.observe(canvas)
        document.addEventListener("visibilitychange", sync)
        if (isStill) return
        host.addEventListener("pointermove", onMove, { passive: true })
        host.addEventListener("pointerdown", onDown, { passive: true })
        window.addEventListener("pointerup", onUp)
        window.addEventListener("pointercancel", onUp)
      })
      .catch((error: unknown) => {
        console.error("[stage] 3D scene unavailable", error)
        if (isActive) setHasFailed(true)
      })

    return () => {
      isActive = false
      visibility.disconnect()
      sizes.disconnect()
      document.removeEventListener("visibilitychange", sync)
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      engineRef.current?.destroy()
      engineRef.current = null
    }
  }, [drop, narrow, wide])

  return (
    <>
      <canvas ref={canvasRef} className="stage" aria-hidden />
      {hasFailed ? <Mark className="stage-fallback" body="#d8d9de" accent="#fff" /> : null}
    </>
  )
}
