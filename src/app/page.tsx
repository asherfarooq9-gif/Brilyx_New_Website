import type { Metadata } from "next"
import Link from "next/link"
import { AgentLab } from "@/components/sections/AgentLab"
import { BuildList } from "@/components/sections/BuildList"
import { Faq } from "@/components/sections/Faq"
import { Process } from "@/components/sections/Process"
import { ServiceIndex } from "@/components/sections/ServiceIndex"
import { WorkStack } from "@/components/sections/WorkStack"
import { Story } from "@/components/story/Story"
import { builds } from "@/content/projects"

export const metadata: Metadata = { alternates: { canonical: "/" } }

const HOME_BUILDS = 6

export default function HomePage() {
  return (
    <>
      <Story />
      <AgentLab />
      <section className="sec" aria-labelledby="services-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="services-title" className="d2" data-lines>
              Twelve things we can build for you
            </h2>
          </div>
          <ServiceIndex />
        </div>
      </section>
      <section className="sec sec-tight" aria-labelledby="work-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="work-title" className="d2" data-lines>
              Out in the world
            </h2>
          </div>
          <WorkStack />
        </div>
      </section>
      <section className="sec sec-navy" data-over="navy" aria-labelledby="builds-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="builds-title" className="d2" data-lines>
              Read our code before you hire us
            </h2>
            <p>Open-source reference builds, covering the AI systems we offer. They run on sample data, so anyone can inspect them.</p>
          </div>
          <BuildList items={builds.slice(0, HOME_BUILDS)} />
          <Link href="/work#builds" className="btn btn-ghost">
            See all {builds.length} builds
          </Link>
        </div>
      </section>
      <Process />
      <Faq />
    </>
  )
}
