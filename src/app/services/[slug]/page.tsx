import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Demo } from "@/components/demos"
import { BuildList } from "@/components/sections/BuildList"
import { buildsFor } from "@/content/projects"
import { getService, services } from "@/content/services"
import { site } from "@/content/site"

type Params = { slug: string }

/** Each service opens at its own time of day. */
const HOURS = ["8", "9.5", "12", "10.5", "13.5", "23", "20.4", "16.4", "19.6", "24.5", "11", "7.6"] as const

export const dynamicParams = false

export function generateStaticParams(): Params[] {
  return services.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const service = getService((await params).slug)
  if (!service) return {}
  return { title: service.title, description: service.summary, alternates: { canonical: `/services/${service.slug}` } }
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const service = getService((await params).slug)
  if (!service) notFound()

  const position = services.findIndex((item) => item.slug === service.slug)
  const next = services[(position + 1) % services.length]
  const related = buildsFor(service.slug)
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    provider: { "@type": "Organization", name: site.name, url: site.url },
    url: `${site.url}/services/${service.slug}`,
  })

  return (
    <>
      <script type="application/ld+json">{jsonLd}</script>
      <section className="hero hero-service" data-hour={HOURS[position]} data-look="horizon">
        <div className="wrap">
          <div>
            <Link href="/services" className="back">
              All services
            </Link>
            <h1 className="t2">{service.title}</h1>
            <p className="lede">{service.tagline}</p>
            <p>{service.summary}</p>
            <div className="actions">
              <Link href={`/contact?service=${service.slug}`} className="btn">
                Start a project
              </Link>
            </div>
          </div>
          <Demo name={service.demo} />
        </div>
      </section>

      <section className="sec" data-hour="11 12" aria-labelledby="how-title">
        <div className="wrap">
          <div className="split">
            <h2 id="how-title" className="t2" data-lines>
              How it works
            </h2>
            <p className="big">{service.detail}</p>
          </div>
          <ol className="pipe" data-track>
            {service.pipeline.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec" data-hour="13 15" aria-labelledby="caps-title">
        <div className="wrap split">
          <div className="fit">
            <h2 id="caps-title" className="t2" data-lines>
              What you get
            </h2>
            <h3>A good fit when</h3>
            <ul>
              {service.fit.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <dl className="caps" data-cascade>
            {service.capabilities.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="sec" data-hour="23 24.5" aria-labelledby="ref-title">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="ref-title" className="t2" data-lines>
                See one we made earlier
              </h2>
              <p>Open-source reference builds on sample data. Yours is designed around your business.</p>
            </div>
            <BuildList items={related} />
          </div>
        </section>
      ) : null}

      <Link href={`/services/${next.slug}`} className="next" data-hour="26.5">
        <span className="wrap">
          <span>Next service</span>
          <strong className="t2">{next.title}</strong>
          <i className="tri" aria-hidden />
        </span>
      </Link>
    </>
  )
}
