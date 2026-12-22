import type { Metadata } from "next"
import { BuildList } from "@/components/sections/BuildList"
import { PageHero } from "@/components/sections/PageHero"
import { WorkGallery } from "@/components/sections/WorkGallery"
import { builds } from "@/content/projects"

export const metadata: Metadata = {
  title: "Work",
  description: "Websites and apps by BRILYX, plus open-source reference builds for RAG, support, voice, document and forecasting systems.",
  alternates: { canonical: "/work" },
}

export default function WorkPage() {
  return (
    <>
      <PageHero hours="18.4 19"
        object="logo"
        wide={["Things we", "have built."]} narrow={["Things", "we have", "built."]} lead="Websites and apps first, then the AI systems you can open up and read." />
      <section className="sec-work" data-hour="20 21.4" data-look="horizon" aria-label="Websites and apps">
        <WorkGallery />
      </section>
      <section id="builds" className="sec" data-hour="23 26" aria-labelledby="builds-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="builds-title" className="t2" data-lines>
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
