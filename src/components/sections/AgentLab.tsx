"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { Demo } from "@/components/demos"
import { getService } from "@/content/services"

const TABS = [
  { slug: "rag-knowledge-agents", label: "Knowledge" },
  { slug: "ai-support-agents", label: "Support" },
  { slug: "voice-ai-agents", label: "Voice" },
  { slug: "document-ai", label: "Documents" },
  { slug: "data-analyst-agents", label: "Data" },
] as const

export function AgentLab() {
  const [selected, setSelected] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const service = getService(TABS[selected].slug)

  function handleKeys(event: KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!move) return
    event.preventDefault()
    const next = (selected + move + TABS.length) % TABS.length
    setSelected(next)
    tabRefs.current[next]?.focus()
  }

  if (!service) return null
  return (
    <section id="agents" className="sec" data-hour="18.3 18.9" aria-labelledby="agents-title">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="agents-title" className="t2" data-lines>
            Before you head home, try one yourself
          </h2>
          <p>These are small demos on sample data. Yours would run on your documents, your tools and your rules.</p>
        </div>
        <div className="lab">
          <div role="tablist" aria-label="Agents" className="lab-tabs" onKeyDown={handleKeys}>
            {TABS.map((tab, index) => (
              <button
                key={tab.slug}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                type="button"
                role="tab"
                id={`tab-${tab.slug}`}
                aria-controls="lab-panel"
                aria-selected={index === selected}
                tabIndex={index === selected ? 0 : -1}
                onClick={() => setSelected(index)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="lab-panel" aria-labelledby={`tab-${service.slug}`} className="lab-panel">
            <Demo key={service.slug} name={service.demo} />
            <p className="lab-more">
              {service.summary} <Link href={`/services/${service.slug}`}>How we build it</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
