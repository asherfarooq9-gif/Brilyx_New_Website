export type RedactedPart = { text: string; kind: string | null }

// Order matters: longer, more specific numbers are matched before phone numbers.
const RULES = [
  { kind: "Email", source: String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+` },
  { kind: "ID number", source: String.raw`\b\d{5}-\d{7}-\d\b` },
  { kind: "Card", source: String.raw`\b(?:\d{4}[ -]?){3}\d{4}\b` },
  { kind: "Phone", source: String.raw`(?<!\w)\+?\d(?:[ -]?\d){9,12}\b` },
] as const

const PATTERN = new RegExp(RULES.map((rule) => `(${rule.source})`).join("|"), "g")

/** Splits text into plain and redacted parts. Pattern-based: a teaching example, not a privacy product. */
export function redact(text: string): RedactedPart[] {
  const parts: RedactedPart[] = []
  let cursor = 0
  for (const match of text.matchAll(PATTERN)) {
    if (match.index > cursor) parts.push({ text: text.slice(cursor, match.index), kind: null })
    const rule = RULES[match.slice(1).findIndex((group) => group !== undefined)]
    parts.push({ text: match[0], kind: rule.kind })
    cursor = match.index + match[0].length
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), kind: null })
  return parts
}
