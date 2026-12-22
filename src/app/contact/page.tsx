import { ContactForm } from "@/components/sections/ContactForm"
import { PageHero } from "@/components/sections/PageHero"
import { site } from "@/content/site"
import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Contact Us About Your Project",
  description: "Tell BRILYX what takes too long today or what you want to build. Send the short form, message us on WhatsApp or write an email. Pakistan and worldwide.",
  path: "/contact",
})

export default function ContactPage() {
  return (
    <div className="contact">
      <PageHero kicker="Contact BRILYX" title="Let's talk." lead="A few sentences are enough. We'll reply with questions, an honest opinion and a next step." />
      <section className="sec sec-first" aria-label="Contact form">
        <div className="wrap narrow">
          <ContactForm />
          <p className="contact-ways">
            <a href={site.whatsapp.href} target="_blank" rel="noopener noreferrer">
              WhatsApp {site.whatsapp.display}
            </a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        </div>
      </section>
    </div>
  )
}
