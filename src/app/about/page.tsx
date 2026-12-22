import type { Metadata } from "next"
import { PageHero } from "@/components/sections/PageHero"
import { Process } from "@/components/sections/Process"
import { principles } from "@/content/approach"

export const metadata: Metadata = {
  title: "About",
  description: "BRILYX is a small engineering studio in Rawalpindi, Pakistan, building AI agents, automation, websites and apps.",
  alternates: { canonical: "/about" },
}

export default function AboutPage() {
  return (
    <>
      <PageHero hours="7.4 8"
        object="logo"
        wide={["A small studio", "for useful software."]} narrow={["A small studio", "for useful", "software."]} lead="We design, write and test the whole thing ourselves, from the first screen to the model behind it." />
      <section className="sec" data-hour="10.4 11.4" aria-labelledby="belief-title">
        <div className="wrap split">
          <h2 id="belief-title" className="t2" data-lines>
            Impressive demos are easy. Dependable systems are the job.
          </h2>
          <div className="big">
            <p>AI can now read a contract, take a call or draft a refund. The hard part is making it behave on a busy Monday, with messy files and impatient customers.</p>
            <p>So we spend our time on the parts people rarely see: sources, permissions, tests and the moment a person needs to step in.</p>
          </div>
        </div>
      </section>
      <section className="sec" data-hour="12 15" aria-labelledby="principles-title">
        <div className="wrap split">
          <h2 id="principles-title" className="t2" data-lines>
            What we hold to
          </h2>
          <dl className="caps caps-one" data-cascade>
            {principles.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Process />
    </>
  )
}
