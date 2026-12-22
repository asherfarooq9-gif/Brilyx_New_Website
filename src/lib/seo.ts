import type { Metadata } from "next"
import { site } from "@/content/site"

const SHARE_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "BRILYX: Work that runs itself." }

type PageSeo = {
  /** Without the brand, which the layout adds. */
  title: string
  description: string
  path: string
  type?: "website" | "article"
}

/** Title, description, address and share card for one page. Without this, every shared link looks like the homepage. */
export function pageMeta({ title, description, path, type = "website" }: PageSeo): Metadata {
  const shareTitle = title.includes(site.name) ? title : `${title} | ${site.name}`
  return {
    title: title.includes(site.name) ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: site.name, locale: "en_US", title: shareTitle, description, url: path, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [SHARE_IMAGE] },
  }
}

export const ORGANIZATION_ID = `${site.url}/#organization`

export const organization = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: site.name,
  url: site.url,
  email: site.email,
  telephone: site.whatsapp.display,
  description: site.description,
  logo: `${site.url}/images/logos/brilyx-logo.png`,
  sameAs: [...site.social.map((item) => item.href)],
  address: { "@type": "PostalAddress", addressLocality: "Rawalpindi", addressRegion: "Punjab", addressCountry: "PK" },
  contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: site.whatsapp.display, email: site.email, availableLanguage: ["en", "ur"] },
}

export type Crumb = { name: string; path: string }

export const breadcrumbs = (crumbs: readonly Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "" }, ...crumbs].map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: `${site.url}${crumb.path}`,
  })),
})

export const graph = (...items: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replaceAll("<", "\\u003c")
