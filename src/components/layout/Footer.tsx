import Link from "next/link"
import { Stage } from "@/components/stage/Stage"
import { MetalButton } from "@/components/ui/MetalButton"
import { services } from "@/content/services"
import { site } from "@/content/site"

const GREETING = "Hello BRILYX, I'd like to discuss a project."
const CLOSING_SCENES = ["close"] as const

export function Footer() {
  return (
    <footer>
      <section className="cta dark" aria-labelledby="cta-title">
        <Stage scenes={CLOSING_SCENES} />
        <div className="wrap center">
          <h2 id="cta-title" className="t1 silver" data-fade>
            What should run itself next?
          </h2>
          <p className="lede" data-fade>
            Tell us the job. We&rsquo;ll say whether AI, a simple automation or nothing at all is the right fix.
          </p>
          <div className="actions" data-fade>
            <MetalButton href="/contact">Start a project</MetalButton>
            <a href={`${site.whatsapp.href}?text=${encodeURIComponent(GREETING)}`} target="_blank" rel="noopener noreferrer" className="more">
              Message us on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <div className="foot">
        <div className="wrap foot-links">
          <nav aria-labelledby="foot-services">
            <h2 id="foot-services">Services</h2>
            <div>
              {services.map((service) => (
                <Link key={service.slug} href={`/services/${service.slug}`}>
                  {service.title}
                </Link>
              ))}
            </div>
          </nav>
          <nav aria-labelledby="foot-company">
            <h2 id="foot-company">BRILYX</h2>
            {[...site.nav, { label: "Contact", href: "/contact" }, { label: "Software house in Rawalpindi and Islamabad", href: "/software-house-rawalpindi-islamabad" }].map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div>
            <h2>Talk to us</h2>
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
    </footer>
  )
}
