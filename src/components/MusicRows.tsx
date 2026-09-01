import { useEffect, useMemo, useRef, useState } from 'react'
import { useContent } from '../context/ContentContext'
import { getReleaseUrl } from '../lib/musicLinks'
import SplitText from './SplitText'
import type { Release } from '../types/content'

function Artwork({ release }: { release: Release }) {
  const [failed, setFailed] = useState(false)

  if (!release.imageUrl || failed) {
    return (
      <div
        className="absolute inset-0 flex items-end p-5"
        style={{ background: 'linear-gradient(150deg, #1d3d22 0%, #101d14 55%, #070c07 100%)' }}
      >
        <span
          className="font-display text-white/25 leading-[0.9]"
          style={{ fontSize: 'clamp(22px, 2.6vw, 38px)' }}
        >
          {release.title}
        </span>
      </div>
    )
  }

  return (
    <img
      src={release.imageUrl}
      alt={`${release.title} — ${release.label}`}
      onError={() => setFailed(true)}
      loading="lazy"
      decoding="async"
      className="absolute inset-0 w-full h-full object-cover"
    />
  )
}

interface RowProps {
  release: Release
  index: number
  total: number
  onEnter: (i: number) => void
}

function Row({ release, index, total, onEnter }: RowProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) onEnter(index)
      },
      // Fires when the row owns the upper half of the screen.
      { rootMargin: '-10% 0px -55% 0px', threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [index, onEnter])

  return (
    <article
      ref={ref}
      /* Full-height rows: each one completely covers the one it slides over,
         so a pinned title is never left half-cut. */
      className="sticky top-0 min-h-[100svh] bg-void border-t border-white/12 flex items-center"
      style={{ zIndex: index + 1 }}
    >
      <div
        className="w-full grid items-center gap-y-8 gap-x-8 lg:gap-x-14
                   grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(240px,32%)]
                   px-[6vw] lg:pl-10 lg:pr-[6vw] pt-[110px] pb-16 lg:py-[110px]"
      >
        <div className="min-w-0">
          <div className="flex items-baseline gap-5 mb-5">
            <span
              className="font-display text-acid leading-none tabular-nums"
              style={{ fontSize: 'clamp(30px, 3.6vw, 58px)' }}
            >
              {release.year}
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-white/30 tabular-nums">
              Nº{String(total - index).padStart(3, '0')}
            </span>
            <span className="flex-1 h-px bg-white/12" aria-hidden />
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-white/40">
              {release.type}
            </span>
          </div>

          <SplitText
            as="h3"
            by="char"
            step={0.012}
            className="vr-row-head font-display text-white/92 leading-[0.92] tracking-tight"
            text={release.title}
          />

          {release.collab && (
            <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-amber/85 mt-4">
              {release.collab}
            </p>
          )}

          <p className="font-mono text-[12.5px] leading-[1.9] tracking-[0.04em] text-white/45 mt-8 max-w-[46ch]">
            {release.label}
          </p>

          <a
            href={getReleaseUrl(release)}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Listen"
            className="inline-block mt-7 font-mono text-[10px] tracking-[0.22em] uppercase
                       text-white/70 hover:text-acid border-b border-white/25 hover:border-acid
                       pb-1 transition-colors"
          >
            Listen ↗
          </a>
        </div>

        <a
          href={getReleaseUrl(release)}
          target="_blank"
          rel="noreferrer"
          data-cursor-label="Open"
          className="relative block w-full aspect-square overflow-hidden border border-white/12
                     transition-colors duration-300 hover:border-acid/50"
        >
          <Artwork release={release} />
        </a>
      </div>
    </article>
  )
}

/** Vertical chronology rail — every year in the catalogue, current one lit. */
function YearRail({ years, activeYear }: { years: string[]; activeYear: string | null }) {
  return (
    <aside className="hidden lg:flex sticky top-0 h-[100svh] flex-col justify-center gap-3 pl-[6vw] pr-2">
      <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/25 mb-3">
        Years
      </span>
      {years.map((y) => {
        const on = y === activeYear
        return (
          <span key={y} className="flex items-center gap-3">
            <span
              className="h-px transition-all duration-400"
              style={{
                width: on ? 26 : 12,
                background: on ? '#7fff00' : 'rgba(255,255,255,0.22)',
              }}
              aria-hidden
            />
            <span
              className="font-mono text-[11px] tabular-nums transition-colors duration-300"
              style={{ color: on ? '#7fff00' : 'rgba(255,255,255,0.28)' }}
            >
              {y}
            </span>
          </span>
        )
      })}
    </aside>
  )
}

/**
 * Records as full-height held rows. Each sticks to the top and is then covered
 * completely by the next, with a chronology rail alongside that lights the
 * year you are currently in.
 */
export default function MusicRows() {
  const { content } = useContent()
  const releases = content.releases
  const [active, setActive] = useState(0)

  const years = useMemo(
    () => [...new Set(releases.map((r) => r.year))],
    [releases],
  )

  const activeYear = releases[active]?.year ?? null

  return (
    <section id="music" className="relative bg-void">
      <div className="px-[6vw] pt-[14vh] pb-12 flex items-end justify-between gap-6 flex-wrap">
        <div>
          <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-5">
            04 ———— Records
          </p>
          <h2
            className="font-display text-white/95 leading-[0.9] tracking-tight"
            style={{ fontSize: 'clamp(44px, 7vw, 108px)' }}
          >
            Discography
          </h2>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/35 tabular-nums">
            {releases.length} records · {years[years.length - 1]} — {years[0]}
          </p>
          <a
            href={content.artist.bandcamp}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Open"
            className="inline-block mt-3 font-mono text-[10px] tracking-[0.2em] uppercase
                       text-white/60 hover:text-acid border-b border-white/25 hover:border-acid
                       pb-1 transition-colors"
          >
            All on Bandcamp ↗
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[150px_minmax(0,1fr)]">
        <YearRail years={years} activeYear={activeYear} />

        <div>
          {releases.map((r, i) => (
            <Row key={r.title} release={r} index={i} total={releases.length} onEnter={setActive} />
          ))}
        </div>
      </div>

      {/* Releases the stack cleanly at the end */}
      <div className="relative z-[60] bg-void border-t border-white/12 h-[10vh]" />
    </section>
  )
}
