import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Related } from "@/components/sections/Related"
import { Trail } from "@/components/ui/Trail"
import { getGuide, guides, type Guide } from "@/content/guides"
import { site } from "@/content/site"
import { ORGANIZATION_ID, breadcrumbs, graph, pageMeta } from "@/lib/seo"

type Params = { slug: string }

export const dynamicParams = false

export function generateStaticParams(): Params[] {
  return guides.map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const guide = getGuide((await params).slug)
  return guide ? pageMeta({ title: guide.seoTitle, description: guide.description, path: `/guides/${guide.slug}`, type: "article" }) : {}
}

const formatDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

function GuideBlock({ block }: { block: Guide["sections"][number]["blocks"][number] }) {
  if ("text" in block) return <p>{block.text}</p>
  if ("list" in block) {
    return (
      <ul>
        {block.list.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )
  }
  return (
    <div className="guide-table" tabIndex={0} role="region" aria-label="Comparison table">
      <table>
        <thead>
          <tr>{block.table.head.map((cell, i) => (cell ? <th key={cell} scope="col">{cell}</th> : <td key={i} />))}</tr>
        </thead>
        <tbody>
          {block.table.rows.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {cells.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const guide = getGuide((await params).slug)
  if (!guide) notFound()
  const path = `/guides/${guide.slug}`
  const jsonLd = graph(
    {
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      datePublished: guide.updated,
      dateModified: guide.updated,
      image: `${site.url}/opengraph-image.png`,
      author: { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
      mainEntityOfPage: `${site.url}${path}`,
    },
    breadcrumbs([
      { name: "Guides", path: "/guides" },
      { name: guide.title, path },
    ]),
  )

  return (
    <>
      <script type="application/ld+json">{jsonLd}</script>
      <article className="guide">
        <header>
          <Trail items={[{ label: "Guides", href: "/guides" }]} />
          <h1 className="t2">{guide.title}</h1>
          <p className="guide-date">
            By BRILYX, updated <time dateTime={guide.updated}>{formatDate(guide.updated)}</time>
          </p>
          <p className="big">{guide.answer}</p>
        </header>
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="t3">{section.heading}</h2>
            {section.blocks.map((block, i) => (
              <GuideBlock key={i} block={block} />
            ))}
          </section>
        ))}
        {guide.sources ? (
          <section>
            <h2 className="t4">Sources</h2>
            <ul>
              {guide.sources.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noopener noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
      <Related services={guide.services} />
    </>
  )
}
