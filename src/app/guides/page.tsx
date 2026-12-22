import Link from "next/link"
import { PageHero } from "@/components/sections/PageHero"
import { guides } from "@/content/guides"
import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "AI Guides for Business Owners",
  description: "Plain guides to AI for business: agents, chatbots and automation compared, RAG explained, WhatsApp chatbot costs and how to choose a developer.",
  path: "/guides",
})

export default function GuidesPage() {
  return (
    <>
      <PageHero kicker="AI guides for business owners" title="Know before you buy." lead="Short, plain answers to what people ask us first." />
      <section className="sec sec-first" aria-label="All guides">
        <div className="wrap">
          <ul className="related related-wide">
            {guides.map((guide) => (
              <li key={guide.slug} data-fade>
                <Link href={`/guides/${guide.slug}`}>
                  <h2 className="t3">{guide.title}</h2>
                  <span>{guide.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
