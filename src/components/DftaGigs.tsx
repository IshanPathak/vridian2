import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import gsap from 'gsap'
import { useContent } from '../context/ContentContext'
import {
  DFTA_EDITIONS,
  DFTA_MOTION,
  DFTA_POSTERS,
  type DftaPoster,
} from '../lib/dftaMedia'
import { gigDateToEventLabel } from '../lib/gigDates'
import { safeUrl } from '../lib/safeUrl'
import DftaAbstractLines from './DftaAbstractLines'
import DftaLightbox, { type LightboxItem } from './DftaLightbox'
import Tilt from './Tilt'

function archiveLayout(cw: number) {
  // Keep active card clearly centered with side peek on phones
  if (cw < 400) return { cardW: Math.min(cw * 0.82, 300), gap: 12 }
  if (cw < 480) return { cardW: Math.min(cw * 0.76, 320), gap: 14 }
  if (cw < 768) return { cardW: Math.min(cw * 0.58, 340), gap: 18 }
  if (cw < 1200) return { cardW: Math.min(cw * 0.38, 360), gap: 22 }
  return { cardW: Math.min(cw * 0.28, 380), gap: 28 }
}

const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function parseEventLabel(label: string): Date | null {
  const m = label.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/)
  if (!m) return null
  const month = MONTHS_LONG.indexOf(m[2])
  if (month < 0) return null
  return new Date(Number(m[3]), month, Number(m[1]))
}

