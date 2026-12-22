"use client"

import { DemoFrame } from "./DemoFrame"
import { useSteps } from "./use-steps"

const NODES = [
  { name: "Website form", out: "New lead at 23:14" },
  { name: "Check details", out: "Email valid, not a duplicate" },
  { name: "Summarise", out: "Wants 200 branded bottles by March" },
  { name: "Update CRM", out: "Added under Wholesale" },
  { name: "Tell the team", out: "Hira notified, reply drafted" },
] as const

const DELAYS = [600, 950, 950, 950, 950]

export function AutomationDemo() {
  const { ref, step, restart, isDone } = useSteps(DELAYS)
  return (
    <DemoFrame frameRef={ref} label="Lead intake" onReplay={restart}>
      <ol className="ad-flow">
        {NODES.map((node, index) => (
          <li key={node.name} data-on={step > index} data-now={step === index + 1 && !isDone}>
            <strong>{node.name}</strong>
            <span>{node.out}</span>
          </li>
        ))}
      </ol>
      <p className="demo-result" data-on={isDone}>
        <strong>Done</strong> The lead is ready to answer before anyone opens a laptop.
      </p>
    </DemoFrame>
  )
}
