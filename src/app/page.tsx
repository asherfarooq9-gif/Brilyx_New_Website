import type { Metadata } from "next"
import Link from "next/link"
import { AgentLab } from "@/components/sections/AgentLab"
import { BuildList } from "@/components/sections/BuildList"
import { Chapter } from "@/components/sections/Chapter"
import { Constellation } from "@/components/sections/Constellation"
import { Faq } from "@/components/sections/Faq"
import { Process } from "@/components/sections/Process"
import { WorkGallery } from "@/components/sections/WorkGallery"
import { SkyTitle } from "@/components/ui/SkyTitle"
import { builds } from "@/content/projects"

export const metadata: Metadata = { alternates: { canonical: "/" } }

const HOME_BUILDS = 5

export default function HomePage() {
  return (
    <>
      <section className="chapter chapter-first" data-hour="5.667 5.8" data-look="horizon" data-object="logo">
        <div className="chapter-stage wrap">
          <SkyTitle as="h1" wide={["It’s 5:40 am.", "The work is done."]} narrow={["It’s 5:40 am.", "The work", "is done."]} />
          <div className="chapter-foot">
            <p className="lede">BRILYX builds AI agents, automation, websites and apps that keep your company moving around the clock.</p>
            <div className="actions">
              <Link href="/contact" className="btn">
                Start a project
              </Link>
              <a href="#agents" className="btn btn-quiet">
                Try an agent
              </a>
            </div>
          </div>
        </div>
      </section>

      <Chapter
        hours="7.6 8.6"
        object="pages"
        wide={["The post", "reads itself."]}
        narrow={["The post", "reads", "itself."]}
        body="Contracts, invoices, manuals and policies. An agent finds the right line, checks it and shows you where it came from."
        links={[
          { label: "Knowledge agents", href: "/services/rag-knowledge-agents" },
          { label: "Document extraction", href: "/services/document-ai" },
        ]}
      />
      <Chapter
        hours="11.6 13"
        object="voice"
        wide={["Lunch rush.", "No one on hold."]}
        narrow={["Lunch rush.", "No one", "on hold."]}
        body="On the phone, on WhatsApp, on your website. Your customers get an answer in your tone, or a person when they need one."
        links={[
          { label: "Voice agents", href: "/services/voice-ai-agents" },
          { label: "Chatbots", href: "/services/chatbot-integration" },
        ]}
      />
      <Chapter
        hours="16 16.8"
        object="links"
        wide={["Follow-ups", "send themselves."]}
        narrow={["Follow-ups", "send", "themselves."]}
        body="Bookings made, tickets routed, refunds drafted. Every tool stays connected, and you approve anything that matters."
        links={[
          { label: "Support agents", href: "/services/ai-support-agents" },
          { label: "Workflow automation", href: "/services/ai-automation" },
        ]}
      />

      <AgentLab />

      <section data-hour="20 21.4" data-look="horizon" aria-labelledby="work-title" className="sec-work">
        <div className="wrap sec-head">
          <h2 id="work-title" className="t2" data-lines>
            Open late: websites and apps
          </h2>
        </div>
        <WorkGallery />
      </section>

      <section className="sec" data-hour="22.6 24" aria-labelledby="services-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="services-title" className="t2" data-lines>
              Twelve services, awake all night
            </h2>
          </div>
          <Constellation />
        </div>
      </section>

      <section className="sec" data-hour="24.6 25.6" aria-labelledby="builds-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="builds-title" className="t2" data-lines>
              Read our code before you hire us
            </h2>
            <p>Open-source reference builds on sample data. Anyone can open them up and see how we work.</p>
          </div>
          <BuildList items={builds.slice(0, HOME_BUILDS)} />
          <Link href="/work#builds" className="btn btn-quiet">
            See all {builds.length} builds
          </Link>
        </div>
      </section>

      <Process />
      <Faq />
    </>
  )
}
