"use client"

import { useEffect } from "react"
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap"

const MOTION_OK = "(prefers-reduced-motion: no-preference)"
const WIDE = "(min-width: 900px) and (prefers-reduced-motion: no-preference)"

/**
 * Scroll motion for server-rendered sections, opted into with data attributes:
 * data-lines (headings), data-rise, data-track (process line), data-card (stacked work cards).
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
                yPercent: 105,
                duration: 1,
                ease: "expo.out",
                stagger: 0.09,
                scrollTrigger: { trigger: heading, start: "top 88%", once: true },
              }),
          })
        })

        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((element) => {
          gsap.from(element, {
            yPercent: 60,
            ease: "none",
            scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom bottom", scrub: true },
          })
        })

        gsap.utils.toArray<HTMLElement>("[data-track]").forEach((track) => {
          gsap.fromTo(
            track,
            { "--p": 0 },
            { "--p": 1, ease: "none", scrollTrigger: { trigger: track, start: "top 75%", end: "bottom 55%", scrub: 0.4 } },
          )
        })
      })

      media.add(WIDE, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]")
        cards.slice(0, -1).forEach((card, index) => {
          gsap.to(card.firstElementChild, {
            scale: 0.93,
            ease: "none",
            scrollTrigger: { trigger: cards[index + 1], start: "top bottom", end: "top 12%", scrub: true },
          })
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
