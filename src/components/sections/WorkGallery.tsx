"use client"

import { useEffect, useRef, type CSSProperties } from "react"
import Image from "next/image"
import Link from "next/link"
import { projects } from "@/content/projects"

const PINNED = "(min-width: 900px) and (prefers-reduced-motion: no-preference)"
/** How strongly screens turn as they leave the centre. */
const TURN_DEGREES = 34

/** On desktop, scrolling walks past a curved row of lit screens. On phones it is a normal swipe row. */
export function WorkGallery() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return
    const media = window.matchMedia(PINNED)
    const cards = Array.from(track.children).filter((child) => child instanceof HTMLElement)
    let frame = 0
    let shown = 0

    function tick() {
      frame = 0
      if (!section || !track) return
      const distance = track.scrollWidth - window.innerWidth
      const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / (section.offsetHeight - window.innerHeight)))
      const goal = progress * distance
      const speed = goal - shown
      shown += speed * 0.14
      track.style.transform = `translate3d(${-shown}px, 0, 0)`
      cards.forEach((card) => {
        const offset = (card.offsetLeft + card.offsetWidth / 2 - shown - window.innerWidth / 2) / window.innerWidth
        const lean = Math.max(-1.2, Math.min(1.2, offset))
        card.style.transform = `rotateY(${-lean * TURN_DEGREES}deg) translateZ(${-Math.abs(lean) * 190}px) skewX(${Math.max(-5, Math.min(5, speed * -0.018))}deg)`
      })
      if (Math.abs(speed) > 0.3) frame = requestAnimationFrame(tick)
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    function setMode() {
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
      cancelAnimationFrame(frame)
      frame = 0
      if (media.matches) {
        window.addEventListener("scroll", request, { passive: true })
        window.addEventListener("resize", request)
        request()
      } else {
        track?.removeAttribute("style")
        cards.forEach((card) => card.style.removeProperty("transform"))
      }
    }
    setMode()
    media.addEventListener("change", setMode)
    return () => {
      media.removeEventListener("change", setMode)
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={sectionRef} className="gallery">
      <div className="gallery-stage">
        <ul ref={trackRef} className="gallery-track">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link href={`/work/${project.slug}`} className="case-shot" style={{ "--ground": project.ground } as CSSProperties}>
                <Image
                  src={project.image.src}
                  alt={project.image.alt}
                  width={project.image.width}
                  height={project.image.height}
                  sizes="(min-width: 900px) 62vw, 86vw"
                  data-fit={project.service === "app-development" ? "contain" : undefined}
                  draggable={false}
                />
                <span className="case-name">
                  <strong>{project.name}</strong>
                  <span>{project.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
