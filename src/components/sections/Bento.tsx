"use client"

import Link from "next/link"
import { followPointer } from "@/components/ui/MetalButton"
import { services, type ServiceSlug } from "@/content/services"
import { TileArt } from "./TileArt"

type Tile = { slug: ServiceSlug; span: 2 | 3; isDark?: boolean }

const TILES: readonly Tile[] = [
  { slug: "rag-knowledge-agents", span: 3 },
  { slug: "voice-ai-agents", span: 3, isDark: true },
  { slug: "ai-support-agents", span: 2 },
  { slug: "document-ai", span: 2 },
  { slug: "data-analyst-agents", span: 2 },
  { slug: "website-development", span: 3, isDark: true },
  { slug: "app-development", span: 3 },
  { slug: "ai-automation", span: 2 },
  { slug: "chatbot-integration", span: 2 },
  { slug: "forecasting-recommendations", span: 2 },
  { slug: "custom-ai-models", span: 3 },
  { slug: "ai-safety-operations", span: 3, isDark: true },
]

export function Bento({ hasSummary = false }: { hasSummary?: boolean }) {
  return (
    <ul className="bento">
      {TILES.map((tile) => {
        const service = services.find((item) => item.slug === tile.slug)
        if (!service) return null
        return (
          <li key={tile.slug} data-span={tile.span} data-fade>
            <Link href={`/services/${tile.slug}`} className="tile" data-dark={tile.isDark} onPointerMove={followPointer}>
              <span className="tile-copy">
                <strong className="t4">{service.title}</strong>
                <span>{hasSummary ? service.summary : service.tagline}</span>
              </span>
              <TileArt name={service.demo} />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
