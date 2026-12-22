import type { MetadataRoute } from "next"
import { guides } from "@/content/guides"
import { projects } from "@/content/projects"
import { services } from "@/content/services"
import { site } from "@/content/site"

/** Change this when page content really changes. Search engines ignore dates that move on their own. */
const CONTENT_UPDATED = "2026-12-22"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/services", "/work", "/guides", "/about", "/contact", "/software-house-rawalpindi-islamabad", ...services.map((service) => `/services/${service.slug}`)]
  return [
    ...paths.map((path) => ({ url: `${site.url}${path}`, lastModified: CONTENT_UPDATED })),
    ...projects.map((project) => ({ url: `${site.url}/work/${project.slug}`, lastModified: CONTENT_UPDATED, images: [`${site.url}${project.image.src}`] })),
    ...guides.map((guide) => ({ url: `${site.url}/guides/${guide.slug}`, lastModified: guide.updated })),
  ]
}
