import { Bento } from "@/components/sections/Bento"
import { Coverflow } from "@/components/sections/Coverflow"
import { Faq } from "@/components/sections/Faq"
import { Highlights } from "@/components/sections/Highlights"
import { Metal } from "@/components/sections/Metal"
import { Process } from "@/components/sections/Process"
import { WorkCards } from "@/components/sections/WorkCards"
import { Stage } from "@/components/stage/Stage"
import { MetalButton } from "@/components/ui/MetalButton"
import { builds } from "@/content/projects"
import { site } from "@/content/site"
import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({ title: "AI Automation Agency & AI Agent Development | BRILYX", description: site.description, path: "/" })

const HERO_SCENES = ["hero"] as const

export default function HomePage() {
  return (
    <>
      <section className="opening dark">
        <Stage scenes={HERO_SCENES} isFirstScreen />
        <div className="wrap center">
          <h1>
            <span className="kicker">AI agents, automation and software</span> <span className="t0 silver">Work that runs itself.</span>
          </h1>
          <p className="lede">An AI automation agency and software house that builds around the way your company works.</p>
          <div className="actions">
            <MetalButton href="/contact">Start a project</MetalButton>
            <a href="#agents" className="more">
              Try the agents
            </a>
          </div>
        </div>
      </section>

      <Highlights />
      <Metal />

      <section className="sec" aria-labelledby="services-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="services-title" className="t2" data-fade>
              Twelve ways we can help.
            </h2>
          </div>
          <Bento />
        </div>
      </section>

      <section className="sec grey" aria-labelledby="work-title">
        <div className="wrap sec-head">
          <h2 id="work-title" className="t2" data-fade>
            Already out there.
          </h2>
        </div>
        <WorkCards />
      </section>

      <section className="sec dark" aria-labelledby="builds-title">
        <div className="wrap sec-head">
          <h2 id="builds-title" className="t2 silver" data-fade>
            Look inside before you buy.
          </h2>
          <p data-fade>Twenty open-source reference builds on sample data. Read how we work, line by line.</p>
        </div>
        <Coverflow items={builds} />
      </section>

      <Process />
      <Faq />
    </>
  )
}
