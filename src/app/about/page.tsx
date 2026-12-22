import { PageHero } from "@/components/sections/PageHero"
import { Process } from "@/components/sections/Process"
import { principles } from "@/content/approach"
import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "About Our AI & Software Studio",
  description: "BRILYX is a small AI and software studio in Rawalpindi, Pakistan. We design, write and test AI agents, automation, websites and apps ourselves.",
  path: "/about",
})

export default function AboutPage() {
  return (
    <>
      <PageHero kicker="AI and software studio in Rawalpindi, Pakistan" title="A small studio for useful software." lead="We design, write and test the whole thing ourselves, from the first screen to the model behind it." />
      <section className="sec grey" aria-labelledby="belief-title">
        <div className="wrap narrow">
          <h2 id="belief-title" className="t2" data-fade>
            Demos are easy. Dependable is the job.
          </h2>
          <div className="big" data-fade>
            <p>AI can now read a contract, take a call or draft a refund. The hard part is making it behave on a busy Monday, with messy files and impatient customers.</p>
            <p>So we spend our time on the parts people rarely see: sources, permissions, tests and the moment a person needs to step in.</p>
          </div>
        </div>
      </section>
      <section className="sec" aria-labelledby="principles-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="principles-title" className="t2" data-fade>
              What we hold to.
            </h2>
          </div>
          <dl className="caps">
            {principles.map((item) => (
              <div key={item.title} data-fade>
                <dt className="t4">{item.title}</dt>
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