function labelToSlug(label: string): string | null {
  const d = parseEventLabel(label)
  if (!d) return null
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export interface EventGroup {
  key: string
  label: string
  title: string
  venue: string
  time: string
  past: boolean
  date: Date | null
  posters: DftaPoster[]
  ticketUrl?: string
}

function featuredPoster(posters: DftaPoster[]): DftaPoster | undefined {
  const priority = ['Flyer', 'Poster', 'Event Cover', 'IG Post', 'IG Story', 'A3 Poster', 'District', 'Upload']
  for (const kind of priority) {
    const found = posters.find((p) => p.kind === kind)
    if (found) return found
  }
  return posters[0]
}

function postersForGig(label: string, posterUrl?: string): DftaPoster[] {
  const bundled = DFTA_POSTERS.filter((p) => p.event === label)
  if (posterUrl?.trim()) {
    const upload: DftaPoster = {
      src: posterUrl,
      thumb: posterUrl,
      kind: 'Upload',
      event: label,
      w: 1200,
      h: 1600,
    }
    // Prefer CMS upload as lead when present
    return [upload, ...bundled]
  }
  return bundled
}

function GigCard({
  group,
  poster,
  isActive,
  onOpen,
}: {
  group: EventGroup
  poster: DftaPoster
  isActive: boolean
  onOpen: () => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const slug = labelToSlug(group.label)
  const motionSrc =
    slug && DFTA_MOTION[slug]
      ? DFTA_MOTION[slug].story ?? DFTA_MOTION[slug].post ?? DFTA_MOTION[slug].square
      : undefined

  useEffect(() => {
    if (!isActive || !motionSrc) return
    const v = videoRef.current
    if (!v) return
    void v.play().catch(() => {})
  }, [isActive, motionSrc])

  return (
    <button
      type="button"
      onClick={onOpen}
      className="relative h-full w-full overflow-hidden border text-left outline-none
                 focus-visible:ring-2 focus-visible:ring-[color:var(--dfta-accent)]
                 transition-[border-color,box-shadow,transform,opacity] duration-500"
      style={{
        transform: isActive ? 'scale(1)' : 'scale(0.92)',
        opacity: isActive ? 1 : 0.45,
        borderColor: isActive
          ? 'color-mix(in srgb, var(--dfta-accent) 50%, transparent)'
          : 'color-mix(in srgb, var(--dfta-bone) 12%, transparent)',
        boxShadow: isActive
          ? '0 24px 70px -22px color-mix(in srgb, var(--dfta-accent) 40%, transparent)'
          : 'none',
      }}
      aria-label={`${group.label} — ${group.title}`}
      aria-current={isActive ? 'true' : undefined}
    >
      <img
        src={poster.src}
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none bg-[color:var(--dfta-bg)]"
        draggable={false}
        loading="lazy"
        decoding="async"
      />

      {isActive && motionSrc && (
        <video
          ref={videoRef}
          src={motionSrc}
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, color-mix(in srgb, var(--dfta-bg) 94%, transparent) 0%, transparent 50%)',
        }}
      />

      <div className="absolute bottom-0 left-0 right-0 z-10 p-3.5 sm:p-5">
        <span
          className="block font-mono text-[10px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase mb-1.5"
          style={{ color: 'var(--dfta-accent)' }}
        >
          {group.label}
        </span>
        <h3
          className="font-display leading-[0.95] mb-2 line-clamp-2"
          style={{ fontSize: 'clamp(18px, 2.4vw, 28px)', color: 'var(--dfta-bone)' }}
        >
          {group.title}
        </h3>
        <p
          className="font-mono text-[10px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase line-clamp-1"
          style={{ color: 'color-mix(in srgb, var(--dfta-bone) 45%, transparent)' }}
        >
          {group.venue}
        </p>
        {isActive && group.posters.length > 0 && (
          <p
            className="mt-2.5 font-mono text-[10px] tracking-[0.14em] uppercase"
            style={{ color: 'color-mix(in srgb, var(--dfta-bone) 42%, transparent)' }}
          >
            {group.posters.length} posters · Tap to view
          </p>
        )}
      </div>
    </button>
  )
}

function PastGigCarousel({
  groups,
  onOpenGallery,
}: {
  groups: EventGroup[]
  onOpenGallery: (posters: DftaPoster[]) => void
}) {
  const cards = useMemo(
    () =>
      groups
        .map((group) => {
          const poster = featuredPoster(group.posters)
          return poster ? { group, poster } : null
        })
        .filter((c): c is { group: EventGroup; poster: DftaPoster } => c !== null),
    [groups],
  )

  const count = cards.length
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const cardWRef = useRef(320)
  const gapRef = useRef(18)
  const activeRef = useRef(0)
  const didDragRef = useRef(false)
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startOffset: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    locked: false as false | 'x' | 'y',
  })

  const [active, setActive] = useState(0)
  const [cardW, setCardW] = useState(320)
  const [gap, setGap] = useState(18)
  const [frameH, setFrameH] = useState(420)
  const [ready, setReady] = useState(false)
  const [canSlide, setCanSlide] = useState(false)

  const wrap = useCallback(
    (i: number) => {
      if (count === 0) return 0
      return ((i % count) + count) % count
    },
    [count],
  )

  const centerX = useCallback((cw: number, iw: number, index: number, g: number) => {
    // Few cards: keep the whole row centered; many: snap the active card to center
    const total = count * iw + Math.max(0, count - 1) * g
    if (count > 0 && total <= cw) {
      return (cw - total) / 2
    }
    return cw / 2 - iw / 2 - index * (iw + g)
  }, [count])

  const moveTrack = useCallback(
    (index: number, animate: boolean) => {
      const track = trackRef.current
      const viewport = viewportRef.current
      if (!track || !viewport || count === 0) return
      const cw = viewport.clientWidth
      if (cw <= 0) return
      const x = centerX(cw, cardWRef.current, index, gapRef.current)
      gsap.to(track, {
        x,
        duration: animate ? 0.55 : 0,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    },
    [centerX, count],
  )

  const goTo = useCallback(
    (next: number, animate = true) => {
      if (count === 0) return
      const i = wrap(next)
      activeRef.current = i
      setActive(i)
      moveTrack(i, animate)
    },
    [count, moveTrack, wrap],
  )

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport || count === 0) return

    const apply = () => {
      const cw = viewport.clientWidth
      if (cw <= 0) return
      const layout = archiveLayout(cw)
      cardWRef.current = layout.cardW
      gapRef.current = layout.gap
      setCardW(layout.cardW)
      setGap(layout.gap)
      setFrameH(Math.round(layout.cardW * 1.35))
      const total = count * layout.cardW + Math.max(0, count - 1) * layout.gap
      setCanSlide(total > cw + 1)

      const track = trackRef.current
      if (track) {
        gsap.set(track, {
          x: centerX(cw, layout.cardW, activeRef.current, layout.gap),
        })
      }
      setReady(true)
    }

    apply()
    const ro = new ResizeObserver(() => requestAnimationFrame(apply))
    ro.observe(viewport)
    return () => ro.disconnect()
  }, [centerX, count])

  useEffect(() => {
    if (!ready || count === 0) return
    moveTrack(active, false)
  }, [active, count, moveTrack, ready])

  const onCardClick = (i: number, group: EventGroup) => {
    if (didDragRef.current) {
      didDragRef.current = false
      return
    }
    if (i !== activeRef.current) {
      goTo(i)
      return
    }
    if (group.posters.length > 0) onOpenGallery(group.posters)
  }

  const onPointerDown = (e: ReactPointerEvent) => {
    // Don't hijack vertical scroll when the row already fits on screen
    if (e.button !== 0 || !canSlide) return
    const track = trackRef.current
    if (!track) return
    didDragRef.current = false
    const x = Number(gsap.getProperty(track, 'x')) || 0
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startOffset: x,
      lastX: e.clientX,
      lastT: performance.now(),
      velocity: 0,
      locked: false,
    }
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    const track = trackRef.current
    if (!track) return

    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY

    if (!d.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
      // Vertical wins → release so the page can scroll
      if (Math.abs(dy) >= Math.abs(dx)) {
        d.active = false
        d.locked = 'y'
        return
      }
      d.locked = 'x'
      didDragRef.current = true
      try {
        track.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    }

    if (d.locked !== 'x') return

    const now = performance.now()
    d.velocity = (e.clientX - d.lastX) / Math.max(now - d.lastT, 1)
    d.lastX = e.clientX
    d.lastT = now
    gsap.set(track, { x: d.startOffset + dx })
  }

  const endDrag = (e: ReactPointerEvent) => {
    const d = dragRef.current
    if (d.pointerId !== e.pointerId) return
    const wasHorizontal = d.active && d.locked === 'x'
    d.active = false
    d.locked = false

    const track = trackRef.current
    const viewport = viewportRef.current
    try {
      track?.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    if (!wasHorizontal || !track || !viewport) return

    const x = Number(gsap.getProperty(track, 'x')) || 0
    const iw = cardWRef.current
    const g = gapRef.current
    const step = iw + g
    const origin = viewport.clientWidth / 2 - iw / 2
    let nearest = Math.round((origin - x) / step)
    if (Math.abs(d.velocity) > 0.45) nearest += d.velocity < 0 ? 1 : -1
    goTo(nearest)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(active - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(active + 1)
    }
  }

  if (count === 0) return null

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Past DFTA gigs"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="relative w-full outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--dfta-accent)] focus-visible:ring-inset"
      style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.25s ease' }}
    >
      <p
        className="font-mono text-[10px] tracking-[0.24em] sm:tracking-[0.3em] uppercase text-center mb-6 sm:mb-8"
        style={{ color: 'color-mix(in srgb, var(--dfta-bone) 35%, transparent)' }}
      >
        Archive
      </p>

      <div
        ref={viewportRef}
        className="relative w-full overflow-hidden"
        style={{ height: frameH }}
      >
        <div
          ref={trackRef}
          className="absolute inset-y-0 left-0 flex items-stretch select-none"
          style={{
            gap: `${gap}px`,
            height: '100%',
            willChange: canSlide ? 'transform' : undefined,
            touchAction: 'pan-y',
            cursor: canSlide ? 'grab' : 'default',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {cards.map(({ group, poster }, i) => {
            const dist = Math.abs(i - active)
            return (
              <div
                key={group.key}
                className="relative h-full flex-shrink-0"
                style={{ width: cardW }}
              >
                <GigCard
                  group={group}
                  poster={poster}
                  isActive={i === active || !canSlide}
                  onOpen={() => onCardClick(i, group)}
                />
                {/* Keep near neighbours readable; far ones stay soft */}
                {canSlide && dist > 1 && (
                  <div
                    aria-hidden
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: 'color-mix(in srgb, var(--dfta-bg) 35%, transparent)' }}
                  />
                )}
              </div>
            )
          })}
        </div>

        {canSlide && (
          <>
            <button
              type="button"
              aria-label="Previous gig"
              onClick={() => goTo(active - 1)}
              className="absolute left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-10 sm:h-10 rounded-full
                         flex items-center justify-center border border-[color:var(--dfta-accent)]
                         text-[color:var(--dfta-bone)] bg-[color:var(--dfta-bg)]/80 backdrop-blur-sm
                         transition-transform duration-200 hover:scale-110"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next gig"
              onClick={() => goTo(active + 1)}
              className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-10 sm:h-10 rounded-full
                         flex items-center justify-center border border-[color:var(--dfta-accent)]
                         text-[color:var(--dfta-bone)] bg-[color:var(--dfta-bg)]/80 backdrop-blur-sm
                         transition-transform duration-200 hover:scale-110"
            >
              ›
            </button>
          </>
        )}
      </div>

      <p
        className="text-center mt-6 sm:mt-8 font-mono text-[10px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] uppercase tabular-nums"
        style={{ color: 'color-mix(in srgb, var(--dfta-bone) 38%, transparent)' }}
      >
        {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        {canSlide ? ' · Swipe or use arrows' : ''}
      </p>
    </div>
  )
}

