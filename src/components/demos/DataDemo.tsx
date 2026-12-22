"use client"

import { useState, type CSSProperties } from "react"
import { DemoFrame } from "./DemoFrame"
import { useSteps } from "./use-steps"

const QUESTIONS = [
  {
    ask: "Which city sold most last month?",
    sql: "SELECT city, SUM(total) AS sales\nFROM orders\nWHERE month = :last_month\nGROUP BY city\nORDER BY sales DESC",
    rows: [["Lahore", 842], ["Karachi", 715], ["Islamabad", 560], ["Peshawar", 231]],
    unit: "thousand rupees",
    say: "Lahore, at Rs 842 thousand.",
  },
  {
    ask: "What are we about to run out of?",
    sql: "SELECT product, days_left\nFROM stock_view\nWHERE days_left < :limit\nORDER BY days_left",
    rows: [["1 L bottle, blue", 4], ["Lunch box", 9], ["Steel tumbler", 12]],
    unit: "days of stock left",
    say: "The blue 1 L bottle. About four days left.",
  },
  {
    ask: "Delete last year's orders",
    sql: null,
    rows: [],
    unit: "",
    say: "I can't do that. This connection only reads data.",
  },
] as const

const DELAYS = [500, 1200, 700]

export function DataDemo() {
  const [selected, setSelected] = useState(0)
  const { ref, step, restart } = useSteps(DELAYS)
  const question = QUESTIONS[selected]
  const max = Math.max(1, ...question.rows.map((row) => row[1]))

  function ask(index: number) {
    setSelected(index)
    restart()
  }

  return (
    <DemoFrame frameRef={ref} label="Ask the database">
      <div className="chips" role="group" aria-label="Choose a question">
        {QUESTIONS.map((item, index) => (
          <button key={item.ask} type="button" aria-pressed={index === selected} onClick={() => ask(index)}>
            {item.ask}
          </button>
        ))}
      </div>
      <div className="qd-grid">
        <pre className="qd-sql" data-on={step >= 1}>
          <code>{question.sql ?? "-- blocked before it reached the database"}</code>
        </pre>
        <div aria-live="polite">
          <p className="demo-say" data-on={step >= 3}>
            {step >= 3 ? question.say : step >= 2 ? "Query checked" : "Writing the query"}
          </p>
          <dl className="qd-bars">
            {question.rows.map(([name, value]) => (
              <div key={name} data-on={step >= 3} style={{ "--w": value / max } as CSSProperties}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {question.unit ? <p className="qd-unit">{question.unit}</p> : null}
        </div>
      </div>
    </DemoFrame>
  )
}
