"use client"

import { useState } from "react"
import { DemoFrame } from "./DemoFrame"
import { useSteps } from "./use-steps"

const PASSAGES = [
  { file: "Leave policy.pdf", page: 4, text: "Staff may carry over up to five unused days. Carried days expire on 31 March." },
  { file: "Leave policy.pdf", page: 6, text: "Requests of more than three days need a manager's approval two weeks ahead." },
  { file: "Travel handbook.pdf", page: 12, text: "Hotels are covered up to Rs 18,000 a night. Keep the receipt." },
] as const

const QUESTIONS = [
  { ask: "Can I carry over unused leave?", source: 0, answer: "Yes, up to five days. Use them by 31 March or they expire." },
  { ask: "What's the hotel limit?", source: 2, answer: "Rs 18,000 a night, and you need to keep the receipt." },
  { ask: "Is my gym membership covered?", source: null, answer: "I don't know. Nothing in these documents mentions gym memberships. Shall I ask HR?" },
] as const

const DELAYS = [500, 1300, 900]

export function KnowledgeDemo() {
  const [selected, setSelected] = useState(0)
  const { ref, step, restart } = useSteps(DELAYS)
  const question = QUESTIONS[selected]
  const passage = question.source === null ? null : PASSAGES[question.source]

  function ask(index: number) {
    setSelected(index)
    restart()
  }

  return (
    <DemoFrame frameRef={ref} label="Ask the handbook">
      <div className="chips" role="group" aria-label="Choose a question">
        {QUESTIONS.map((item, index) => (
          <button key={item.ask} type="button" aria-pressed={index === selected} onClick={() => ask(index)}>
            {item.ask}
          </button>
        ))}
      </div>
      <div className="kd-grid">
        <ul className="kd-pages" data-scan={step === 1}>
          {PASSAGES.map((item, index) => (
            <li key={item.text} data-hit={step >= 2 && index === question.source} data-miss={step >= 2 && index !== question.source}>
              <span>
                {item.file}, page {item.page}
              </span>
              <p>
                <mark>{item.text}</mark>
              </p>
            </li>
          ))}
        </ul>
        <div className="kd-answer" aria-live="polite">
          {step < 3 ? (
            <p className="demo-wait">{step < 2 ? "Searching 3 passages" : passage ? "Found one that supports an answer" : "No passage supports an answer"}</p>
          ) : (
            <div className="pop" key={question.ask}>
              <p className="demo-say">{question.answer}</p>
              <p className="demo-source" data-none={!passage}>
                {passage ? `Source: ${passage.file}, page ${passage.page}` : "No source found, so no answer given"}
              </p>
            </div>
          )}
        </div>
      </div>
    </DemoFrame>
  )
}
