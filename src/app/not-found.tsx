import Link from "next/link"
import { PageHero } from "@/components/sections/PageHero"

export default function NotFound() {
  return (
    <PageHero title="This page isn't here." lead="It may have moved when we rebuilt the site.">
      <div className="actions">
        <Link href="/" className="pill">
          Go to the homepage
        </Link>
        <Link href="/services" className="more">
          See services
        </Link>
      </div>
    </PageHero>
  )
}
