import type { ReactNode } from "react"

export function PageHero({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <section className="hero">
      <div className="wrap center">
        <h1 className="t1">{title}</h1>
        <p className="lede">{lead}</p>
        {children}
      </div>
    </section>
  )
}
