import Image from "next/image"
import type { CSSProperties } from "react"
import { projects } from "@/content/projects"
import type { DemoKey } from "@/content/services"

const vars = (values: Record<`--${string}`, number | string>) => values as CSSProperties
const VOICE = Array.from({ length: 25 }, (_, i) => 0.18 + Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.23)) * 0.82)
const COLUMNS = [0.42, 0.66, 0.5, 0.86, 1]

/** Small, quiet pictures for the service tiles. They are decoration, so the tile's text says everything. */
export function TileArt({ name }: { name: DemoKey }) {
  switch (name) {
    case "knowledge":
      return (
        <div className="art art-pages" aria-hidden>
          {[0, 1, 2].map((page) => (
            <div key={page} style={vars({ "--n": page })}>
              {[86, 94, 70, 90, 96, 62, 88].map((width, line) => (
                <i key={line} data-lit={page === 0 && (line === 3 || line === 4)} style={{ width: `${width}%` }} />
              ))}
            </div>
          ))}
        </div>
      )
    case "voice":
      return (
        <div className="art art-voice" aria-hidden>
          {VOICE.map((height, i) => (
            <i key={i} style={vars({ "--h": height, "--n": i })} />
          ))}
        </div>
      )
    case "support":
      return (
        <div className="art art-switch" aria-hidden>
          <span>Refund Rs 6,400</span>
          <i />
        </div>
      )
    case "documents":
      return (
        <div className="art art-scan" aria-hidden>
          {[["Cable", "3,600"], ["Board", "9,000"], ["Delivery", "2,150"], ["Total", "14,750"]].map(([label, value]) => (
            <p key={label}>
              <span>{label}</span>
              <span>{value}</span>
            </p>
          ))}
        </div>
      )
    case "data":
      return (
        <div className="art art-bars" aria-hidden>
          {COLUMNS.map((height, i) => (
            <i key={i} style={vars({ "--h": height, "--n": i })} />
          ))}
        </div>
      )
    case "automation":
      return (
        <svg className="art art-flow" viewBox="0 0 300 150" aria-hidden>
          <path d="M30 75H110C140 75 140 30 170 30H270M110 75H270M110 75C140 75 140 120 170 120H270" />
          <path className="pulse" pathLength={1} d="M30 75H110C140 75 140 30 170 30H270" />
          <path className="pulse" pathLength={1} d="M30 75H270" />
          <path className="pulse" pathLength={1} d="M30 75H110C140 75 140 120 170 120H270" />
          {[[30, 75], [110, 75], [270, 30], [270, 75], [270, 120]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="13" />
          ))}
        </svg>
      )
    case "chat":
      return (
        <div className="art art-chat" aria-hidden>
          <span>Sunday ko open hain?</span>
          <span>Ji, 11 se 6 baje tak.</span>
          <span>Great, book me in.</span>
        </div>
      )
    case "forecast":
      return (
        <svg className="art art-line" viewBox="0 0 300 150" aria-hidden>
          <path className="fan" d="M190 72C220 52 250 34 292 14V96C255 92 222 84 190 72Z" />
          <path pathLength={1} d="M8 118C30 96 42 122 64 104S98 66 118 86 150 112 190 72" />
          <path className="next-line" d="M190 72C222 64 252 58 292 50" />
        </svg>
      )
    case "tuning":
      return (
        <div className="art art-letters" aria-hidden>
          <span>A</span>
          <span lang="ur">ا</span>
          <span>a</span>
          <span lang="ur">ب</span>
        </div>
      )
    case "guard":
      return (
        <div className="art art-redact" aria-hidden>
          <p>
            Call me on <mark>0300 1234567</mark>
          </p>
          <p>
            or write to <mark>sana@example.com</mark>
          </p>
        </div>
      )
    case "web":
      return (
        <div className="art art-web" aria-hidden>
          {projects.slice(0, 3).map((project, i) => (
            <Image key={project.slug} src={project.image.src} alt="" width={project.image.width} height={project.image.height} sizes="(min-width: 900px) 40vw, 90vw" style={vars({ "--n": i })} />
          ))}
        </div>
      )
    case "app":
      return (
        <div className="art art-phone" aria-hidden>
          <svg viewBox="0 0 200 260">
            <path className="roads" d="M-5 60H205M-5 150H205M50-5V265M145-5V265M-5 235 205 190" />
            <path className="trip" pathLength={1} d="M50 235V150H145V60" />
            <circle cx="145" cy="60" r="8" />
          </svg>
          <p>
            <strong>6 min away</strong>
            <span>Meet at the main gate</span>
          </p>
        </div>
      )
  }
}
