type SkyTitleProps = {
  as?: "h1" | "h2"
  /** One entry per line on wide screens. */
  wide: readonly string[]
  /** One entry per line on phones. */
  narrow: readonly string[]
}

/** A heading the 3D scene draws as letters standing in the sea. The real heading stays for readers, search and no-WebGL. */
export function SkyTitle({ as: Tag = "h2", wide, narrow }: SkyTitleProps) {
  return (
    <Tag className="t1 sky-title" data-wide={wide.join("|")} data-narrow={narrow.join("|")}>
      {wide.join(" ")}
    </Tag>
  )
}
