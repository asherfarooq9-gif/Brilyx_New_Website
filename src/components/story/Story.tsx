"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { Mark } from "@/components/ui/Logo"
import { createRenderer, type Renderer } from "./renderer"

const STEPS = [
  {
    verb: "Reads",
    body: "Contracts, manuals, invoices, policies. An agent finds the right passage and shows you where it came from.",
    links: [
      { label: "Knowledge agents", href: "/services/rag-knowledge-agents" },
      { label: "Document extraction", href: "/services/document-ai" },
    ],
  },
  {
    verb: "Answers",
    body: "On your website, on WhatsApp or on the phone. In your tone, and honest when it isn't sure.",
    links: [
      { label: "Voice agents", href: "/services/voice-ai-agents" },
      { label: "Chatbots", href: "/services/chatbot-integration" },
    ],
  },
  {
    verb: "Acts",
    body: "Books the slot, routes the ticket, drafts the refund. A person approves anything that matters.",
    links: [
      { label: "Support agents", href: "/services/ai-support-agents" },
      { label: "Workflow automation", href: "/services/ai-automation" },
    ],
  },
  {
    verb: "Ships",
    body: "All of it inside a website or app that people enjoy using, coded by hand and owned by you.",
    links: [
      { label: "Websites", href: "/services/website-development" },
      { label: "Apps", href: "/services/app-development" },
    ],
  },
] as const

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
const INTRO_SECONDS = 1.7
/** Portion of each scroll step during which the triangles travel; the rest holds the finished shape. */
const TRAVEL_START = 0.22
const TRAVEL_END = 0.82

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const easeOut = (value: number) => 1 - (1 - value) ** 4

export function Story() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!section || !stage || !canvas) return

    const isStill = window.matchMedia(REDUCED_MOTION).matches
    const panels = Array.from(stage.querySelectorAll<HTMLElement>("[data-panel]"))
    const renderer: Renderer | null = createRenderer(canvas)
    if (renderer) stage.dataset.live = "true"

    const pointer: [number, number] = [0, 0]
    const target: [number, number] = [0, 0]
    let push = 0
    let hasPointer = false
    let frame = 0
    let isVisible = true
    let current = -1
    let shown = 0
    const startedAt = performance.now()

    function scrollStage(): number {
      if (!section || isStill) return 0
      const travel = section.offsetHeight - window.innerHeight
      const raw = clamp(-section.getBoundingClientRect().top / Math.max(1, travel)) * STEPS.length
      const step = Math.min(STEPS.length - 1, Math.floor(raw))
      return step + clamp((raw - step - TRAVEL_START) / (TRAVEL_END - TRAVEL_START))
    }

    function activate(index: number) {
      if (index === current || isStill) return
      current = index
      panels.forEach((panel, i) => {
        panel.dataset.state = i === index ? "on" : i < index ? "past" : "next"
        panel.inert = i !== index
      })
    }

    function render(now: number) {
      const seconds = (now - startedAt) / 1000
      const goal = scrollStage()
      shown += (goal - shown) * 0.16
      if (Math.abs(goal - shown) < 0.0005) shown = goal
      activate(Math.round(goal))
      pointer[0] += (target[0] - pointer[0]) * 0.07
      pointer[1] += (target[1] - pointer[1]) * 0.07
      push += ((hasPointer ? 1 : 0) - push) * 0.07
      renderer?.draw({
        stage: shown,
        time: isStill ? 0 : seconds,
        intro: isStill ? 1 : easeOut(clamp(seconds / INTRO_SECONDS)),
        pointer,
        push,
      })
      if (!isStill && isVisible) frame = requestAnimationFrame(render)
    }

    const visibility = new IntersectionObserver(([entry]) => {
      const wasVisible = isVisible
      isVisible = entry.isIntersecting
      if (isVisible && !wasVisible && !isStill) frame = requestAnimationFrame(render)
    })
    visibility.observe(section)

    const resize = new ResizeObserver(() => {
      renderer?.resize()
      if (isStill) render(performance.now())
    })
    resize.observe(canvas)

    function onPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return
      hasPointer = true
      target[0] = (event.clientX / window.innerWidth) * 2 - 1
      target[1] = 1 - (event.clientY / window.innerHeight) * 2
    }
    if (!isStill) window.addEventListener("pointermove", onPointer, { passive: true })

    frame = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resize.disconnect()
      window.removeEventListener("pointermove", onPointer)
      renderer?.destroy()
    }
  }, [])

  return (
    <section ref={sectionRef} className="story" data-over="clear" aria-label="What BRILYX builds">
      <div ref={stageRef} className="story-stage">
        <canvas ref={canvasRef} aria-hidden className="story-canvas" />
        <Mark className="story-fallback" body="#fff" accent="var(--signal)" />

        <div className="wrap story-panels">
          <div data-panel data-state="on" className="story-panel story-hero">
            <h1 className="d1">Software that reads, answers and acts.</h1>
            <p className="lede">BRILYX builds AI agents, automation, websites and apps around the way your company works.</p>
            <div className="actions">
              <Link href="/contact" className="btn btn-signal">
                Start a project
              </Link>
              <a href="#agents" className="btn btn-ghost">
                Try the agents
              </a>
            </div>
          </div>

          {STEPS.map((step) => (
            <div key={step.verb} data-panel data-state="next" className="story-panel">
              <h2 className="verb">{step.verb}</h2>
              <p className="lede">{step.body}</p>
              <ul className="story-links">
                {step.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
