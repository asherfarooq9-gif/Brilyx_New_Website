"use client"

import { useEffect } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { gsap, ScrollTrigger } from "@/lib/gsap"

// Smooth scrolling only where it helps: fine-pointer desktops that have not asked for reduced motion.
const SMOOTH_QUERY = "(min-width: 1024px) and (hover: hover) and (prefers-reduced-motion: no-preference)"

export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia()
    media.add(SMOOTH_QUERY, () => {
      const lenis = new Lenis({ lerp: 0.12, anchors: true })
      const tick = (time: number) => lenis.raf(time * 1000)
      lenis.on("scroll", ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      return () => {
        gsap.ticker.remove(tick)
        gsap.ticker.lagSmoothing(500, 33)
        lenis.destroy()
      }
    })
    return () => media.revert()
  }, [])

  return null
}
