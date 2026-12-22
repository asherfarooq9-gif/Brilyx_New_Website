import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Demo } from "@/components/demos"
import { MetalButton } from "@/components/ui/MetalButton"
import { GITHUB, buildsFor } from "@/content/projects"
import { getService, services } from "@/content/services"
import { site } from "@/content/site"

type Params = { slug: string }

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
      <section className="hero hero-service dark">
        <div className="wrap center">
          <p className="hero-name">{service.title}</p>
          <h1 className="t1 silver">{service.tagline}</h1>
          <p className="lede">{service.summary}</p>
          <div className="actions">
            <MetalButton href={`/contact?service=${service.slug}`}>Start a project</MetalButton>
            <Link href="/services" className="more">
              All services
            </Link>
          </div>
          <div className="hero-demo">
            <Demo name={service.demo} />
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="how-title">
        <div className="wrap narrow">
          <h2 id="how-title" className="t2" data-fade>
            How it works.
          </h2>
          <p className="big" data-fade>
            {service.detail}
          </p>
        </div>
        <div className="wrap">
          <ol className="pipe" data-fade>
            {service.pipeline.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec grey" aria-labelledby="caps-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="caps-title" className="t2" data-fade>
              What you get.
            </h2>
          </div>
          <dl className="caps">
            {service.capabilities.map((item) => (
              <div key={item.title} data-fade>
                <dt className="t4">{item.title}</dt>
                <dd>{item.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="sec" aria-labelledby="fit-title">
        <div className="wrap split">
          <div>
            <h2 id="fit-title" className="t3" data-fade>
              A good fit when
            </h2>
            <ul className="ticks" data-fade>
              {service.fit.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          {related.length > 0 ? (
            <div>
              <h2 className="t3" data-fade>
                Open-source examples
              </h2>
              <ul className="repos" data-fade>
                {related.map((build) => (
                  <li key={build.repo}>
                    <a href={`${GITHUB}/${build.repo}`} target="_blank" rel="noopener noreferrer">
                      <strong>{build.name}</strong>
                      <span>{build.summary} Runs on sample data.</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div className="wrap next">
          <Link href={`/services/${next.slug}`} className="more">
            Next: {next.title}
          </Link>
        </div>
      </section>
    </>
  )
}
