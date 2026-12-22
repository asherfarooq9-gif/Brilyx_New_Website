import type { Metadata } from "next"
import { ContactForm } from "@/components/sections/ContactForm"
import { PageHero } from "@/components/sections/PageHero"
import { site } from "@/content/site"

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project with BRILYX. Tell us what takes too long today or what you want to build.",
  alternates: { canonical: "/contact" },
}

export default function ContactPage() {
  return (
    <div className="contact">
      <PageHero title="Let's talk." lead="A few sentences are enough. We'll reply with questions, an honest opinion and a next step." />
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
