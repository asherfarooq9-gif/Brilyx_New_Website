"use client"

import { useState } from "react"
import { DemoFrame } from "./DemoFrame"
import { useSteps } from "./use-steps"

const WORK = [
  { name: "Classified", detail: "Refund request, normal priority" },
  { name: "Order found", detail: "#4471, delivered 3 days ago, Rs\u00a06,400" },
  { name: "Policy checked", detail: "Damaged items: full refund within 14 days" },
  { name: "Reply drafted", detail: "Apology, refund amount, 3 to 5 working days" },
] as const

const DELAYS = [700, 800, 800, 800, 500]
type Decision = "approved" | "declined" | null

export function SupportDemo() {
  const { ref, step, restart, isDone } = useSteps(DELAYS)
  const [decision, setDecision] = useState<Decision>(null)

  function replay() {
    setDecision(null)
    restart()
  }

  return (
    <DemoFrame frameRef={ref} label="Refund ticket" onReplay={replay}>
      <blockquote className="sd-ticket">
        <p>&ldquo;The lamp arrived with a cracked base. I&rsquo;d like my money back please.&rdquo;</p>
        <cite>Ticket from Sana, order #4471</cite>
      </blockquote>
      <ol className="sd-work">
        {WORK.map((item, index) => (
          <li key={item.name} data-on={step > index}>
            <strong>{item.name}</strong>
            <span>{item.detail}</span>
          </li>
        ))}
      </ol>
      <div className="sd-gate" data-on={isDone} inert={!isDone} aria-live="polite">
        {decision === null ? (
          <>
            <p>Refund Rs 6,400 to Sana? The agent is waiting for you.</p>
            <div>
              <button type="button" className="btn btn-signal btn-small" onClick={() => setDecision("approved")}>
                Approve refund
              </button>
              <button type="button" className="btn btn-line btn-small" onClick={() => setDecision("declined")}>
                Decline
              </button>
            </div>
          </>
        ) : (
          <p className="pop">
            {decision === "approved"
              ? "Refund approved. It runs once, the reply is sent and your name is on the record."
              : "Declined. No money moves, and the ticket goes to your team with the evidence attached."}
          </p>
        )}
      </div>
    </DemoFrame>
  )
}
