"use client"

import { DemoFrame } from "./DemoFrame"
import { useSteps } from "./use-steps"

const MESSAGES = [
  { from: "customer", text: "Salam, Sunday ko open hain?" },
  { from: "agent", text: "Walaikum salam! Ji, Sunday ko 11 se 6 baje tak open hain." },
  { from: "customer", text: "Great. Do you have 17 inch alloy rims?" },
  { from: "agent", text: "Yes, in black and silver. Which car are they for?" },
  { from: "customer", text: "Civic 2021, black please" },
  { from: "agent", text: "Noted. Bilal from our team will confirm price and fitting here shortly." },
] as const

const DELAYS = [500, 1200, 1500, 1300, 1300, 1300, 700]

export function ChatDemo() {
  const { ref, step, restart, isDone } = useSteps(DELAYS)
  const next = MESSAGES[step]
  return (
    <DemoFrame frameRef={ref} label="Customer chat" onReplay={restart}>
      <ol className="cd-thread">
        {MESSAGES.map((message, index) => (
          <li key={message.text} data-from={message.from} data-on={step > index}>
            {message.text}
          </li>
        ))}
        {step > 0 && next?.from === "agent" ? (
          <li className="cd-typing" data-from="agent" aria-label="Agent is typing">
            <i /> <i /> <i />
          </li>
        ) : null}
      </ol>
      <p className="demo-result" data-on={isDone}>
        <strong>Handed to Bilal</strong> Civic 2021, 17 inch rims in black, asked about Sunday.
      </p>
    </DemoFrame>
  )
}
