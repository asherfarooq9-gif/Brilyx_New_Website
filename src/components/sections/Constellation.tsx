"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Link from "next/link"
import { services, type ServiceSlug } from "@/content/services"

type Star = { slug: ServiceSlug; x: number; y: number; side: "left" | "right" }

/** Twelve stars that draw the letter B. Positions are percentages of the sky area. */
const STARS: readonly Star[] = [
  { slug: "rag-knowledge-agents", x: 33, y: 5, side: "left" },
  { slug: "ai-support-agents", x: 54, y: 7, side: "right" },
  { slug: "voice-ai-agents", x: 64, y: 19, side: "right" },
  { slug: "document-ai", x: 62, y: 34, side: "right" },
  { slug: "data-analyst-agents", x: 51, y: 46, side: "right" },
  { slug: "ai-automation", x: 62, y: 57, side: "right" },
  { slug: "chatbot-integration", x: 65, y: 72, side: "right" },
  { slug: "forecasting-recommendations", x: 58, y: 87, side: "right" },
  { slug: "custom-ai-models", x: 35, y: 94, side: "left" },
  { slug: "ai-safety-operations", x: 31, y: 72, side: "left" },
  { slug: "website-development", x: 34, y: 49, side: "left" },
  { slug: "app-development", x: 30, y: 27, side: "left" },
]
const OUTLINE = [...STARS, STARS[0]].map((star) => `${star.x},${star.y}`).join(" ")
const MIDDLE = `${STARS[10].x},${STARS[10].y} ${STARS[4].x},${STARS[4].y}`

export function Constellation() {
  const skyRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<ServiceSlug>(STARS[0].slug)
  const current = services.find((service) => service.slug === active) ?? services[0]

  useEffect(() => {
    const sky = skyRef.current
    if (!sky) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        sky.dataset.drawn = "true"
        observer.disconnect()
      },
      { threshold: 0.25 },
    )
    observer.observe(sky)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={skyRef} className="stars">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <polyline points={OUTLINE} />
        <polyline points={MIDDLE} />
      </svg>
      <ul>
        {STARS.map((star, index) => {
          const service = services.find((item) => item.slug === star.slug)
          if (!service) return null
          return (
            <li key={star.slug} data-side={star.side} style={{ "--x": `${star.x}%`, "--y": `${star.y}%`, "--i": index } as CSSProperties}>
              <Link href={`/services/${star.slug}`} data-active={star.slug === active} onPointerEnter={() => setActive(star.slug)} onFocus={() => setActive(star.slug)}>
                <i aria-hidden />
                <span>{service.title}</span>
                <small>{service.summary}</small>
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="stars-note" aria-hidden key={active}>
        {current.summary}
      </p>
    </div>
  )
}
