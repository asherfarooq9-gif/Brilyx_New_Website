"use client"

import { useState } from "react"
import Image from "next/image"
import { projects } from "@/content/projects"

const SITES = projects.filter((project) => project.service === "website-development")

export function WebDemo() {
  const [selected, setSelected] = useState(0)
  return (
    <div className="wd" role="group" aria-label="Websites we have built">
      <div className="wd-window">
        {SITES.map((site, index) => (
          <Image key={site.slug} src={site.image.src} alt={site.image.alt} width={site.image.width} height={site.image.height} sizes="(min-width: 900px) 60vw, 95vw" data-on={index === selected} aria-hidden={index !== selected} />
        ))}
      </div>
      <div className="chips">
        {SITES.map((site, index) => (
          <button key={site.slug} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
            {site.name}
          </button>
        ))}
      </div>
    </div>
  )
}
