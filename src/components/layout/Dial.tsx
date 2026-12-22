"use client"

import { useEffect, useRef } from "react"

const STEPS = 1000

/** The time of day where you are on the page. Drag the sun to move through the day. */
export function Dial() {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const travel = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const update = () => {
      const input = inputRef.current
      if (!input) return
      input.value = String(Math.round((window.scrollY / travel()) * STEPS))
      const time = document.querySelector("[data-clock]")?.textContent
      if (time) input.setAttribute("aria-valuetext", time)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  function scrollToTime(value: string) {
    const travel = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: (Number(value) / STEPS) * travel, behavior: "instant" })
  }

  return (
    <div className="dial">
      <i aria-hidden />
      <span data-clock aria-hidden>
        05:40
      </span>
      <input ref={inputRef} type="range" min={0} max={STEPS} defaultValue={0} aria-label="Time of day. Moves you through the page." onInput={(event) => scrollToTime(event.currentTarget.value)} />
    </div>
  )
}
