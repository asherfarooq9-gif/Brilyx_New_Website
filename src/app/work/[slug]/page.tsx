import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { CSSProperties } from "react"
import { GITHUB, getProject, projects } from "@/content/projects"
import { getService } from "@/content/services"

type Params = { slug: string }

export const dynamicParams = false

export function generateStaticParams(): Params[] {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const project = getProject((await params).slug)
  if (!project) return {}
  return { title: project.name, description: project.description, alternates: { canonical: `/work/${project.slug}` } }
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const project = getProject((await params).slug)
  if (!project) notFound()
  const service = getService(project.service)
  const position = projects.findIndex((item) => item.slug === project.slug)
  const next = projects[(position + 1) % projects.length]

  return (
    <>
      <section className="case" style={{ "--ground": project.ground } as CSSProperties}>
        <div className="wrap">
          <Link href="/work" className="back">
            All work
          </Link>
          <h1 className="d1" data-lines>
            {project.name}
          </h1>
          <p className="lede">{project.description}</p>
          <Image src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} sizes="95vw" preload />
        </div>
      </section>
      <section className="sec" aria-label="About this project">
        <div className="wrap split">
          <p className="big">{project.detail}</p>
          <dl className="caps">
            <div>
              <dt>Type</dt>
              <dd>{project.kind}</dd>
            </div>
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
      </section>
      <Link href={`/work/${next.slug}`} className="next">
        <span className="wrap">
          <span>Next project</span>
          <strong className="d2">{next.name}</strong>
          <i className="tri" aria-hidden />
        </span>
      </Link>
    </>
  )
}
