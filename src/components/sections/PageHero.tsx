import type { ReactNode } from "react"

export function PageHero({ kicker, title, lead, children }: { /** The plain name of the page, as people search for it. */ kicker?: string; title: string; lead: string; children?: ReactNode }) {
  return (
    <section className="hero">
      <div className="wrap center">
        <h1>
          {kicker ? <span className="kicker">{kicker}</span> : null} <span className="t1">{title}</span>
        </h1>
        <p className="lede">{lead}</p>
        {children}
      </div>
    </section>
  )
}
