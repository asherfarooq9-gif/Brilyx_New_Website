import Link from "next/link"
import type { Guide } from "@/content/guides"
import { serviceSeo } from "@/content/service-seo"
import { getService, type ServiceSlug } from "@/content/services"

export function Related({ services, guides = [] }: { services: readonly ServiceSlug[]; guides?: readonly Guide[] }) {
  return (
    <section className="sec" aria-labelledby="related-title">
      <div className="wrap">
        <h2 id="related-title" className="t2 related-title" data-fade>
          Goes well with.
        </h2>
        <ul className="related">
          {services.map((slug) => (
            <li key={slug} data-fade>
              <Link href={`/services/${slug}`}>
                <strong className="t4">{serviceSeo[slug].heading}</strong>
                <span>{getService(slug)?.summary}</span>
              </Link>
            </li>
          ))}
          {guides.map((guide) => (
            <li key={guide.slug} data-fade>
              <Link href={`/guides/${guide.slug}`}>
                <strong className="t4">{guide.title}</strong>
                <span>Guide</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
