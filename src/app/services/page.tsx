import { Bento } from "@/components/sections/Bento"
import { Faq } from "@/components/sections/Faq"
import { PageHero } from "@/components/sections/PageHero"
import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "AI Agent, Automation & Software Services",
  description: "Twelve services with live demos: RAG development, AI support and voice agents, document processing, workflow automation, chatbots, websites and apps.",
  path: "/services",
})

export default function ServicesPage() {
  return (
    <>
      <PageHero kicker="AI, automation and software services" title="Pick a job. We'll build for it." lead="AI systems, websites and apps. Every page has a demo you can try." />
      <section className="sec sec-first" aria-label="All services">
        <div className="wrap">
          <Bento hasSummary />
        </div>
      </section>
      <Faq />
    </>
  )
}
