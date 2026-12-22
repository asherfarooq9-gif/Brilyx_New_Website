"use client"

import { useState } from "react"
import { DemoFrame } from "./DemoFrame"

const INPUTS = [
  { text: "AC gas khatam lag rahi hai, thandi hawa nahi aa rahi. G-11 mein hun", tuned: { category: "Repair", item: "AC, low gas", area: "G-11", urgency: "Today" }, base: "The user is saying that their air conditioner may be out of gas. You could contact a technician. Would you like some tips?" },
  { text: "Bill double aa gaya is month, please check kar dein", tuned: { category: "Billing", item: "Charged twice", area: "Not given", urgency: "This week" }, base: "It seems there is a question about a bill this month. Bills can change for many reasons, such as usage or fees." },
] as const

export function TuningDemo() {
  const [isTuned, setIsTuned] = useState(false)
  const [selected, setSelected] = useState(0)
  const input = INPUTS[selected]
  return (
    <DemoFrame label="Same message, two models" note="Written example">
      <div className="chips" role="group" aria-label="Choose a message">
        {INPUTS.map((item, index) => (
          <button key={item.text} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
            {item.text}
          </button>
        ))}
      </div>
      <div className="td-switch" role="group" aria-label="Choose a model">
        <button type="button" aria-pressed={!isTuned} onClick={() => setIsTuned(false)}>
          General model
        </button>
        <button type="button" aria-pressed={isTuned} onClick={() => setIsTuned(true)}>
          Tuned to your business
        </button>
      </div>
      <div className="td-out" aria-live="polite">
        {isTuned ? (
          <dl className="dd-fields pop" key={`tuned-${selected}`}>
            {Object.entries(input.tuned).map(([name, value]) => (
              <div key={name} data-on>
                <dt>{name[0].toUpperCase() + name.slice(1)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="demo-say pop" key={`base-${selected}`}>
            {input.base}
          </p>
        )}
      </div>
      <p className="td-note">{isTuned ? "The same four fields every time, ready for your system." : "Reasonable, but your software can't use it."}</p>
    </DemoFrame>
  )
}
