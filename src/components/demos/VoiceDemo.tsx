"use client"

import type { CSSProperties } from "react"
import { DemoFrame } from "./DemoFrame"
import { useSteps } from "./use-steps"

const LINES = [
  { who: "Agent", text: "City Dental, how can I help?" },
  { who: "Caller", text: "I need a check-up this week." },
  { who: "Agent", text: "I have Thursday at ten, or Friday at", cut: true },
  { who: "Caller", text: "Thursday's good." },
  { who: "Agent", text: "Done. Thursday at 10:00. I'll text you a reminder." },
] as const

const DELAYS = [500, 1700, 1700, 1800, 1300, 1500]
const BARS = Array.from({ length: 44 }, (_, i) => 0.2 + Math.abs(Math.sin(i * 0.55) * Math.sin(i * 0.17 + 1)) * 0.8)

export function VoiceDemo() {
  const { ref, step, restart, isDone } = useSteps(DELAYS)
  const speaker = isDone || step === 0 ? "none" : LINES[step - 1].who

  return (
    <DemoFrame frameRef={ref} label="Incoming call" onReplay={restart}>
      <div className="vd-wave" data-speaker={speaker} aria-hidden>
        {BARS.map((height, index) => (
          <i key={index} style={{ "--h": height, "--i": index } as CSSProperties} />
        ))}
      </div>
      <ol className="vd-lines">
        {LINES.map((line, index) => (
          <li key={line.text} data-who={line.who} data-on={step > index}>
            <span>{line.who}</span>
            <p>
              {line.text}
              {"cut" in line ? <em> (caller interrupts, agent stops)</em> : null}
            </p>
          </li>
        ))}
      </ol>
      <p className="demo-result" data-on={isDone}>
        <strong>Booked</strong> Check-up, Thursday 10:00. Reminder text scheduled.
      </p>
    </DemoFrame>
  )
}
