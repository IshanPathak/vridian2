import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import gsap from 'gsap'

export interface CarouselItem {
  kind: 'photo' | 'clip'
  src: string
  thumb: string
  w: number
  h: number
  caption: string
  title?: string
}

interface Props {
  items: CarouselItem[]
  label: string
  onOpen?: (index: number) => void
}

const DRAG_CLICK_PX = 10
const MAX_TILT_DEG = 5

function layoutForWidth(cw: number): { itemWidth: number; gap: number } {
  if (cw < 480) return { itemWidth: cw * 0.82, gap: 12 }
  if (cw < 768) return { itemWidth: cw * 0.78, gap: 16 }
  if (cw < 1024) return { itemWidth: cw * 0.58, gap: 24 }
  if (cw < 1440) return { itemWidth: cw * 0.46, gap: 28 }
  return { itemWidth: Math.min(cw * 0.4, 820), gap: 36 }
}

export default function DftaCarousel({ items, label, onOpen }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const itemWidthRef = useRef(320)
  const gapRef = useRef(16)
  const activeIndexRef = useRef(0)
  const didDragRef = useRef(false)
  const wheelLock = useRef(0)
  const reduceMotion = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startOffset: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
  })

  const [activeIndex, setActiveIndex] = useState(0)
  const [itemWidth, setItemWidth] = useState(320)
  const [gap, setGap] = useState(16)
  const [frameH, setFrameH] = useState(420)
  const [muted, setMuted] = useState(true)
  const [inView, setInView] = useState(true)
  const [ready, setReady] = useState(false)

  const count = items.length

  const centerOffset = useCallback((cw: number, iw: number, index: number, g: number) => {
    return cw / 2 - iw / 2 - index * (iw + g)
  }, [])

  const moveTrack = useCallback(
    (index: number, animate: boolean) => {
      const track = trackRef.current
      const section = sectionRef.current
      if (!track || !section || count === 0) return
      const cw = section.clientWidth
      if (cw <= 0) return
      const x = centerOffset(cw, itemWidthRef.current, index, gapRef.current)
      gsap.to(track, {
        x,
        duration: animate && !reduceMotion.current ? 0.65 : 0,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(track, {
        rotateY: 0,
        transformPerspective: 1200,
        duration: animate && !reduceMotion.current ? 0.55 : 0,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    },
    [centerOffset, count],
  )

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return
      const clamped = Math.max(0, Math.min(count - 1, next))
      if (clamped === activeIndexRef.current) {
        moveTrack(clamped, true)
        return
      }
      activeIndexRef.current = clamped
      setActiveIndex(clamped)
    },
    [count, moveTrack],
  )

  useEffect(() => {
    if (activeIndexRef.current >= count && count > 0) {
      const next = count - 1
      activeIndexRef.current = next
      setActiveIndex(next)
    }
  }, [count])

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const apply = () => {
      const cw = section.clientWidth
      const ch = section.clientHeight
      if (cw <= 0) return
      const layout = layoutForWidth(cw)
      itemWidthRef.current = layout.itemWidth
      gapRef.current = layout.gap
      setItemWidth(layout.itemWidth)
      setGap(layout.gap)
      setFrameH(Math.max(ch - 88, 260))

      const track = trackRef.current
      if (track) {
        gsap.set(track, {
          x: centerOffset(cw, layout.itemWidth, activeIndexRef.current, layout.gap),
          rotateY: 0,
          transformPerspective: 1200,
        })
      }
      setReady(true)
    }

    apply()
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(apply)
    })
    ro.observe(section)
    return () => ro.disconnect()
  }, [centerOffset])

  useEffect(() => {
    if (!ready) return
    moveTrack(activeIndex, true)
  }, [activeIndex, moveTrack, ready])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting && entry.intersectionRatio > 0.12)
      },
      { threshold: [0, 0.12, 0.4] },
    )
    io.observe(section)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (!inView || reduceMotion.current) {
      video.pause()
      return
    }
    video.muted = muted
    void video.play().catch(() => {})
    return () => {
      video.pause()
      video.currentTime = 0
    }
  }, [activeIndex, muted, items, inView])

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return
    const track = trackRef.current
    if (!track) return
    didDragRef.current = false
    track.setPointerCapture(e.pointerId)
    const x = Number(gsap.getProperty(track, 'x')) || 0
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startOffset: x,
      lastX: e.clientX,
      lastT: performance.now(),
      velocity: 0,
    }
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    const track = trackRef.current
    if (!track) return
    const delta = e.clientX - d.startX
    if (Math.abs(delta) > DRAG_CLICK_PX) didDragRef.current = true
    const now = performance.now()
    d.velocity = (e.clientX - d.lastX) / Math.max(now - d.lastT, 1)
    d.lastX = e.clientX
    d.lastT = now
    gsap.set(track, { x: d.startOffset + delta })
    if (!reduceMotion.current) {
      const tilt = gsap.utils.clamp(-MAX_TILT_DEG, MAX_TILT_DEG, -delta / 40)
      gsap.set(track, { rotateY: tilt, transformPerspective: 1200 })
    }
  }

  const endDrag = (e: ReactPointerEvent) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    d.active = false
    const track = trackRef.current
    const section = sectionRef.current
    if (!track || !section) return

    const x = Number(gsap.getProperty(track, 'x')) || 0
    const iw = itemWidthRef.current
    const g = gapRef.current
    const step = iw + g
    const origin = section.clientWidth / 2 - iw / 2
    let nearest = Math.round((origin - x) / step)
    if (Math.abs(d.velocity) > 0.45) nearest += d.velocity < 0 ? 1 : -1
    goTo(nearest)

    try {
      track.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      const now = performance.now()
      if (now - wheelLock.current < 420) return
      wheelLock.current = now
      goTo(activeIndexRef.current + (e.deltaX > 0 ? 1 : -1))
    }
    section.addEventListener('wheel', onWheel, { passive: false })
    return () => section.removeEventListener('wheel', onWheel)
  }, [goTo])

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(activeIndex - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(activeIndex + 1)
    }
  }

  const onItemClick = (i: number, kind: CarouselItem['kind']) => {
    if (didDragRef.current) {
      didDragRef.current = false
      return
    }
    if (i !== activeIndex) {
      goTo(i)
      return
    }
    if (kind === 'photo') onOpen?.(i)
  }

  const progress = count <= 1 ? 1 : activeIndex / (count - 1)

  if (count === 0) return null

  return (
    <section
      ref={sectionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="relative w-full max-w-[100%] overflow-hidden outline-none
                 focus-visible:ring-1 focus-visible:ring-[color:var(--dfta-accent)] focus-visible:ring-inset
                 touch-pan-y"
      style={{
        height: 'clamp(360px, 70vh, 820px)',
        background: 'var(--dfta-bg)',
        opacity: ready ? 1 : 0,
        transition: 'opacity 0.25s ease',
        perspective: 1400,
      }}
    >
      {/* Ambient accent glow behind the stage — reads as depth, not decoration */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 62% 55% at 50% 50%, color-mix(in srgb, var(--dfta-accent) 16%, transparent) 0%, transparent 72%)',
        }}
      />

      <div
        ref={trackRef}
        className="absolute inset-y-0 left-0 flex items-center cursor-grab active:cursor-grabbing select-none"
        style={{
          gap: `${gap}px`,
          height: '100%',
          paddingTop: 40,
          paddingBottom: 48,
          willChange: 'transform',
          touchAction: 'pan-y',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {items.map((item, i) => {
          const dist = Math.abs(i - activeIndex)
          const near = dist <= 2
          const isActive = i === activeIndex
          const isNeighbour = dist === 1
          const scale = isActive ? 1 : 0.84
          const opacity = isActive ? 1 : isNeighbour ? 0.4 : 0
          const playClip =
            item.kind === 'clip' && isActive && inView && !reduceMotion.current

          return (
            <div
              key={`${item.kind}-${item.src}-${i}`}
              aria-hidden={dist > 1}
              className="relative flex-shrink-0 overflow-hidden border bg-black/20"
              style={{
                width: itemWidth,
                height: frameH,
                transform: `scale(${scale})`,
                opacity,
                pointerEvents: dist > 1 ? 'none' : 'auto',
                borderColor: isActive
                  ? 'color-mix(in srgb, var(--dfta-accent) 45%, transparent)'
                  : 'color-mix(in srgb, var(--dfta-bone) 10%, transparent)',
                boxShadow: isActive
                  ? '0 24px 80px -20px color-mix(in srgb, var(--dfta-accent) 40%, transparent)'
                  : 'none',
                filter: isNeighbour ? 'blur(1.5px) saturate(0.85)' : 'none',
                transition: reduceMotion.current
                  ? undefined
                  : 'transform 0.65s cubic-bezier(0.16,1,0.3,1), opacity 0.65s ease, filter 0.65s ease, box-shadow 0.65s ease, border-color 0.4s ease',
                zIndex: isActive ? 2 : 1,
              }}
              onClick={() => onItemClick(i, item.kind)}
            >
              {!near ? (
                <div className="w-full h-full" style={{ background: 'var(--dfta-bg)' }} />
              ) : playClip ? (
                <>
                  <video
                    ref={(el) => {
                      videoRef.current = el
                    }}
                    src={item.src}
                    poster={item.thumb}
                    muted={muted}
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setMuted((m) => !m)
                    }}
                    className="absolute top-3 right-3 z-10 font-mono text-[9px] tracking-widest uppercase
                               px-2 py-1 bg-black/55 text-[color:var(--dfta-bone)]/85"
                  >
                    {muted ? 'Unmute' : 'Mute'}
                  </button>
                  {item.title && (
                    <span className="absolute bottom-10 left-3 right-3 font-mono text-[10px] tracking-[0.12em] uppercase text-[color:var(--dfta-bone)] truncate">
                      {item.title}
                    </span>
                  )}
                </>
              ) : (
                <img
                  src={item.thumb}
                  alt=""
                  width={item.w}
                  height={item.h}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none select-none"
                  loading={dist <= 1 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              )}
            </div>
          )
        })}
      </div>

      <button
        type="button"
        aria-label="Previous"
        disabled={activeIndex === 0}
        onClick={() => goTo(activeIndex - 1)}
        className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full
                   flex items-center justify-center border border-[color:var(--dfta-accent)]
                   text-[color:var(--dfta-bone)] bg-[color:var(--dfta-bg)]/50 backdrop-blur-sm
                   transition-transform duration-200 hover:scale-110
                   disabled:opacity-25 disabled:pointer-events-none disabled:hover:scale-100"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next"
        disabled={activeIndex === count - 1}
        onClick={() => goTo(activeIndex + 1)}
        className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full
                   flex items-center justify-center border border-[color:var(--dfta-accent)]
                   text-[color:var(--dfta-bone)] bg-[color:var(--dfta-bg)]/50 backdrop-blur-sm
                   transition-transform duration-200 hover:scale-110
                   disabled:opacity-25 disabled:pointer-events-none disabled:hover:scale-100"
      >
        ›
      </button>

      <p className="absolute bottom-4 left-3 sm:left-6 z-20 font-mono text-[9px] tracking-[0.18em] uppercase text-[color:var(--dfta-bone)]/70 pointer-events-none max-w-[45%] truncate">
        {label} · {String(activeIndex + 1).padStart(2, '0')}
      </p>

      <p className="absolute bottom-4 right-3 sm:right-6 z-20 font-mono text-[10px] tabular-nums tracking-[0.18em] text-[color:var(--dfta-bone)]/50 pointer-events-none">
        {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
      </p>

      <div
        aria-hidden
        className="absolute bottom-0 left-0 right-0 h-px origin-left"
        style={{
          background: 'var(--dfta-accent)',
          transform: `scaleX(${progress})`,
          transformOrigin: 'left',
          transition: reduceMotion.current
            ? undefined
            : 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </section>
  )
}
