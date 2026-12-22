"use client"

import { useEffect, useState } from "react"

let hasLoadedOnce = false

/** The logo's triangle sweeps across when moving between pages. It never delays the first load. */
export function Curtain() {
  const [isNavigation] = useState(() => hasLoadedOnce)
  useEffect(() => {
    hasLoadedOnce = true
  }, [])
  return isNavigation ? <div className="curtain" aria-hidden /> : null
}
