"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Demo } from "@/components/demos"
import { getService, type ServiceSlug } from "@/content/services"

const SLIDES: readonly ServiceSlug[] = ["rag-knowledge-agents", "ai-support-agents", "voice-ai-agents", "document-ai", "data-analyst-agents"]
const SLIDE_MS = 9000
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

/** A wide carousel of working demos. It plays by itself until someone touches it. */
export function Highlights() {
  const trackRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isSeen, setIsSeen] = useState(false)

  const goTo = useCallback((index: number) => {
    const track = trackRef.current
    const slide = track?.children[index]
    if (!track || !(slide instanceof HTMLElement)) return
    const behavior = window.matchMedia(REDUCED_MOTION).matches ? "instant" : "smooth"
    track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2, behavior })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const onScroll = () => {
      const centre = track.scrollLeft + track.clientWidth / 2
      const distances = Array.from(track.children, (child) => (child instanceof HTMLElement ? Math.abs(child.offsetLeft + child.offsetWidth / 2 - centre) : Infinity))
      setActive(distances.indexOf(Math.min(...distances)))
    }
    const observer = new IntersectionObserver(([entry]) => {
      setIsSeen(entry.isIntersecting)
      // Starts on its own only the first time, and only if motion is welcome.
      if (entry.isIntersecting && !track.dataset.started && !window.matchMedia(REDUCED_MOTION).matches) {
        track.dataset.started = "true"
        setIsPlaying(true)
      }
    }, { threshold: 0.5 })
    observer.observe(track)
    track.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener("scroll", onScroll)
    }
  }, [])

  const isRunning = isPlaying && isSeen
  useEffect(() => {
    if (!isRunning) return
    const timer = window.setTimeout(() => {
      if (active === SLIDES.length - 1) setIsPlaying(false)
      else goTo(active + 1)
    }, SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [active, goTo, isRunning])

  function togglePlay() {
    if (!isPlaying && active === SLIDES.length - 1) goTo(0)
    setIsPlaying(!isPlaying)
  }

  return (
    <section id="agents" className="sec grey" aria-labelledby="agents-title">
      <div className="wrap sec-head">
        <h2 id="agents-title" className="t2" data-fade>
          See them at work.
        </h2>
        <p data-fade>Working demos on sample data. Go ahead, press the buttons.</p>
      </div>
      <ul ref={trackRef} className="reel" tabIndex={0} aria-label="Agent demos" onPointerDown={() => setIsPlaying(false)} onKeyDown={() => setIsPlaying(false)}>
        {SLIDES.map((slug, index) => {
          const service = getService(slug)
          if (!service) return null
          return (
            <li key={slug} data-active={index === active} aria-label={service.title}>
              <div className="reel-copy">
                <h3 className="t3">{service.title}</h3>
                <p>{service.tagline}</p>
                <Link href={`/services/${slug}`} className="more">
                  More about {service.title}
                </Link>
              </div>
              <Demo name={service.demo} />
            </li>
          )
        })}
      </ul>
      <div className="reel-nav">
        <div>
          {SLIDES.map((slug, index) => (
            <button key={slug} type="button" aria-label={`Show ${getService(slug)?.title}`} aria-current={index === active} data-running={index === active && isRunning} onClick={() => goTo(index)}>
              <i style={{ animationDuration: `${SLIDE_MS}ms` }} />
            </button>
          ))}
        </div>
        <button type="button" className="round" aria-label={isPlaying ? "Pause" : "Play"} onClick={togglePlay}>
          <svg viewBox="0 0 20 20" aria-hidden>
            {isPlaying ? <path d="M6 4h3v12H6zM11 4h3v12h-3z" /> : <path d="M6 3.5 16 10 6 16.5z" />}
          </svg>
        </button>
      </div>
    </section>
  )
}
