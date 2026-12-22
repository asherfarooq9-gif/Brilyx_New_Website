"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Stage } from "@/components/stage/Stage"

const STEPS: readonly { title: string; body: string; link: { label: string; href: string } }[] = [
  { title: "It reads.", body: "Contracts, manuals, invoices, policies. The right line, with the page it came from.", link: { label: "Knowledge agents", href: "/services/rag-knowledge-agents" } },
  { title: "It answers.", body: "On your website, on WhatsApp, on the phone. In your tone, and honest when it isn't sure.", link: { label: "Voice agents", href: "/services/voice-ai-agents" } },
  { title: "It acts.", body: "Books the slot, routes the ticket, drafts the refund. You approve anything that matters.", link: { label: "Workflow automation", href: "/services/ai-automation" } },
]
const SCENE_ORDER = ["reads", "answers", "acts"] as const
const TURN = Math.PI * 1.5

/** One pinned scene. The metal object and its caption fade to the next as you scroll. */
export function Metal() {
  const sectionRef = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  // Kept out of state: the 3D scene reads it directly, so scrolling doesn't re-render anything.
  const turnRef = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let frame = 0
    const update = () => {
      frame = 0
      const travel = section.offsetHeight - window.innerHeight
      const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / Math.max(1, travel)))
      setStep(Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length)))
      turnRef.current = (progress - 0.5) * TURN
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
    }
  }, [])

  return (
    <section ref={sectionRef} className="metal-story dark" aria-label="What our agents do">
      <div className="metal-pin">
        <Stage scenes={SCENE_ORDER} active={step} turnRef={turnRef} />
        <ol>
          {STEPS.map((item, index) => (
            <li key={item.title} data-on={index === step} inert={index !== step}>
              <h2 className="t1 silver">{item.title}</h2>
              <p className="lede">{item.body}</p>
              <Link href={item.link.href} className="more">
                {item.link.label}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
