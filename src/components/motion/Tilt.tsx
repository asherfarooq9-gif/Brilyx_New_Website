"use client"

import { useEffect } from "react"

const TILT_OK = "(min-width: 1000px) and (hover: hover) and (prefers-reduced-motion: no-preference)"
const MAX_DEGREES = 4.5

/** Demo panels lean gently towards the pointer. They stay flat while someone is typing or using the keyboard. */
export function Tilt() {
  useEffect(() => {
    if (!window.matchMedia(TILT_OK).matches) return
    let panel: HTMLElement | null = null
    const flatten = () => {
      panel?.style.removeProperty("transform")
      panel = null
    }
    function onMove(event: PointerEvent) {
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>(".demo, .wd-window, .pd-phone") : null
      if (next !== panel) flatten()
      if (!next || next.querySelector("input:focus, textarea:focus, :focus-visible")) return
      panel = next
      const box = next.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      next.style.transform = `perspective(1200px) rotateY(${(x * MAX_DEGREES).toFixed(2)}deg) rotateX(${(-y * MAX_DEGREES).toFixed(2)}deg)`
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", flatten)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", flatten)
      flatten()
    }
  }, [])
  return null
}
