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
      <PageHero title="AI systems, websites and apps" lead="Pick the job you want done. Every page has a demo you can try and shows how the system works inside." />
      <section className="sec" aria-label="All services">
        <div className="wrap">
          <ServiceIndex />
        </div>
      </section>
      <Faq />
    </>
  )
}
