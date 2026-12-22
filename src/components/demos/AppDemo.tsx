"use client"

import { useSteps } from "./use-steps"

const STATES = [
  { title: "Where to?", body: "Home to Shifa clinic", action: "Request a ride" },
  { title: "Finding a driver", body: "Matching you with someone trained nearby", action: "Searching" },
  { title: "Imran is on the way", body: "Wheelchair van, 6 minutes", action: "Share trip" },
  { title: "Your ride is here", body: "Meet Imran at the main gate", action: "I'm in" },
] as const

const DELAYS = [1600, 1700, 2600]

export function AppDemo() {
  const { ref, step, restart, isDone } = useSteps(DELAYS)
  const state = STATES[step]
  return (
    <div ref={ref} className="pd" role="group" aria-label="Ride app demo">
      <div className="pd-phone" data-step={step}>
        <svg viewBox="0 0 300 420" aria-hidden className="pd-map">
          <path className="pd-roads" d="M-10 90H310M-10 230H310M70-10V430M205-10V430M-10 360 310 300M130 90 260 430" />
          <path className="pd-route" pathLength={1} d="M70 360V230H205V90" />
          <circle className="pd-home" cx="205" cy="90" r="9" />
          <path className="pd-car" d="M-9-8 11 0-9 8Z" />
        </svg>
        <div className="pd-sheet" aria-live="polite">
          <strong>{state.title}</strong>
          <p>{state.body}</p>
          <span>{state.action}</span>
        </div>
      </div>
      <button type="button" className="pd-replay" onClick={restart} disabled={!isDone}>
        Replay
      </button>
    </div>
  )
}
