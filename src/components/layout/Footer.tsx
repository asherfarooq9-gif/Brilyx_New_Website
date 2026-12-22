import Link from "next/link"
import { SkyTitle } from "@/components/ui/SkyTitle"
import { Wordmark } from "@/components/ui/Logo"
import { services } from "@/content/services"
import { site } from "@/content/site"

const GREETING = "Hello BRILYX, I'd like to discuss a project."

export function Footer() {
  return (
    <footer>
      <section className="chapter foot-cta" data-hour="28.6 29.6" data-look="horizon" data-object="logo" aria-label="Start a project">
        <div className="chapter-stage wrap">
          <SkyTitle wide={["What should", "be done by tomorrow?"]} narrow={["What should", "be done by", "tomorrow?"]} />
          <div className="chapter-foot">
            <p className="lede">Tell us the job. We&rsquo;ll say whether AI, a simple automation or nothing at all is the right fix.</p>
            <div className="actions">
              <Link href="/contact" className="btn">
                Start a project
              </Link>
              <a href={`${site.whatsapp.href}?text=${encodeURIComponent(GREETING)}`} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">
                WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="foot" data-hour="29.6" data-look="sky">
        <div className="wrap foot-links">
          <nav aria-label="Services" className="foot-services">
            {services.map((service) => (
              <Link key={service.slug} href={`/services/${service.slug}`}>
                {service.title}
              </Link>
            ))}
          </nav>
          <nav aria-label="Company">
            {[...site.nav, { label: "Contact", href: "/contact" }].map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.whatsapp.href} target="_blank" rel="noopener noreferrer">
              {site.whatsapp.display}
            </a>
            {site.social.map((item) => (
              <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            ))}
          </div>
        </div>
        <div className="wrap foot-word">
          <Wordmark accent="var(--signal)" />
        </div>
      </div>
    </footer>
  )
}
