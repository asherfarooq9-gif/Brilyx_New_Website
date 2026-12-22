import Link from "next/link"
import { PageHero } from "@/components/sections/PageHero"
import { Process } from "@/components/sections/Process"
import { Questions } from "@/components/sections/Questions"
import { Related } from "@/components/sections/Related"
import { WorkCards } from "@/components/sections/WorkCards"
import { MetalButton } from "@/components/ui/MetalButton"
import { site } from "@/content/site"
import { ORGANIZATION_ID, breadcrumbs, graph, pageMeta } from "@/lib/seo"

const PATH = "/software-house-rawalpindi-islamabad"
const DESCRIPTION = "BRILYX is a software house in Rawalpindi serving Islamabad and all of Pakistan. Websites, mobile apps, WhatsApp chatbots and AI automation."

export const metadata = pageMeta({ title: "Software House in Rawalpindi & Islamabad", description: DESCRIPTION, path: PATH })

const REASONS = [
  { title: "You talk to the people who build it", body: "We're a small studio. The person who answers your WhatsApp message is close to the code, so nothing gets lost between sales and engineering." },
  { title: "Websites and AI under one roof", body: "Your website, the chatbot on it and the automation behind it come from one team. They're designed to work together from the start." },
  { title: "Made for how people here write", body: "Customers in the twin cities mix English, Urdu and Roman Urdu. We test chatbots and forms with messages like that, not only with textbook English." },
]

const QUESTIONS = [
  { q: "What does a software house do?", a: "It designs, builds and looks after software for other companies: websites, mobile apps, internal tools and, increasingly, AI assistants and automation. You bring the problem, and the software house brings the design, code and testing." },
  { q: "Do you work with companies outside Rawalpindi and Islamabad?", a: "Yes. We work with companies across Pakistan and abroad. Most projects run well over WhatsApp, video calls and a shared test link." },
  { q: "How much does a website or app cost?", a: "It depends on the number of screens, whether you take payments, and what it must connect to. Send us a short description and you'll get a written scope and price before any work starts." },
  { q: "Who owns the code when it's finished?", a: "You do. We hand over the code, the documentation and the accounts, so you can move to another team whenever you like." },
]

export default function LocalPage() {
  const jsonLd = graph(
    { "@type": "Service", name: "Software development in Rawalpindi and Islamabad", description: DESCRIPTION, provider: { "@id": ORGANIZATION_ID }, areaServed: ["Rawalpindi", "Islamabad", "Pakistan"], url: `${site.url}${PATH}` },
    breadcrumbs([{ name: "Software house in Rawalpindi and Islamabad", path: PATH }]),
  )
  return (
    <>
      <script type="application/ld+json">{jsonLd}</script>
      <PageHero kicker="Software house in Rawalpindi and Islamabad" title="Built down the road. Good enough for anywhere." lead="Websites, mobile apps, chatbots and AI automation for companies in the twin cities and beyond.">
        <div className="actions">
          <MetalButton href="/contact">Start a project</MetalButton>
          <a href={site.whatsapp.href} target="_blank" rel="noopener noreferrer" className="more">
            WhatsApp {site.whatsapp.display}
          </a>
        </div>
      </PageHero>

      <section className="sec grey" aria-labelledby="why-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="why-title" className="t2" data-fade>
              Why a local team helps.
            </h2>
          </div>
          <dl className="caps">
            {REASONS.map((reason) => (
              <div key={reason.title} data-fade>
                <dt className="t4">{reason.title}</dt>
                <dd>{reason.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="sec" aria-labelledby="local-work-title">
        <div className="wrap sec-head">
          <h2 id="local-work-title" className="t2" data-fade>
            Websites and apps we&rsquo;ve made.
          </h2>
          <p data-fade>
            One of them, <Link href="/work/smartride" className="inline-link">SmartRide</Link>, is a medical transport app being built for Islamabad and Rawalpindi.
          </p>
        </div>
        <WorkCards />
      </section>

      <Process />
      <Questions title="Before you call." items={QUESTIONS} isGrey />
      <Related services={["website-development", "app-development", "chatbot-integration", "ai-automation"]} />
    </>
  )
}
