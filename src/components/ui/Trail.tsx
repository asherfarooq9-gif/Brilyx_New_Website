import Link from "next/link"

/** Shows where a page sits, with links back up. */
export function Trail({ items }: { items: readonly { label: string; href: string }[] }) {
  return (
    <nav className="trail" aria-label="Breadcrumb">
      {[{ label: "Home", href: "/" }, ...items].map((item) => (
        <Link key={item.href} href={item.href}>
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
