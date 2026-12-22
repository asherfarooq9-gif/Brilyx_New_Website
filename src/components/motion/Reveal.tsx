"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/** Elements marked data-fade come softly into focus the first time they are seen. One quiet effect, used everywhere. */
export function Reveal() {
  const pathname = usePathname()
  useEffect(() => {
    const root = document.documentElement
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-fade]:not([data-seen])"))
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.setAttribute("data-seen", "")
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: "0px 0px -12% 0px" },
    )
    elements.forEach((element) => observer.observe(element))
    root.classList.add("can-fade")
    return () => observer.disconnect()
  }, [pathname])
  return null
}
