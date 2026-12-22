import Link from "next/link"
import { PageHero } from "@/components/sections/PageHero"

export default function NotFound() {
  return (
    <PageHero hours="25" wide={["This page", "sailed away."]} narrow={["This page", "sailed", "away."]} lead="It may have moved when we rebuilt the site.">
      <div className="actions">
        <Link href="/" className="btn">
          Go to the homepage
        </Link>
        <Link href="/services" className="btn btn-quiet">
          See services
        </Link>
      </div>
    </PageHero>
  )
}
