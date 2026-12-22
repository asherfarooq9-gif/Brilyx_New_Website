import Link from "next/link"
import { services, type Service } from "@/content/services"

const GROUPS = [
  { key: "ai", title: "AI systems" },
  { key: "build", title: "Websites and apps" },
] as const satisfies readonly { key: Service["group"]; title: string }[]

export function ServiceIndex() {
  return (
    <div className="index">
      {GROUPS.map((group) => (
        <div key={group.key}>
          <h3 className="index-group">{group.title}</h3>
          <ul>
            {services
              .filter((service) => service.group === group.key)
              .map((service) => (
                <li key={service.slug}>
                  <Link href={`/services/${service.slug}`} className="index-row">
                    <span className="index-title">{service.title}</span>
                    <span className="index-text">{service.summary}</span>
                    <i className="tri" aria-hidden />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
