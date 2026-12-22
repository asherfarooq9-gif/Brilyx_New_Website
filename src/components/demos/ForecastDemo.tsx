"use client"

import { useId, useState } from "react"
import { DemoFrame } from "./DemoFrame"

const HISTORY_WEEKS = 26
const MAX_AHEAD = 12
const WIDTH = 640
const HEIGHT = 260
const PEAK = 210

const demand = (week: number) => 96 + week * 1.5 + 26 * Math.sin((week / 8) * Math.PI * 2 - 0.8)
const noise = (week: number) => 7 * Math.sin(week * 2.7) + 4 * Math.cos(week * 5.1)
const x = (week: number) => (week / (HISTORY_WEEKS + MAX_AHEAD - 1)) * WIDTH
const y = (value: number) => HEIGHT - (value / PEAK) * HEIGHT
/** Uncertainty grows with distance. */
const spread = (ahead: number) => 5 + Math.sqrt(ahead) * 8
const line = (points: readonly (readonly [number, number])[]) => points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ")

const HISTORY = Array.from({ length: HISTORY_WEEKS }, (_, week) => [x(week), y(demand(week) + noise(week))] as const)

export function ForecastDemo() {
  const id = useId()
  const [ahead, setAhead] = useState(6)
  const last = HISTORY[HISTORY_WEEKS - 1]
  const weeks = Array.from({ length: ahead }, (_, i) => i + 1)
  const at = (i: number) => demand(HISTORY_WEEKS - 1 + i)
  const middle = [last, ...weeks.map((i) => [x(HISTORY_WEEKS - 1 + i), y(at(i))] as const)]
  const band = [
    last,
    ...weeks.map((i) => [x(HISTORY_WEEKS - 1 + i), y(at(i) + spread(i))] as const),
    ...weeks.toReversed().map((i) => [x(HISTORY_WEEKS - 1 + i), y(at(i) - spread(i))] as const),
  ]
  const low = Math.round(at(ahead) - spread(ahead))
  const high = Math.round(at(ahead) + spread(ahead))

  return (
    <DemoFrame label="Weekly demand">
      <svg viewBox={`0 -6 ${WIDTH} ${HEIGHT + 12}`} className="fd-chart" role="img" aria-label={`Demand history and a ${ahead} week forecast between ${low} and ${high} units`}>
        {[50, 100, 150, 200].map((value) => (
          <g key={value}>
            <line x1={0} x2={WIDTH} y1={y(value)} y2={y(value)} className="fd-grid" />
            <text x={0} y={y(value) - 5}>
              {value}
            </text>
          </g>
        ))}
        <polygon points={line(band)} className="fd-band" />
        <polyline points={line(HISTORY)} className="fd-past" />
        <polyline points={line(middle)} className="fd-next" />
      </svg>
      <div className="fd-control">
        <label htmlFor={id}>
          Look ahead <output htmlFor={id}>{ahead} weeks</output>
        </label>
        <input id={id} type="range" min={2} max={MAX_AHEAD} value={ahead} onChange={(event) => setAhead(Number(event.target.value))} />
      </div>
      <p className="demo-say">
        In {ahead} weeks, expect between {low} and {high} units. {ahead > 8 ? "The range is wide, so order in smaller batches." : "Tight enough to order against."}
      </p>
    </DemoFrame>
  )
}
