import type { Metadata } from "next"
import { BuildList } from "@/components/sections/BuildList"
import { PageHero } from "@/components/sections/PageHero"
import { WorkStack } from "@/components/sections/WorkStack"
import { builds } from "@/content/projects"

export const metadata: Metadata = {
  title: "Work",
  description: "Websites and apps by BRILYX, plus open-source reference builds for RAG, support, voice, document and forecasting systems.",
  alternates: { canonical: "/work" },
}

export default function WorkPage() {
  return (
    <>
      <PageHero title="Things we've built" lead="Websites and apps first, then the AI systems you can open up and read." />
      <section className="sec sec-tight" aria-label="Websites and apps">
        <div className="wrap">
          <WorkStack />
        </div>
      </section>
      <section id="builds" className="sec sec-navy" data-over="navy" aria-labelledby="builds-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="builds-title" className="d2" data-lines>
              AI reference builds
            </h2>
            <p>Open-source and running on sample data. They are not client deployments. They show how we design, test and document.</p>
          </div>
          <BuildList items={builds} />
        </div>
      </section>
    </>
  )
}
