import Link from "next/link"
import { Wordmark } from "@/components/ui/Logo"
import { services } from "@/content/services"
import { site } from "@/content/site"

const GREETING = "Hello BRILYX, I'd like to discuss a project."

export function Footer() {
  return (
    <footer className="foot" data-over="blue">
      <div className="wrap">
        <div className="foot-cta">
          <h2 className="d1" data-lines>
            Which job does nobody want to do twice?
          </h2>
          <p className="lede">Tell us about it. We&rsquo;ll say whether AI, a simple automation or nothing at all is the right fix.</p>
          <div className="actions">
            <Link href="/contact" className="btn btn-signal">
              Start a project
            </Link>
            <a href={`${site.whatsapp.href}?text=${encodeURIComponent(GREETING)}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Message us on WhatsApp
            </a>
          </div>
        </div>

        <div className="foot-links">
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
      </div>
      <div className="foot-word">
        <div data-rise>
          <Wordmark accent="var(--signal)" />
        </div>
      </div>
    </footer>
  )
}
