import type { ReactNode, Ref } from "react"

type DemoFrameProps = {
  label: string
  note?: string
  onReplay?: () => void
  frameRef?: Ref<HTMLDivElement>
  children: ReactNode
}

export function DemoFrame({ label, note = "Sample data", onReplay, frameRef, children }: DemoFrameProps) {
  return (
    <div ref={frameRef} className="demo" role="group" aria-label={`${label} demo`}>
      <div className="demo-bar">
        <strong>{label}</strong>
        <span>{note}</span>
        {onReplay ? (
          <button type="button" onClick={onReplay}>
            Replay
          </button>
        ) : null}
      </div>
      <div className="demo-body">{children}</div>
    </div>
  )
}
