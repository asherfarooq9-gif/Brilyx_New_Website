"use client"

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { GITHUB, type Build } from "@/content/projects"

const VISIBLE = 4
const SWIPE_PX = 46

/** Brushed-metal cards on a curve. Drag, use the arrows, or pick a card at the side. */
export function Coverflow({ items }: { items: readonly Build[] }) {
  const [active, setActive] = useState(2)
  const dragRef = useRef<{ x: number; hasMoved: boolean } | null>(null)
  const last = items.length - 1
  const move = (by: number) => setActive((current) => Math.min(last, Math.max(0, current + by)))

  function onKeys(event: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!by) return
    event.preventDefault()
    move(by)
  }
  function onMove(event: PointerEvent) {
    const drag = dragRef.current
    if (!drag) return
    const distance = event.clientX - drag.x
    if (Math.abs(distance) < SWIPE_PX) return
    move(distance > 0 ? -1 : 1)
    dragRef.current = { x: event.clientX, hasMoved: true }
  }

  return (
    <div className="flow" role="group" aria-roledescription="carousel" aria-label="Open-source builds" onKeyDown={onKeys}>
      <div
        className="flow-stage"
        onPointerDown={(event) => {
          dragRef.current = { x: event.clientX, hasMoved: false }
        }}
        onPointerMove={onMove}
        onPointerUp={() => {
          dragRef.current = null
        }}
        onPointerLeave={() => {
          dragRef.current = null
        }}
      >
        {items.map((build, index) => {
          const offset = index - active
          const isNear = Math.abs(offset) <= VISIBLE
          return (
            <article
              key={build.repo}
              className="plate"
              aria-label={`${index + 1} of ${items.length}: ${build.name}`}
              inert={offset !== 0 && !isNear}
              data-active={offset === 0}
              style={{ "--o": Math.max(-VISIBLE - 1, Math.min(VISIBLE + 1, offset)), "--a": Math.abs(offset), zIndex: 20 - Math.abs(offset), visibility: isNear ? "visible" : "hidden" } as CSSProperties}
            >
              <h3 className="t4">{build.name}</h3>
              <p>{build.summary}</p>
              <ol>
                {build.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {offset === 0 ? (
                <a href={`${GITHUB}/${build.repo}`} target="_blank" rel="noopener noreferrer" className="more" draggable={false}>
                  Read the code
                </a>
              ) : (
                <button type="button" className="plate-pick" aria-label={`Show ${build.name}`} onClick={() => setActive(index)} />
              )}
            </article>
          )
        })}
      </div>
      <div className="arrows arrows-center">
        <button type="button" className="round" aria-label="Previous build" disabled={active === 0} onClick={() => move(-1)}>
          <svg viewBox="0 0 20 20" aria-hidden>
            <path className="chev" d="M12.5 4 6.5 10l6 6" />
          </svg>
        </button>
        <p aria-live="polite">
          {active + 1} of {items.length}
        </p>
        <button type="button" className="round" aria-label="Next build" disabled={active === last} onClick={() => move(1)}>
          <svg viewBox="0 0 20 20" aria-hidden>
            <path className="chev" d="m7.5 4 6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  )
}
