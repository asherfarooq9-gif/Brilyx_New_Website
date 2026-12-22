"use client"

import { useEffect } from "react"
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap"

const MOTION_OK = "(prefers-reduced-motion: no-preference)"

/**
 * Scroll motion for server-rendered sections, opted into with data attributes:
 * data-lines (headings) and data-track (lines that fill as you scroll).
 * Content is visible without it, and everything is reverted when the page changes.
 */
export function PageMotion() {
  useEffect(() => {
    const media = gsap.matchMedia()
    let isActive = true

    // Split text only after the font is ready, so line breaks are measured correctly.
    document.fonts.ready.then(() => {
      if (!isActive) return
      media.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((heading) => {
          SplitText.create(heading, {
            type: "lines",
            mask: "lines",
            linesClass: "line",
            autoSplit: true,
            onSplit: (split) =>
              gsap.from(split.lines, {
                yPercent: 110,
                rotate: 4,
                transformOrigin: "0 100%",
                duration: 1.25,
                ease: "expo.out",
                stagger: 0.11,
                scrollTrigger: { trigger: heading, start: "top 86%", once: true },
              }),
          })
        })
        gsap.utils.toArray<HTMLElement>("[data-track]").forEach((track) => {
          gsap.fromTo(track, { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: track, start: "top 75%", end: "bottom 55%", scrub: 0.4 } })
        })
      })
      ScrollTrigger.refresh()
    })

    return () => {
      isActive = false
      media.revert()
    }
  }, [])

  return null
}