/** Side-by-side upcoming cards — paired from ~400px, stacked on very narrow. */
function UpcomingGrid({
  groups,
  onOpenGallery,
}: {
  groups: EventGroup[]
  onOpenGallery: (posters: DftaPoster[]) => void
}) {
  if (groups.length === 0) return null

  const n = groups.length

  return (
    <div className="w-full">
      <p
        className="font-mono text-[10px] tracking-[0.24em] sm:tracking-[0.3em] uppercase text-center mb-6 sm:mb-8"
        style={{ color: 'color-mix(in srgb, var(--dfta-bone) 35%, transparent)' }}
      >
        Upcoming
      </p>
      <div
        className={
          n === 1
            ? 'flex justify-center w-full'
            : n === 2
              ? 'grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 min-[400px]:gap-5 sm:gap-6 md:gap-8 w-full max-w-3xl mx-auto'
              : 'grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 gap-4 min-[400px]:gap-5 sm:gap-6 md:gap-8 w-full'
        }
      >
        {groups.map((group) => {
          const poster = featuredPoster(group.posters)
          const tickets = safeUrl(group.ticketUrl)
          if (!poster && !tickets) return null
          return (
            <article
              key={group.key}
              className={n === 1 ? 'w-full max-w-sm mx-auto' : 'w-full min-w-0'}
            >
              <Tilt className="w-full" style={{ aspectRatio: '3 / 4' }}>
                <div
                  className="relative w-full h-full overflow-hidden border text-left
                             transition-colors duration-300"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--dfta-bone) 12%, transparent)',
                  }}
                >
                  {poster ? (
                    <button
                      type="button"
                      onClick={() => onOpenGallery(group.posters)}
                      className="group absolute inset-0 w-full h-full text-left outline-none
                                 focus-visible:ring-2 focus-visible:ring-[color:var(--dfta-accent)]
                                 hover:border-[color:var(--dfta-accent)]"
                      aria-label={`Open posters for ${group.label}`}
                    >
                      <img
                        src={poster.src}
                        alt=""
                        className="vr-tilt-img absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(145deg, color-mix(in srgb, var(--dfta-accent) 18%, transparent), var(--dfta-bg))',
                      }}
                    />
                  )}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(to top, color-mix(in srgb, var(--dfta-bg) 92%, transparent) 0%, transparent 45%)',
                    }}
                  />
                  <div className="vr-tilt-float absolute bottom-0 left-0 right-0 z-10 p-3.5 sm:p-5 pointer-events-none">
                    <span
                      className="inline-block font-mono text-[10px] tracking-[0.16em] uppercase px-2 py-1 border mb-2"
                      style={{
                        color: 'var(--dfta-accent)',
                        borderColor: 'color-mix(in srgb, var(--dfta-accent) 55%, transparent)',
                      }}
                    >
                      Upcoming
                    </span>
                    <span
                      className="block font-mono text-[10px] tracking-[0.16em] sm:tracking-[0.2em] uppercase mb-1.5"
                      style={{ color: 'var(--dfta-accent)' }}
                    >
                      {group.label}
                    </span>
                    <h3
                      className="font-display leading-[0.95] mb-2 line-clamp-2"
                      style={{ fontSize: 'clamp(18px, 2.6vw, 32px)', color: 'var(--dfta-bone)' }}
                    >
                      {group.title}
                    </h3>
                    <p
                      className="font-mono text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase line-clamp-1"
                      style={{ color: 'color-mix(in srgb, var(--dfta-bone) 45%, transparent)' }}
                    >
                      {group.venue}
                      {group.time ? ` · ${group.time}` : ''}
                    </p>
                    {tickets && (
                      <a
                        href={tickets}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="pointer-events-auto inline-block mt-3 font-mono text-[10px] tracking-[0.18em] uppercase
                                   px-3 py-1.5 border transition-colors"
                        style={{
                          color: 'var(--dfta-bg)',
                          background: 'var(--dfta-accent)',
                          borderColor: 'var(--dfta-accent)',
                        }}
                      >
                        Tickets →
                      </a>
                    )}
                  </div>
                </div>
              </Tilt>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default function DftaGigs() {
  const { content } = useContent()
  const gigs = content.dftaGigs

  const { upcoming, past } = useMemo(() => {
    const byLabel = new Map<string, EventGroup>()

    for (const gig of gigs) {
      const label = gigDateToEventLabel(gig.date) ?? gig.date
      byLabel.set(label, {
        key: label,
        label,
        title: gig.artists,
        venue: gig.venue,
        time: gig.time ?? '',
        past: Boolean(gig.past),
        date: parseEventLabel(label),
        posters: postersForGig(label, gig.posterUrl),
        ticketUrl: gig.ticketUrl,
      })
    }

    for (const poster of DFTA_POSTERS) {
      if (byLabel.has(poster.event)) continue
      const edition = DFTA_EDITIONS.find((e) => e.label === poster.event)
      byLabel.set(poster.event, {
        key: poster.event,
        label: poster.event,
        title: edition?.title ?? "Don't Feed The Animals",
        venue: 'Summer House Café, New Delhi',
        time: '',
        past: true,
        date: parseEventLabel(poster.event),
        posters: DFTA_POSTERS.filter((p) => p.event === poster.event),
      })
    }

    const all = [...byLabel.values()]
    const t = (g: EventGroup) => g.date?.getTime() ?? 0
    return {
      upcoming: all.filter((g) => !g.past).sort((a, b) => t(a) - t(b)),
      past: all.filter((g) => g.past).sort((a, b) => t(b) - t(a)),
    }
  }, [gigs])

  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([])
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const openGallery = (posters: DftaPoster[]) => {
    if (posters.length === 0) return
    setLightboxItems(
      posters.map((p) => ({
        src: p.src,
        w: p.w,
        h: p.h,
        caption: `${p.kind} · ${p.event}`,
      })),
    )
    setLightboxIndex(0)
  }

  const hasGigs = upcoming.length > 0 || past.length > 0

  return (
    <section
      id="dfta-gigs"
      className="relative z-10 py-14 sm:py-20 md:py-24 overflow-x-clip"
      style={{ background: 'var(--dfta-bg)' }}
    >
      <DftaAbstractLines />

      <div className="relative z-[1] mx-auto w-full max-w-6xl flex flex-col items-center text-center px-4 sm:px-[6vw]">
        <span
          className="block font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase mb-3 sm:mb-4"
          style={{ color: 'color-mix(in srgb, var(--dfta-accent) 55%, transparent)' }}
        >
          Events
        </span>
        <h2
          className="font-display leading-[0.9] mb-8 sm:mb-10 md:mb-14"
          style={{ fontSize: 'clamp(40px, 8vw, 100px)', color: 'var(--dfta-accent)' }}
        >
          Gigs
        </h2>

        {!hasGigs ? (
          <p
            className="font-mono text-[11px] tracking-widest uppercase py-10 px-5 border"
            style={{
              color: 'color-mix(in srgb, var(--dfta-bone) 40%, transparent)',
              borderColor: 'color-mix(in srgb, var(--dfta-accent) 30%, transparent)',
            }}
          >
            No gigs listed
          </p>
        ) : (
          <UpcomingGrid groups={upcoming} onOpenGallery={openGallery} />
        )}
      </div>

      {past.length > 0 && (
        <div className="relative z-[1] w-full mt-14 md:mt-20">
          <PastGigCarousel groups={past} onOpenGallery={openGallery} />
        </div>
      )}

      <DftaLightbox
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => {
          setLightboxIndex(null)
          setLightboxItems([])
        }}
        onIndex={setLightboxIndex}
      />
    </section>
  )
}
