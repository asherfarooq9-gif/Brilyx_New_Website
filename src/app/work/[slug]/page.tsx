import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getService } from "@/content/services"
import { GITHUB, getProject, projects } from "@/content/projects"
import { Trail } from "@/components/ui/Trail"
import { breadcrumbs, graph, pageMeta } from "@/lib/seo"

type Params = { slug: string }

export const dynamicParams = false

export function generateStaticParams(): Params[] {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const project = getProject((await params).slug)
  if (!project) return {}
  return pageMeta({ title: `${project.name}: ${project.kind}`, description: `${project.description} See what BRILYX built, what it includes and how it works.`, path: `/work/${project.slug}` })
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const project = getProject((await params).slug)
  if (!project) notFound()
  const service = getService(project.service)
  const position = projects.findIndex((item) => item.slug === project.slug)
  const next = projects[(position + 1) % projects.length]

  const jsonLd = graph(
    breadcrumbs([
      { name: "Work", path: "/work" },
      { name: project.name, path: `/work/${project.slug}` },
    ]),
  )

  return (
    <>
      <script type="application/ld+json">{jsonLd}</script>
      <section className="hero case">
        <div className="wrap center">
          <Trail items={[{ label: "Work", href: "/work" }]} />
          <h1>
            <span className="t1">{project.name}</span>
          </h1>
          <p className="kicker kicker-below">{project.kind}</p>
          <p className="lede">{project.description}</p>
          <Image src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} sizes="95vw" preload />
        </div>
      </section>
      <section className="sec sec-first" aria-label="About this project">
        <div className="wrap split">
          <p className="big">{project.detail}</p>
          <dl className="facts">
            <div>
              <dt>Includes</dt>
              <dd>{project.parts.join(", ")}</dd>
            </div>
            {service ? (
              <div>
                <dt>Service</dt>
                <dd>
                  <Link href={`/services/${service.slug}`}>{service.title}</Link>
                </dd>
              </div>
            ) : null}
            {project.repo ? (
              <div>
                <dt>Code</dt>
                <dd>
                  <a href={`${GITHUB}/${project.repo}`} target="_blank" rel="noopener noreferrer">
                    View on GitHub
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
        <div className="wrap next">
          <Link href={`/work/${next.slug}`} className="more">
            Next: {next.name}
          </Link>
        </div>
      </section>
    </>
  )
}
