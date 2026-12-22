import type { Metadata } from "next"
import { ContactForm } from "@/components/sections/ContactForm"
import { site } from "@/content/site"

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project with BRILYX. Tell us what takes too long today or what you want to build.",
  alternates: { canonical: "/contact" },
}

export default function ContactPage() {
  return (
    <section className="hero contact" data-hour="5.667" data-look="horizon">
      <div className="wrap">
        <div>
          <h1 className="t1" data-lines>
            Tell us what you need
          </h1>
          <p className="lede">A few sentences are enough. We&rsquo;ll reply with questions, an honest opinion and a next step.</p>
          <dl className="contact-ways">
            <div>
              <dt>WhatsApp</dt>
              <dd>
                <a href={site.whatsapp.href} target="_blank" rel="noopener noreferrer">
                  {site.whatsapp.display}
                </a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
          </dl>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
