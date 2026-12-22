import type { ReactNode } from "react"
import type { ObjectKey } from "@/components/world/object-keys"

type PageHeroProps = { title: string; lead: string; hours: string; object?: ObjectKey; children?: ReactNode }

export function PageHero({ title, lead, hours, object, children }: PageHeroProps) {
  return (
    <section className="hero" data-hour={hours} data-look="horizon" data-object={object}>
      <div className="wrap">
        <h1 className="t1" data-lines>
          {title}
        </h1>
        <div className="chapter-foot">
          <p className="lede">{lead}</p>
          {children}
        </div>
      </div>
    </section>
  )
}
