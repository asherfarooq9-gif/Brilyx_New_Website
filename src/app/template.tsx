import type { ReactNode } from "react"
import { Curtain } from "@/components/motion/Curtain"
import { PageMotion } from "@/components/motion/PageMotion"

// A template (unlike a layout) remounts on every navigation, which restarts the page's motion.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <>
      <Curtain />
      <main id="main">{children}</main>
      <PageMotion />
    </>
  )
}
