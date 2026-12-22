"use client"

import { useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Logo } from "@/components/ui/Logo"
import { site } from "@/content/site"

export function Header() {
  const pathname = usePathname()
  const menuRef = useRef<HTMLDialogElement>(null)
  const closeMenu = () => menuRef.current?.close()
  const isCurrent = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined)

  return (
    <header className="head">
      <div className="wrap head-row">
        <Link href="/" aria-label="BRILYX home">
          <Logo />
        </Link>
        <p className="dial" aria-hidden>
          <i />
          <span data-clock>05:40</span>
        </p>
        <nav aria-label="Main" className="head-nav">
          {site.nav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(item.href)}>
              {item.label}
            </Link>
          ))}
          <Link href="/contact" className="btn btn-small">
            Start a project
          </Link>
        </nav>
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
