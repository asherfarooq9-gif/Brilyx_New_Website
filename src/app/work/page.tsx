import type { Metadata } from "next"
import { PageHero } from "@/components/sections/PageHero"
import { WorkCards } from "@/components/sections/WorkCards"
import { GITHUB, builds } from "@/content/projects"

export const metadata: Metadata = {
  title: "Work",
  description: "Websites and apps by BRILYX, plus open-source reference builds for RAG, support, voice, document and forecasting systems.",
  alternates: { canonical: "/work" },
}

export default function WorkPage() {
  return (
    <>
      <PageHero title="Made by BRILYX." lead="Websites and apps first. Then the AI systems you can open up and read." />
      <section className="sec sec-first" aria-label="Websites and apps">
        <WorkCards />
      </section>
      <section id="builds" className="sec dark" aria-labelledby="builds-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="builds-title" className="t2 silver" data-fade>
              Open-source builds.
            </h2>
            <p data-fade>These run on sample data and are not client deployments. They show how we design, test and document.</p>
          </div>
          <ul className="plates">
            {builds.map((build) => (
              <li key={build.repo} data-fade>
                <a href={`${GITHUB}/${build.repo}`} target="_blank" rel="noopener noreferrer">
                  <strong className="t4">{build.name}</strong>
                  <span>{build.summary}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
