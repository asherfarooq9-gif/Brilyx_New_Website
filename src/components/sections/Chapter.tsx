import Link from "next/link"
import { SkyTitle } from "@/components/ui/SkyTitle"
import type { ObjectKey } from "@/components/world/object-keys"

type ChapterProps = {
  hours: string
  object: ObjectKey
  wide: readonly string[]
  narrow: readonly string[]
  body: string
  links: readonly { label: string; href: string }[]
}

/** A full-screen moment of the day: words on the left, a glass object rising from the water on the right. */
export function Chapter({ hours, object, wide, narrow, body, links }: ChapterProps) {
  return (
    <section className="chapter" data-hour={hours} data-look="horizon" data-object={object}>
      <div className="chapter-stage wrap">
        <SkyTitle wide={wide} narrow={narrow} />
        <div className="chapter-foot">
          <p className="lede">{body}</p>
          <ul className="links">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
