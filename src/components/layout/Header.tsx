"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Logo } from "@/components/ui/Logo"
import { site } from "@/content/site"

const LINKS = [...site.nav, { label: "Contact", href: "/contact" }]

export function Header() {
  const pathname = usePathname()
  const menuRef = useRef<HTMLDialogElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const closeMenu = () => menuRef.current?.close()
  const isCurrent = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined)

  // A small light slides under the current link, or the one being pointed at.
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const moveTo = (link: HTMLElement | null) => {
      nav.style.setProperty("--light", link ? "1" : "0")
      if (!link) return
      nav.style.setProperty("--x", `${link.offsetLeft + link.offsetWidth / 2}px`)
    }
    const rest = () => moveTo(nav.querySelector<HTMLElement>("[aria-current]"))
    const onOver = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("a") : null
      if (link) moveTo(link)
    }
    rest()
    nav.addEventListener("pointerover", onOver)
    nav.addEventListener("focusin", onOver)
    nav.addEventListener("pointerleave", rest)
    nav.addEventListener("focusout", rest)
    return () => {
      nav.removeEventListener("pointerover", onOver)
      nav.removeEventListener("focusin", onOver)
      nav.removeEventListener("pointerleave", rest)
      nav.removeEventListener("focusout", rest)
    }
  }, [pathname])

  return (
    <header className="head">
      <div className="head-row">
        <Link href="/" aria-label="BRILYX home">
          <Logo />
        </Link>
        <nav ref={navRef} aria-label="Main" className="head-nav">
          {LINKS.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/contact" className="pill pill-small">
          Start a project
        </Link>
        <button type="button" className="head-menu" aria-haspopup="dialog" aria-label="Open menu" onClick={() => menuRef.current?.showModal()}>
          <i aria-hidden />
          <i aria-hidden />
        </button>
      </div>

      <dialog ref={menuRef} className="menu" aria-label="Menu">
        <div className="head-row">
          <Logo />
          <button type="button" className="menu-close" onClick={closeMenu}>
            Close
          </button>
        </div>
        <nav aria-label="Mobile">
          {LINKS.map((item) => (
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
