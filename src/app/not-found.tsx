import Link from "next/link"
import { PageHero } from "@/components/sections/PageHero"

export default function NotFound() {
  return (
    <PageHero title="We couldn't find that page" lead="It may have moved when we rebuilt the site.">
      <div className="actions">
        <Link href="/" className="btn btn-signal">
          Go to the homepage
        </Link>
        <Link href="/services" className="btn btn-ghost">
          See services
        </Link>
      </div>
    </PageHero>
  )
}
