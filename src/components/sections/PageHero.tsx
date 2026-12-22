import type { ReactNode } from "react"
import { Mark } from "@/components/ui/Logo"

export function PageHero({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <section className="hero" data-over="blue">
      <Mark className="hero-mark" body="var(--blue-deep)" accent="var(--signal)" />
      <div className="wrap">
        <h1 className="d1" data-lines>
          {title}
        </h1>
        <p className="lede">{lead}</p>
        {children}
      </div>
    </section>
  )
}
