import type { Metadata } from "next"
import { Faq } from "@/components/sections/Faq"
import { PageHero } from "@/components/sections/PageHero"
import { ServiceIndex } from "@/components/sections/ServiceIndex"

export const metadata: Metadata = {
  title: "Services",
  description: "Custom RAG knowledge agents, support agents, voice agents, document extraction, automation, forecasting, custom models, websites and apps.",
  alternates: { canonical: "/services" },
}

export default function ServicesPage() {
  return (
    <>
      <PageHero hours="9 9.6"
        object="links"
        wide={["Pick a job.", "We’ll build for it."]} narrow={["Pick a job.", "We’ll build", "for it."]} lead="AI systems, websites and apps. Every page has a demo you can try." />
      <section className="sec" data-hour="11 13.5" aria-label="All services">
        <div className="wrap">
          <ServiceIndex />
        </div>
      </section>
      <Faq />
    </>
  )
}
