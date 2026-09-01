import { useEffect, useRef, useState } from 'react'
import { useContent } from '../context/ContentContext'
import { getReleaseUrl } from '../lib/musicLinks'
import type { Release } from '../types/content'

/**
 * Discography as a held list rather than a card grid: the heading stays pinned
 * while the records run past it, and the sleeve for whichever row you are on
 * floats alongside. One row, one line, one hairline — the density is the point.
 */
export default function DiscographyStack() {
  const { content } = useContent()
  const releases = content.releases
  const [active, setActive] = useState<Release | null>(null)
  const peekRef = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: -400, y: -400, tx: -400, ty: -400 })
  const raf = useRef<number | null>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return

    const onMove = (e: PointerEvent) => {
      pos.current.tx = e.clientX + 28
      pos.current.ty = e.clientY - 150
    }

    const tick = () => {
      const p = pos.current
      p.x += (p.tx - p.x) * 0.16
      p.y += (p.ty - p.y) * 0.16
      if (peekRef.current) {
        peekRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`
      }
      raf.current = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf.current = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [])

  return (
    <section id="music" className="relative bg-void">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(260px,30vw)_1fr]">
        {/* Pinned heading */}
        <div className="lg:sticky lg:top-0 lg:h-[100svh] flex flex-col justify-center px-[6vw] lg:pl-[6vw] lg:pr-10 py-[12vh] lg:py-0">
          <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-6">
            03 ———— Records
          </p>
          <h2
            className="font-display text-white/95 leading-[0.88] tracking-tight max-w-full"
            style={{ fontSize: 'clamp(34px, 3.6vw, 68px)' }}
          >
            Discography
          </h2>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/35 mt-6">
            {releases.length} records · 2019 — 2026
          </p>
          <a
            href={content.artist.bandcamp}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Open"
            className="mt-8 self-start font-mono text-[10px] tracking-[0.2em] uppercase
                       text-white/60 hover:text-acid border-b border-white/25 hover:border-acid
                       pb-1 transition-colors"
          >
            All on Bandcamp ↗
          </a>
        </div>

        {/* The list */}
        <div className="px-[6vw] lg:px-0 lg:pr-[6vw] pb-[14vh] lg:pt-[18vh]">
          <ol className="border-t border-white/12">
            {releases.map((r, i) => (
              <li key={r.title}>
                <a
                  href={getReleaseUrl(r)}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor-label="Listen"
                  onPointerEnter={() => setActive(r)}
                  onPointerLeave={() => setActive((cur) => (cur === r ? null : cur))}
                  className="group grid grid-cols-[38px_1fr_auto] sm:grid-cols-[52px_1fr_auto_auto]
                             items-baseline gap-x-4 sm:gap-x-8 py-6 sm:py-7
                             border-b border-white/12 hover:border-acid/50 transition-colors duration-300"
                >
                  <span className="font-mono text-[10px] tabular-nums text-white/25 group-hover:text-acid transition-colors">
                    {String(releases.length - i).padStart(2, '0')}
                  </span>

                  <span className="min-w-0">
                    <span
                      className="block font-display leading-[0.95] tracking-tight text-white/90
                                 group-hover:text-acid transition-colors duration-300"
                      style={{ fontSize: 'clamp(24px, 3.2vw, 44px)' }}
                    >
                      {r.title}
                    </span>
                    {r.collab && (
                      <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-amber/80 mt-1.5">
                        {r.collab}
                      </span>
                    )}
                  </span>

                  <span className="hidden sm:block font-mono text-[10px] tracking-[0.16em] uppercase text-white/40 whitespace-nowrap">
                    {r.label}
                  </span>

                  <span className="font-mono text-[10px] tabular-nums text-white/40 whitespace-nowrap">
                    {r.year}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Sleeve peek */}
      <div
        ref={peekRef}
        aria-hidden
        className="fixed top-0 left-0 z-[70] pointer-events-none hidden [@media(hover:hover)]:block
                   w-[220px] aspect-square border border-white/20 overflow-hidden bg-void"
        style={{
          opacity: active ? 1 : 0,
          transition: 'opacity 220ms ease',
          boxShadow: '0 30px 60px -28px rgba(0,0,0,0.85)',
          willChange: 'transform',
        }}
      >
        {active?.imageUrl && (
          <img src={active.imageUrl} alt="" className="w-full h-full object-cover" />
        )}
      </div>
    </section>
  )
}
