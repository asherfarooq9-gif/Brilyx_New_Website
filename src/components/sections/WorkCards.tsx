"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { projects } from "@/content/projects"

/** Tall cards you swipe through. Opening one shows the full picture and the details. */
export function WorkCards() {
  const trackRef = useRef<HTMLUListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(0)
  const [edge, setEdge] = useState({ isStart: true, isEnd: false })
  const project = projects[open]

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const update = () => setEdge({ isStart: track.scrollLeft < 8, isEnd: track.scrollLeft + track.clientWidth > track.scrollWidth - 8 })
    update()
    track.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      track.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  function step(direction: 1 | -1) {
    const track = trackRef.current
    const card = track?.firstElementChild
    if (!track || !(card instanceof HTMLElement)) return
    track.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: "smooth" })
  }

  function show(index: number) {
    setOpen(index)
    dialogRef.current?.showModal()
  }

  return (
    <>
      <ul ref={trackRef} className="cards">
        {projects.map((item, index) => (
          <li key={item.slug} data-fade>
            <button type="button" className="card" aria-haspopup="dialog" onClick={() => show(index)}>
              <span className="card-copy">
                <small>{item.kind}</small>
                <strong className="t3">{item.name}</strong>
              </span>
              <Image src={item.image.src} alt="" width={item.image.width} height={item.image.height} sizes="(min-width: 900px) 40rem, 85vw" draggable={false} />
              <i className="plus" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <div className="wrap arrows">
        <button type="button" className="round" aria-label="Previous projects" disabled={edge.isStart} onClick={() => step(-1)}>
          <svg viewBox="0 0 20 20" aria-hidden>
            <path className="chev" d="M12.5 4 6.5 10l6 6" />
          </svg>
        </button>
        <button type="button" className="round" aria-label="More projects" disabled={edge.isEnd} onClick={() => step(1)}>
          <svg viewBox="0 0 20 20" aria-hidden>
            <path className="chev" d="m7.5 4 6 6-6 6" />
          </svg>
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="sheet"
        aria-labelledby="sheet-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close()
        }}
      >
        <div>
          <button type="button" className="sheet-close" aria-label="Close" onClick={() => dialogRef.current?.close()}>
            <i className="plus" aria-hidden />
          </button>
          <p>{project.kind}</p>
          <h3 id="sheet-title" className="t2">
            {project.name}
          </h3>
          <Image src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} sizes="(min-width: 900px) 60rem, 95vw" />
          <p className="lede">{project.detail}</p>
          <Link href={`/work/${project.slug}`} className="more">
            See the project page
          </Link>
        </div>
      </dialog>
    </>
  )
}
