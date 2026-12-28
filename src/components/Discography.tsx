import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useContent } from '../context/ContentContext'
import { getReleaseUrl } from '../lib/musicLinks'
import { scrollToY } from '../lib/scrollTo'
import type { Release } from '../types/content'
import Tilt from './Tilt'

const NAV = 62

function Artwork({ release }: { release: Release }) {
  const [failed, setFailed] = useState(false)

  if (!release.imageUrl || failed) {
    return (
      <div
        className="absolute inset-0 flex items-end p-4"
        style={{ background: 'linear-gradient(150deg, #1d3d22 0%, #101d14 55%, #070c07 100%)' }}
      >
        <span
          className="font-display text-white/25 leading-[0.9]"
          style={{ fontSize: 'clamp(20px, 2.4vw, 32px)' }}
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
      className="vr-tilt-img absolute inset-0 w-full h-full object-cover"
    />
  )
}

interface RowProps {
  release: Release
  index: number
  fade: number
  register: (i: number, el: HTMLElement | null) => void
}

function Row({ release, index, fade, register }: RowProps) {
  const link = getReleaseUrl(release)

  return (
    <article
      ref={(el) => register(index, el)}
      className="sticky min-h-[100svh] bg-void border-t border-white/14
                 flex items-center transition-opacity duration-300 ease-out"
      style={{
        top: NAV,
        zIndex: index + 1,
        opacity: fade,
        pointerEvents: fade < 0.15 ? 'none' : 'auto',
      }}
    >
      <div
        className="w-full mx-auto max-w-[1100px] px-[6vw] py-[calc(72px+2vh)] lg:py-[calc(80px+4vh)]
                   grid items-center gap-6 lg:gap-8
                   grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(200px,34%)]"
      >
        <div className="min-w-0 flex flex-col justify-center">
          <div className="flex items-baseline gap-3 mb-3 flex-wrap">
            <span
              className="font-display text-acid leading-none tabular-nums"
              style={{ fontSize: 'clamp(26px, 3vw, 48px)' }}
            >
              {release.year}
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/35">
              {release.type}
            </span>
          </div>

          <h3
            className="font-display leading-[0.92] tracking-tight text-white/94"
            style={{ fontSize: 'clamp(28px, 4.2vw, 56px)' }}
          >
            {release.title}
          </h3>

          {release.collab && (
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-amber/85 mt-2">
              {release.collab}
            </p>
          )}

          <p className="font-mono text-[12px] leading-relaxed tracking-[0.04em] text-white/45 mt-3">
            {release.label}
          </p>

          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Listen"
            className="inline-block mt-5 font-mono text-[10px] tracking-[0.22em] uppercase
                       text-white/70 hover:text-acid border-b border-white/25 hover:border-acid
                       pb-1 transition-colors w-fit"
          >
            Listen ↗
          </a>
        </div>

        <Tilt className="w-full max-w-[340px] mx-auto lg:max-w-none aspect-square">
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Open"
            className="relative block w-full h-full overflow-hidden rounded-2xl border border-white/12
                       transition-colors duration-300 hover:border-acid/50"
          >
            <Artwork release={release} />
          </a>
        </Tilt>
      </div>
    </article>
  )
}

function YearRail({
  years,
  activeIndex,
  onJump,
}: {
  years: string[]
  activeIndex: number
  onJump: (year: string) => void
}) {
  return (
    <aside className="hidden lg:flex sticky top-0 h-[100svh] flex-col justify-center gap-3 pl-[6vw] pr-2">
      <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/25 mb-3">
        Years
      </span>
      {years.map((y, i) => {
        const on = i === activeIndex
        const passed = i < activeIndex
        return (
          <button
            key={y}
            type="button"
            onClick={() => onJump(y)}
            data-cursor-label="Jump"
            className="flex items-center gap-3 text-left"
          >
            <span
              className="h-px transition-all duration-500"
              style={{
                width: on ? 30 : passed ? 18 : 10,
                background: on
                  ? '#7fff00'
                  : passed
                    ? 'rgba(255,255,255,0.42)'
                    : 'rgba(255,255,255,0.16)',
              }}
              aria-hidden
            />
            <span
              className="font-mono text-[11px] tabular-nums transition-colors duration-300"
              style={{
                color: on ? '#7fff00' : passed ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.22)',
              }}
            >
              {y}
            </span>
          </button>
        )
      })}
    </aside>
  )
}

export default function Discography() {
  const { content } = useContent()
  const releases = content.releases
  const rowEls = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [fades, setFades] = useState<number[]>([])

  const years = useMemo(() => [...new Set(releases.map((r) => r.year))], [releases])

  const register = useCallback((i: number, el: HTMLElement | null) => {
    rowEls.current[i] = el
  }, [])

  useEffect(() => {
    let queued = false

    const measure = () => {
      queued = false
      const line = window.innerHeight * 0.5
      let idx = 0
      const nextFades: number[] = []

      for (let i = 0; i < rowEls.current.length; i++) {
        const el = rowEls.current[i]
        if (!el) {
          nextFades.push(1)
          continue
        }

        if (el.getBoundingClientRect().top <= line) idx = i

        const next = rowEls.current[i + 1]
        if (!next) {
          nextFades.push(1)
          continue
        }

        const nextTop = next.getBoundingClientRect().top
        const fadeStart = window.innerHeight * 0.92
        const fadeEnd = NAV + 24
        const t = (fadeStart - nextTop) / (fadeStart - fadeEnd)
        nextFades.push(t <= 0 ? 1 : t >= 1 ? 0 : 1 - t)
      }

      setActive((cur) => (cur === idx ? cur : idx))
      setFades((cur) => {
        if (cur.length === nextFades.length && cur.every((v, i) => Math.abs(v - nextFades[i]) < 0.02)) {
          return cur
        }
        return nextFades
      })
    }

    const onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [releases.length])

  const activeYear = releases[active]?.year ?? years[0]
  const activeYearIndex = Math.max(0, years.indexOf(activeYear))

  const jumpToYear = useCallback(
    (year: string) => {
      const i = releases.findIndex((r) => r.year === year)
      const list = i >= 0 ? rowEls.current[i]?.parentElement : null
      if (!list) return
      // Rows are sticky. A row that is already stuck reports the stuck
      // position, not its place in the list, so a jump back to an earlier
      // year would not move. Add up the rows above it instead.
      let y = list.getBoundingClientRect().top + window.scrollY - NAV
      for (let k = 0; k < i; k++) y += rowEls.current[k]?.offsetHeight ?? 0
      scrollToY(y)
    },
    [releases],
  )

  return (
    <section id="discography" className="relative bg-void">
      <div className="px-[6vw] pt-[14vh] pb-12 flex items-end justify-between gap-6 flex-wrap">
        <div>
          <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-5">
            Records
          </p>
          <h2
            className="font-display text-white/95 leading-[0.9] tracking-tight"
            style={{ fontSize: 'clamp(40px, 6.6vw, 104px)' }}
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
        <YearRail years={years} activeIndex={activeYearIndex} onJump={jumpToYear} />
        <div>
          {releases.map((r, i) => (
            <Row
              key={r.title}
              release={r}
              index={i}
              fade={fades[i] ?? 1}
              register={register}
            />
          ))}
        </div>
      </div>

      <div className="relative z-[60] bg-void border-t border-white/14 h-[10vh]" />
    </section>
  )
}
