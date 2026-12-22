import { SkyTitle } from "@/components/ui/SkyTitle"
import type { ReactNode } from "react"
import type { ObjectKey } from "@/components/world/object-keys"

type PageHeroProps = { wide: readonly string[]; narrow: readonly string[]; lead: string; hours: string; object?: ObjectKey; children?: ReactNode }

export function PageHero({ wide, narrow, lead, hours, object, children }: PageHeroProps) {
  return (
    <section className="hero" data-hour={hours} data-look="horizon" data-object={object}>
      <div className="wrap">
        <SkyTitle as="h1" wide={wide} narrow={narrow} />
        <div className="chapter-foot">
          <p className="lede">{lead}</p>
          {children}
        </div>
      </div>
    </section>
  )
}
