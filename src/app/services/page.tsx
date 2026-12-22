import type { Metadata } from "next"
import { Bento } from "@/components/sections/Bento"
import { Faq } from "@/components/sections/Faq"
import { PageHero } from "@/components/sections/PageHero"

export const metadata: Metadata = {
  title: "Services",
  description: "Custom RAG knowledge agents, support agents, voice agents, document extraction, automation, forecasting, custom models, websites and apps.",
  alternates: { canonical: "/services" },
}

export default function ServicesPage() {
  return (
    <>
      <PageHero title="Pick a job. We'll build for it." lead="AI systems, websites and apps. Every page has a demo you can try." />
      <section className="sec sec-first" aria-label="All services">
        <div className="wrap">
          <Bento hasSummary />
        </div>
      </section>
      <Faq />
    </>
  )
}
