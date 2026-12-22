"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Logo } from "@/components/ui/Logo"
import { site } from "@/content/site"

/** Distance from the top of the window at which the header checks what it is sitting on. */
const PROBE_PX = 36

export function Header() {
  const pathname = usePathname()
  const menuRef = useRef<HTMLDialogElement>(null)
  const [tone, setTone] = useState("clear")

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const areas = Array.from(document.querySelectorAll<HTMLElement>("[data-over]"))
      const under = areas.find((area) => {
        const box = area.getBoundingClientRect()
        return box.top <= PROBE_PX && box.bottom >= PROBE_PX
      })
      setTone(under?.dataset.over ?? "white")
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    request()
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
    }
  }, [pathname])

  const closeMenu = () => menuRef.current?.close()
  const isCurrent = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined)

  return (
    <header className="head" data-tone={tone}>
      <div className="wrap head-row">
        <Link href="/" aria-label="BRILYX home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="head-nav">
          {site.nav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/contact" className="btn btn-signal btn-small head-cta">
          Start a project
        </Link>
        <button type="button" className="head-menu" aria-haspopup="dialog" onClick={() => menuRef.current?.showModal()}>
          Menu
        </button>
      </div>

      <dialog ref={menuRef} className="menu" aria-label="Menu" data-lenis-prevent>
        <div className="menu-top">
          <Logo />
          <button type="button" onClick={closeMenu}>
            Close
          </button>
        </div>
        <nav aria-label="Mobile">
          {[...site.nav, { label: "Contact", href: "/contact" }].map((item) => (
            <Link key={item.href} href={item.href} onClick={closeMenu} aria-current={isCurrent(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <p>
          <a href={site.whatsapp.href}>WhatsApp {site.whatsapp.display}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      </dialog>
    </header>
  )
}
