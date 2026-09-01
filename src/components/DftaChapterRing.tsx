import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import gsap from 'gsap'
import { DFTA_EDITIONS, DFTA_NIGHTS, type DftaEdition } from '../lib/dftaMedia'
import DftaLightbox, { type LightboxItem } from './DftaLightbox'

const COUNT = DFTA_EDITIONS.length

function cardLayout(cw: number, isMobile: boolean) {
  if (isMobile || cw < 480) return { cardW: Math.min(cw * 0.82, 340), gap: 12 }
  if (cw < 768) return { cardW: Math.min(cw * 0.62, 440), gap: 18 }
  if (cw < 1200) return { cardW: Math.min(cw * 0.42, 480), gap: 22 }
  return { cardW: Math.min(cw * 0.34, 520), gap: 28 }
}

function applyPalette(edition: DftaEdition) {
  const root = document.querySelector('[data-dfta-root]') as HTMLElement | null
  if (!root) return
  const { accent, accent2, bg, bone } = edition.palette
  gsap.to(root, {
    '--dfta-accent': accent,
    '--dfta-accent2': accent2,
    '--dfta-bg': bg,
    '--dfta-bone': bone,
    duration: 0.7,
    ease: 'power2.inOut',
    overwrite: 'auto',
  })
}

function ChapterCard({
  edition,
  photoCount,
  isActive,
  dist,
  width,
  height,
  onOpen,
}: {
  edition: DftaEdition
  photoCount: number
  isActive: boolean
  dist: number
  width: number
  height: number
  onOpen: () => void
}) {
  const scale = isActive ? 1 : 0.88
  const opacity = dist === 0 ? 1 : dist === 1 ? 0.55 : 0.2

  return (
    <button
      type="button"
      onClick={onOpen}
      className="relative flex-shrink-0 overflow-hidden border text-left outline-none
                 focus-visible:ring-2 focus-visible:ring-[color:var(--dfta-accent)]"
      style={{
        width,
        height,
        transform: `scale(${scale})`,
        opacity,
        pointerEvents: dist > 2 ? 'none' : 'auto',
        borderColor: isActive
          ? 'color-mix(in srgb, var(--dfta-accent) 50%, transparent)'
          : 'color-mix(in srgb, var(--dfta-bone) 12%, transparent)',
        boxShadow: isActive
          ? '0 28px 80px -24px color-mix(in srgb, var(--dfta-accent) 45%, transparent)'
          : 'none',
        transition: 'transform 0.55s cubic-bezier(0.16,1,0.3,1), opacity 0.55s ease, box-shadow 0.55s ease, border-color 0.4s ease',
        zIndex: isActive ? 3 : 2 - dist,
      }}
      aria-label={`${edition.label} — ${edition.title}`}
    >
      <img
        src={edition.heroPhoto}
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        draggable={false}
        loading="lazy"
        decoding="async"
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(to top, color-mix(in srgb, var(--dfta-bg) 92%, transparent) 0%, transparent 48%),
            linear-gradient(to right, color-mix(in srgb, var(--dfta-bg) 50%, transparent) 0%, transparent 55%)
          `,
        }}
      />

      <div className="absolute bottom-0 left-0 right-0 z-10 p-3.5 sm:p-5">
        <span
          className="block font-mono text-[10px] tracking-[0.18em] sm:tracking-[0.24em] uppercase mb-2"
          style={{ color: 'color-mix(in srgb, var(--dfta-bone) 60%, transparent)' }}
        >
          {edition.label}
        </span>
        <h3
          className="font-display leading-[0.92] mb-2.5"
          style={{
            fontSize: 'clamp(18px, 2.8vw, 36px)',
            color: 'var(--dfta-bone)',
          }}
        >
          {edition.title}
        </h3>
        <span
          className="inline-block font-mono text-[10px] tracking-[0.16em] sm:tracking-[0.2em] uppercase px-2 py-1 border"
          style={{
            color: 'var(--dfta-accent)',
            borderColor: 'color-mix(in srgb, var(--dfta-accent) 45%, transparent)',
          }}
        >
          {edition.creature}
        </span>
        {photoCount > 0 && isActive && (
          <p
            className="mt-3 font-mono text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase"
            style={{ color: 'color-mix(in srgb, var(--dfta-bone) 48%, transparent)' }}
          >
            {photoCount} photos · Tap to view
          </p>
        )}
      </div>
    </button>
  )
}

interface Props {
  isMobile: boolean
}

export default function DftaChapterRing({ isMobile }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const cardWRef = useRef(400)
  const gapRef = useRef(20)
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
  const [cardW, setCardW] = useState(400)
  const [gap, setGap] = useState(20)
  const [frameH, setFrameH] = useState(520)
  const [ready, setReady] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([])

  const photoCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const night of DFTA_NIGHTS) map.set(night.slug, night.shots.length)
    return map
  }, [])

  const wrap = (i: number) => ((i % COUNT) + COUNT) % COUNT

  const centerX = useCallback((cw: number, iw: number, index: number, g: number) => {
    const total = COUNT * iw + Math.max(0, COUNT - 1) * g
    if (total <= cw) return (cw - total) / 2
    return cw / 2 - iw / 2 - index * (iw + g)
  }, [])

  const moveTrack = useCallback(
    (index: number, animate: boolean) => {
      const track = trackRef.current
      const viewport = viewportRef.current
      if (!track || !viewport) return
      const cw = viewport.clientWidth
      if (cw <= 0) return
      const x = centerX(cw, cardWRef.current, index, gapRef.current)
      gsap.to(track, {
        x,
        duration: animate ? 0.6 : 0,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    },
    [centerX],
  )

  const goTo = useCallback(
    (next: number, animate = true) => {
      const wrapped = wrap(next)
      activeRef.current = wrapped
      setActive(wrapped)
      applyPalette(DFTA_EDITIONS[wrapped])
      moveTrack(wrapped, animate)
    },
    [moveTrack],
  )

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const apply = () => {
      const cw = viewport.clientWidth
      if (cw <= 0) return
      const layout = cardLayout(cw, isMobile)
      cardWRef.current = layout.cardW
      gapRef.current = layout.gap
      setCardW(layout.cardW)
      setGap(layout.gap)
      setFrameH(Math.round(layout.cardW * (isMobile ? 1.32 : 1.28)))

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
  }, [centerX, isMobile])

  useEffect(() => {
    if (!ready) return
    moveTrack(active, false)
  }, [active, moveTrack, ready])

  useEffect(() => {
    applyPalette(DFTA_EDITIONS[activeRef.current])
  }, [])

  const openGallery = (edition: DftaEdition) => {
    const night = DFTA_NIGHTS.find((n) => n.slug === edition.slug)
    const shots = night?.shots ?? []
    if (shots.length === 0) return
    setLightboxItems(
      shots.map((s) => ({
        src: s.src,
        w: s.w,
        h: s.h,
        caption: edition.label,
      })),
    )
    setLightboxIndex(0)
  }

  const onCardClick = (i: number, edition: DftaEdition) => {
    if (didDragRef.current) {
      didDragRef.current = false
      return
    }
    if (i !== activeRef.current) {
      goTo(i)
      return
    }
    openGallery(edition)
  }

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return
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

  useEffect(() => {
    const section = sectionRef.current
    if (!section || isMobile) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      goTo(activeRef.current + (e.deltaX > 0 ? 1 : -1))
    }
    section.addEventListener('wheel', onWheel, { passive: false })
    return () => section.removeEventListener('wheel', onWheel)
  }, [goTo, isMobile])

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(active - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(active + 1)
    }
  }

  return (
    <>
      <section
        ref={sectionRef}
        id="dfta-chapters"
        role="region"
        aria-roledescription="carousel"
        aria-label="DFTA expedition nights"
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative w-full overflow-hidden outline-none py-10 sm:py-16
                   focus-visible:ring-1 focus-visible:ring-[color:var(--dfta-accent)] focus-visible:ring-inset"
        style={{
          background: 'var(--dfta-bg)',
          opacity: ready ? 1 : 0,
          transition: 'opacity 0.3s ease',
        }}
      >
        <div className="px-4 sm:px-[8vw] mb-6 sm:mb-10 text-center">
          <span
            className="block font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase mb-2.5 sm:mb-3"
            style={{ color: 'color-mix(in srgb, var(--dfta-accent) 55%, transparent)' }}
          >
            Expeditions
          </span>
          <h2
            className="font-display leading-[0.9]"
            style={{ fontSize: 'clamp(32px, 6vw, 88px)', color: 'var(--dfta-bone)' }}
          >
            The Nights
          </h2>
        </div>

        <div
          ref={viewportRef}
          data-chapter-viewport
          className="relative w-full"
          style={{ height: frameH }}
        >
          <div
            ref={trackRef}
            className="absolute inset-y-0 left-0 flex items-center cursor-grab active:cursor-grabbing select-none"
            style={{
              gap: `${gap}px`,
              height: '100%',
              willChange: 'transform',
              touchAction: 'pan-y',
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
          {DFTA_EDITIONS.map((edition, i) => {
            const dist = Math.min(
              Math.abs(i - active),
              Math.abs(i - active + COUNT),
              Math.abs(i - active - COUNT),
            )
            return (
              <ChapterCard
                key={edition.slug}
                edition={edition}
                photoCount={photoCounts.get(edition.slug) ?? 0}
                isActive={i === active}
                dist={dist}
                width={cardW}
                height={frameH}
                onOpen={() => onCardClick(i, edition)}
              />
            )
          })}
          </div>
        </div>

        <button
          type="button"
          aria-label="Previous night"
          onClick={() => goTo(active - 1)}
          className="absolute left-2 sm:left-6 top-[56%] sm:top-[58%] -translate-y-1/2 z-20
                     w-11 h-11 sm:w-11 sm:h-11 rounded-full
                     flex items-center justify-center border border-[color:var(--dfta-accent)]
                     text-[color:var(--dfta-bone)] bg-[color:var(--dfta-bg)]/55 backdrop-blur-sm
                     transition-transform duration-200 hover:scale-110"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next night"
          onClick={() => goTo(active + 1)}
          className="absolute right-2 sm:right-6 top-[56%] sm:top-[58%] -translate-y-1/2 z-20
                     w-11 h-11 sm:w-11 sm:h-11 rounded-full
                     flex items-center justify-center border border-[color:var(--dfta-accent)]
                     text-[color:var(--dfta-bone)] bg-[color:var(--dfta-bg)]/55 backdrop-blur-sm
                     transition-transform duration-200 hover:scale-110"
        >
          ›
        </button>

        <p className="text-center mt-6 sm:mt-8 font-mono text-[10px] tracking-[0.16em] sm:tracking-[0.2em] uppercase tabular-nums px-4"
           style={{ color: 'color-mix(in srgb, var(--dfta-bone) 40%, transparent)' }}>
          {String(active + 1).padStart(2, '0')} / {String(COUNT).padStart(2, '0')}
          {isMobile ? ' · Swipe or use arrows' : ' · Drag or use arrows'}
        </p>
      </section>

      <DftaLightbox
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => {
          setLightboxIndex(null)
          setLightboxItems([])
        }}
        onIndex={setLightboxIndex}
      />
    </>
  )
}
