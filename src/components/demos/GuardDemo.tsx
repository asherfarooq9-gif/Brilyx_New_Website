"use client"

import { useId, useState } from "react"
import { redact } from "@/lib/redact"
import { DemoFrame } from "./DemoFrame"

const START = "Hi, I'm waiting for order 4471. Call me on 0300 1234567 or write to sana@example.com."
const MAX_CHARS = 400

export function GuardDemo() {
  const id = useId()
  const [text, setText] = useState(START)
  const parts = redact(text)
  const found = parts.filter((part) => part.kind !== null).length

  return (
    <DemoFrame label="Privacy filter" note="Runs in your browser. Nothing is sent.">
      <label htmlFor={id} className="gd-label">
        Edit this message
      </label>
      <textarea id={id} rows={4} maxLength={MAX_CHARS} value={text} onChange={(event) => setText(event.target.value)} className="gd-input" />
      <p className="gd-label">What the model sees</p>
      <p className="gd-output">
        {parts.map((part, index) => (part.kind ? <mark key={index}>{part.kind}</mark> : <span key={index}>{part.text}</span>))}
      </p>
      <p className="td-note" aria-live="polite">
        {found === 0 ? "No personal details found." : `${found} personal ${found === 1 ? "detail" : "details"} removed.`}
      </p>
    </DemoFrame>
  )
}
