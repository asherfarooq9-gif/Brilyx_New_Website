"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { preload } from "react-dom"
import type { StageEngine } from "./engine"
import { SCENES, type SceneName } from "./scenes"

type StageProps = {
  /** Scenes that take turns here. They share the first one's position and size. */
  scenes: readonly SceneName[]
  active?: number
  /** Radians of turn added by scrolling, read on every frame. */
  turnRef?: RefObject<number>
  /** Set on the first screen, so its picture loads straight away. */
  isFirstScreen?: boolean
}

type Mode = "picture" | "film" | "live"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
const TALL = "(max-aspect-ratio: 1/1)"
const SMALL = "(max-height: 500px), (max-width: 700px)"
const RIPPLE_GAP_MS = 110

const picture = (name: SceneName, shape: "wide" | "tall") => `/stage/${name}-${shape}.webp`

/** Phones play a short film the device can decode for free. Only larger screens draw the scene live. */
function chooseMode(): Mode {
  const connection = "connection" in navigator ? (navigator.connection as { saveData?: boolean }) : undefined
  if (window.matchMedia(REDUCED_MOTION).matches || connection?.saveData) return "picture"
  if (window.matchMedia(TALL).matches) return "film"
  return window.matchMedia(SMALL).matches ? "picture" : "live"
}

/** Calls back once the page has finished loading and the browser is idle. */
function whenIdle(callback: () => void): () => void {
  let timer = 0
  const wait = () => {
    timer = window.setTimeout(callback, 600)
  }
  if (document.readyState === "complete") wait()
  else window.addEventListener("load", wait, { once: true })
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener("load", wait)
  }
}

/** Liquid chrome on a mercury floor. A still picture is always underneath, so there is never an empty space. */
export function Stage({ scenes, active = 0, turnRef, isFirstScreen = false }: StageProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>("picture")
  const [isNear, setIsNear] = useState(false)

  if (isFirstScreen) {
    preload(picture(scenes[0], "tall"), { as: "image", fetchPriority: "high", media: TALL })
    preload(picture(scenes[0], "wide"), { as: "image", fetchPriority: "high", media: "(min-aspect-ratio: 1/1)" })
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsNear(true), { rootMargin: "60% 0px" })
    const queries = [REDUCED_MOTION, TALL].map((query) => window.matchMedia(query))
    const update = () => setMode(chooseMode())
    const cancel = whenIdle(() => {
      update()
      near.observe(host)
    })
    queries.forEach((query) => query.addEventListener("change", update))
    return () => {
      cancel()
      near.disconnect()
      queries.forEach((query) => query.removeEventListener("change", update))
    }
  }, [])

  return (
    <div ref={hostRef} className="stage" aria-hidden>
      {scenes.map((name, index) => (
        <div key={name} className="stage-scene" data-on={index === active}>
          <picture>
            <source media={TALL} srcSet={picture(name, "tall")} />
            <img src={picture(name, "wide")} alt="" loading={isFirstScreen ? "eager" : "lazy"} decoding="async" draggable={false} />
          </picture>
          {isNear && mode === "film" ? <Film name={name} isOn={index === active} /> : null}
        </div>
      ))}
      {isNear && mode === "live" ? <Live scenes={scenes} active={active} turnRef={turnRef} onFail={() => setMode("picture")} /> : null}
    </div>
  )
}

function Film({ name, isOn }: { name: SceneName; isOn: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let isVisible = false
    const sync = () => {
      // A refused play (low power mode, for example) leaves the still picture showing.
      if (isOn && isVisible) video.play().catch(() => undefined)
      else video.pause()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      sync()
    })
    visibility.observe(video)
    return () => visibility.disconnect()
  }, [isOn])

  return <video ref={videoRef} src={`/stage/${name}.mp4`} muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} onPlaying={(event) => event.currentTarget.setAttribute("data-ready", "")} />
}

function Live({ scenes, active, turnRef, onFail }: Pick<StageProps, "scenes" | "turnRef"> & { active: number; onFail: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<StageEngine | null>(null)
  const failRef = useRef(onFail)
  const activeRef = useRef(active)

  useEffect(() => {
    failRef.current = onFail
    activeRef.current = active
    engineRef.current?.show(SCENES[scenes[active]].object)
  }, [active, onFail, scenes])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.closest("section")
    if (!canvas || !host) return
    let isMounted = true
    let isVisible = false
    let lastX: number | null = null
    let lastRipple = 0

    const sync = () => {
      const engine = engineRef.current
      if (isVisible && !document.hidden) engine?.start()
      else engine?.stop()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      sync()
    })
    const sizes = new ResizeObserver(() => engineRef.current?.resize())
    const onScroll = () => engineRef.current?.setTurn(turnRef?.current ?? 0)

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

    async function begin(target: HTMLCanvasElement, section: HTMLElement) {
      const { createStage } = await import("./engine")
      if (!isMounted) return
      const { drop, size } = SCENES[scenes[0]]
      const keys = scenes.map((name) => SCENES[name].object)
      const engine = createStage(target, keys, { drop, size, onTooSlow: () => failRef.current() })
      if (!engine) {
        failRef.current()
        return
      }
      await engine.ready
      if (!isMounted) {
        engine.destroy()
        return
      }
      engineRef.current = engine
      engine.show(keys[activeRef.current])
      onScroll()
      target.dataset.ready = ""
      visibility.observe(target)
      sizes.observe(target)
      document.addEventListener("visibilitychange", sync)
      if (turnRef) window.addEventListener("scroll", onScroll, { passive: true })
      section.addEventListener("pointermove", onMove, { passive: true })
      section.addEventListener("pointerdown", onDown, { passive: true })
      window.addEventListener("pointerup", onUp)
      window.addEventListener("pointercancel", onUp)
    }
    begin(canvas, host).catch((error: unknown) => {
      console.error("[stage] 3D scene unavailable", error)
      if (isMounted) failRef.current()
    })

    return () => {
      isMounted = false
      visibility.disconnect()
      sizes.disconnect()
      document.removeEventListener("visibilitychange", sync)
      window.removeEventListener("scroll", onScroll)
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      engineRef.current?.destroy()
      engineRef.current = null
    }
  }, [scenes, turnRef])

  return <canvas ref={canvasRef} />
}
