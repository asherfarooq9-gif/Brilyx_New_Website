import type { ReactNode } from "react"
import { PageMotion } from "@/components/motion/PageMotion"
import { Tilt } from "@/components/motion/Tilt"

// A template (unlike a layout) remounts on every navigation, which restarts the page's motion.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <>
      <main id="main">{children}</main>
      <PageMotion />
      <Tilt />
    </>
  )
}
