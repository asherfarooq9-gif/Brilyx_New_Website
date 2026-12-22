"use client"

import Link from "next/link"
import type { PointerEvent, ReactNode } from "react"

/** Moves the highlight to the pointer. Shared by anything styled with --mx and --my. */
export function followPointer(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`)
  event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`)
}

/** A pill with a slow ring of liquid silver around it, and a shine that follows the pointer. */
export function MetalButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="metal" onPointerMove={followPointer}>
      <span>{children}</span>
    </Link>
  )
}
