"use client"

import { useCallback, useEffect, useRef, useState } from "react"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

/**
 * Plays a demo through its steps once it scrolls into view. `delays[i]` is how long step i stays on screen.
 * With reduced motion it goes straight to the last step.
 */
export function useSteps(delays: readonly number[]) {
  const ref = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const last = delays.length

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        if (window.matchMedia(REDUCED_MOTION).matches) setStep(last)
        else setIsPlaying(true)
      },
      { threshold: 0.35 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [last])

  useEffect(() => {
    if (!isPlaying || step >= last) return
    const timer = window.setTimeout(() => setStep(step + 1), delays[step])
    return () => window.clearTimeout(timer)
  }, [delays, isPlaying, last, step])

  const restart = useCallback(() => {
    const isStill = window.matchMedia(REDUCED_MOTION).matches
    setStep(isStill ? last : 0)
    setIsPlaying(!isStill)
  }, [last])

  return { ref, step, restart, isDone: step >= last }
}
