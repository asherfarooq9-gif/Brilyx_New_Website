import { GITHUB, type Build } from "@/content/projects"

export function BuildList({ items }: { items: readonly Build[] }) {
  return (
    <ul className="builds" data-cascade>
      {items.map((build) => (
        <li key={build.repo}>
          <a href={`${GITHUB}/${build.repo}`} target="_blank" rel="noopener noreferrer">
            <span className="build-name">{build.name}</span>
            <span className="build-text">{build.summary}</span>
            <span className="build-flow" aria-label={`Steps: ${build.steps.join(", ")}`}>
              {build.steps.map((step) => (
                <span key={step}>{step}</span>
              ))}
            </span>
            <span className="build-link">Read the code</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
