import { mark, word } from "./logo-paths"

type MarkProps = { className?: string; body?: string; accent?: string }

export function Mark({ className, body = "currentColor", accent = "var(--logo-accent)" }: MarkProps) {
  return (
    <svg viewBox={mark.viewBox} className={className} aria-hidden="true">
      <path d={mark.body} fill={body} fillRule="evenodd" />
      <path d={mark.accent} fill={accent} />
    </svg>
  )
}

export function Wordmark({ className, accent = "var(--logo-accent)" }: { className?: string; accent?: string }) {
  return (
    <svg viewBox={word.viewBox} className={className} aria-hidden="true">
      <path d={word.body} fill="currentColor" fillRule="evenodd" />
      <path d={word.accent} fill={accent} />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="logo">
      <Mark className="logo-mark" />
      <Wordmark className="logo-word" />
    </span>
  )
}
