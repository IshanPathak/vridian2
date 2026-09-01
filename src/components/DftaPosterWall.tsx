import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { DFTA_MOTION, DFTA_POSTERS, type DftaPoster } from '../lib/dftaMedia'
import DftaLightbox, { type LightboxItem } from './DftaLightbox'

/** Map poster event labels to edition slugs for motion lookup */
function eventToSlug(event: string): string | null {
  if (event.includes('24 June 2022')) return '2022-06-24'
  if (event.includes('29 July 2022')) return '2022-07-29'
  if (event.includes('26 August 2022')) return '2022-08-26'
  if (event.includes('23 August 2024')) return '2024-08-23'
  if (event.includes('4 September 2026')) return '2026-09-04'
  if (event.includes('11 September 2026')) return '2026-09-11'
  return null
}

function PosterTile({
  poster,
  index,
  onOpen,
}: {
  poster: DftaPoster
  index: number
  onOpen: () => void
}) {
  const frameRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hover, setHover] = useState(false)
  const slug = eventToSlug(poster.event)
  const motionSrc =
    slug && DFTA_MOTION[slug]
      ? DFTA_MOTION[slug].story ?? DFTA_MOTION[slug].post ?? DFTA_MOTION[slug].square
      : undefined
  const landscape = poster.w >= poster.h
  const spanCover = poster.kind === 'Event Cover' || landscape

  const quickRotY = useRef<gsap.QuickToFunc | null>(null)
  const quickRotX = useRef<gsap.QuickToFunc | null>(null)
  const quickScale = useRef<gsap.QuickToFunc | null>(null)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    quickRotY.current = gsap.quickTo(el, 'rotateY', { duration: 0.5, ease: 'power3' })
    quickRotX.current = gsap.quickTo(el, 'rotateX', { duration: 0.5, ease: 'power3' })
    quickScale.current = gsap.quickTo(el, 'scale', { duration: 0.5, ease: 'power3' })
  }, [])

  const canTilt = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const onEnter = () => {
    if (!window.matchMedia('(hover: hover)').matches) return
    setHover(true)
    quickScale.current?.(1.035)
    const v = videoRef.current
    if (v && motionSrc) {
      void v.play().catch(() => {})
    }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!canTilt()) return
    const el = frameRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    quickRotY.current?.(px * 9)
    quickRotX.current?.(-py * 9)
  }

  const onLeave = () => {
    setHover(false)
    quickRotY.current?.(0)
    quickRotX.current?.(0)
    quickScale.current?.(1)
    const v = videoRef.current
    if (v) {
      v.pause()
      v.currentTime = 0
    }
  }

  return (
    <motion.button
      type="button"
      initial={{ y: 28, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: (index % 2) * 0.08, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      onClick={onOpen}
      onPointerEnter={onEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onLeave}
      className={`group text-left ${spanCover ? 'col-span-1 sm:col-span-2' : 'col-span-1'}`}
      style={{ perspective: 1000 }}
    >
      <div
        ref={frameRef}
        className="relative overflow-hidden rounded-2xl md:rounded-3xl bg-black/5 shadow-none"
        style={{
          aspectRatio: `${poster.w} / ${poster.h}`,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          boxShadow: hover ? '0 30px 60px -20px rgba(0,0,0,0.35)' : 'none',
          transition: 'box-shadow 0.4s ease',
        }}
      >
        <img
          src={poster.thumb}
          alt={`${poster.kind} — ${poster.event}`}
          width={poster.w}
          height={poster.h}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {motionSrc && (
          <video
            ref={videoRef}
            src={motionSrc}
            muted
            loop
            playsInline
            preload="none"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500
                        ${hover ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(115deg, rgba(255,255,255,0.16) 0%, transparent 35%)',
            opacity: hover ? 1 : 0,
            transition: 'opacity 0.4s ease',
            mixBlendMode: 'screen',
          }}
        />
      </div>

      <div className="pt-4 md:pt-5 px-0.5">
        <p className="font-mono text-[9px] md:text-[10px] tracking-[0.18em] uppercase text-dfta-ink/40 mb-2">
          {poster.kind}
          <span className="mx-2 opacity-40">•</span>
          {poster.event}
        </p>
        <h3 className="font-body text-base md:text-lg text-dfta-ink tracking-tight group-hover:opacity-70 transition-opacity">
          {poster.kind === 'Event Cover' ? 'Event Cover' : poster.kind}
        </h3>
      </div>
    </motion.button>
  )
}

export default function DftaPosterWall() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const items: LightboxItem[] = DFTA_POSTERS.map((p) => ({
    src: p.src,
    w: p.w,
    h: p.h,
    caption: `${p.kind} · ${p.event}`,
  }))

  return (
    <section
      id="dfta-posters"
      className="relative px-[5vw] sm:px-[6vw] md:px-[8vw] py-[10vh] md:py-[14vh]"
      style={{ background: 'var(--dfta-bone)', color: '#07090a' }}
    >
      <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-dfta-ink/40 mb-3">
        Archive
      </span>
      <h2
        className="font-display leading-[0.9] text-dfta-ink mb-4"
        style={{ fontSize: 'clamp(48px, 8vw, 100px)' }}
      >
        Posters
      </h2>
      <p className="font-body text-dfta-ink/50 max-w-xl mb-12 md:mb-16 text-sm md:text-base leading-relaxed">
        Illustrated flyers and covers from four nights at Summer House Café.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-10 lg:gap-12">
        {DFTA_POSTERS.map((poster, i) => (
          <PosterTile
            key={poster.src}
            poster={poster}
            index={i}
            onOpen={() => setLightboxIndex(i)}
          />
        ))}
      </div>

      <DftaLightbox
        items={items}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndex={setLightboxIndex}
      />
    </section>
  )
}
