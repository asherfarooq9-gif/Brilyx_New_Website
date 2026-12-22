import Image from "next/image"
import Link from "next/link"
import type { CSSProperties } from "react"
import { projects } from "@/content/projects"

export function WorkStack() {
  return (
    <div className="stack">
      {projects.map((project, index) => (
        <article key={project.slug} className="stack-card" data-card>
          <Link href={`/work/${project.slug}`} style={{ "--ground": project.ground } as CSSProperties}>
            <div className="stack-copy">
              <h3 className="d3">{project.name}</h3>
              <p className="stack-kind">{project.kind}</p>
              <p>{project.description}</p>
              <span className="stack-more">
                View project <i className="tri" aria-hidden />
              </span>
            </div>
            <Image
              src={project.image.src}
              alt={project.image.alt}
              width={project.image.width}
              height={project.image.height}
              sizes="(min-width: 900px) 62vw, 95vw"
              data-fit={project.service === "app-development" ? "contain" : undefined}
              loading={index === 0 ? "eager" : "lazy"}
            />
          </Link>
        </article>
      ))}
    </div>
  )
}
