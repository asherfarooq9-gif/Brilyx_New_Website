import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { SCENES } from "@/components/stage/scenes"
import { SERVICE_OPTIONS } from "@/lib/service-options"
import { builds, projects } from "./projects"
import { guides } from "./guides"
import { serviceSeo } from "./service-seo"
import { services } from "./services"

describe("content integrity", () => {
  const slugs = services.map((service) => service.slug)

  it("has unique service, project and build identifiers", () => {
    for (const list of [slugs, projects.map((item) => item.slug), builds.map((item) => item.repo)]) {
      expect(new Set<string>(list).size).toBe(list.length)
    }
  })

  it("keeps the original service addresses alive", () => {
    expect(slugs).toEqual(expect.arrayContaining(["website-development", "app-development", "ai-automation", "chatbot-integration"]))
  })

  it("has the twelve services the homepage promises, each with its own demo", () => {
    expect(services).toHaveLength(12)
    expect(new Set(services.map((service) => service.demo)).size).toBe(12)
  })

  it("gives every AI service at least one reference build, except chat", () => {
    const covered = new Set<string>(builds.map((build) => build.service))
    const missing = services.filter((service) => service.group === "ai" && !covered.has(service.slug)).map((service) => service.slug)
    expect(missing).toEqual(["chatbot-integration"])
  })

  it("points every project at an image that exists", () => {
    for (const project of projects) expect(existsSync(path.join(process.cwd(), "public", project.image.src))).toBe(true)
  })

  it("offers every service in the contact form", () => {
    expect(SERVICE_OPTIONS.map((option) => option.value)).toEqual([...slugs, "not-sure"])
  })

  it("keeps titles and descriptions short enough for search results", () => {
    const pages = [...Object.values(serviceSeo).map(({ title, description }) => ({ title, description })), ...guides.map((guide) => ({ title: guide.seoTitle, description: guide.description }))]
    for (const page of pages) {
      expect(page.title.length, page.title).toBeLessThanOrEqual(51)
      expect(page.description.length, page.description).toBeGreaterThanOrEqual(110)
      expect(page.description.length, page.description).toBeLessThanOrEqual(160)
    }
    expect(new Set(pages.map((page) => page.title)).size).toBe(pages.length)
    expect(new Set(pages.map((page) => page.description)).size).toBe(pages.length)
  })

  it("has pictures and films for every chrome scene", () => {
    for (const name of Object.keys(SCENES)) {
      for (const file of [`${name}-wide.webp`, `${name}-tall.webp`, `${name}.mp4`]) expect(existsSync(path.join(process.cwd(), "public/stage", file)), file).toBe(true)
    }
  })
})
