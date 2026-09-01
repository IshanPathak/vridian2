import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { DFTA_NIGHTS, type DftaEdition } from '../lib/dftaMedia'
import { useEditionPalette } from '../hooks/useEditionPalette'
import DftaLightbox, { type LightboxItem } from './DftaLightbox'

gsap.registerPlugin(ScrollTrigger)

interface Props {
  edition: DftaEdition
  index: number
  isMobile: boolean
  onHeroReady?: () => void
}

export default function DftaChapter({ edition, index, isMobile, onHeroReady }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const heroWrapRef = useRef<HTMLDivElement>(null)
  const heroImgRef = useRef<HTMLImageElement>(null)
  const heroReadySent = useRef(false)

  const night = DFTA_NIGHTS.find((n) => n.slug === edition.slug)
  const shots = night?.shots ?? []

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const lightboxItems: LightboxItem[] = useMemo(
    () =>
      shots.map((s) => ({
        src: s.src,
        w: s.w,
        h: s.h,
        caption: edition.label,
      })),
    [shots, edition.label],
  )

  const signalHeroReady = useCallback(() => {
    if (heroReadySent.current) return
    heroReadySent.current = true
    onHeroReady?.()
  }, [onHeroReady])

  useEditionPalette(sectionRef, edition.slug)

  useEffect(() => {
    signalHeroReady()
  }, [signalHeroReady])

  // Depth parallax + gentle scale-in on the chapter still as it crosses the viewport.
  useEffect(() => {
    const wrap = heroWrapRef.current
    const img = heroImgRef.current
    if (!wrap || !img) return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tween = gsap.fromTo(
        img,
        { scale: 1.14, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    })
    return () => mm.revert()
  }, [])

  // Pointer-driven 3D tilt on the still — desktop / hover-capable pointers only.
  useEffect(() => {
    if (isMobile) return
    const wrap = heroWrapRef.current
    const img = heroImgRef.current
    if (!wrap || !img) return
    if (!window.matchMedia('(hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const quickRotY = gsap.quickTo(img, 'rotateY', { duration: 0.6, ease: 'power3' })
    const quickRotX = gsap.quickTo(img, 'rotateX', { duration: 0.6, ease: 'power3' })

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      quickRotY(px * 5)
      quickRotX(-py * 5)
    }
    const onLeave = () => {
      quickRotY(0)
      quickRotX(0)
    }

    wrap.addEventListener('pointermove', onMove)
    wrap.addEventListener('pointerleave', onLeave)
    return () => {
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerleave', onLeave)
    }
  }, [isMobile])

  const openGallery = useCallback(() => {
    if (shots.length > 0) setLightboxIndex(0)
  }, [shots.length])

  return (
    <>
      <section
        ref={sectionRef}
        id={index === 0 ? 'dfta-chapters' : undefined}
        className="relative w-full"
        style={{ background: 'var(--dfta-bg)' }}
        data-edition={edition.slug}
      >
        {/* Static hero — no ScrollTrigger pin (pins caused blank navy screens) */}
        <div
          ref={heroWrapRef}
          className="relative w-full overflow-hidden cursor-pointer"
          style={{ height: 'min(72vh, 720px)', perspective: 1200 }}
          onClick={openGallery}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openGallery()
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={`Open ${edition.label} photo gallery`}
        >
          <img
            ref={heroImgRef}
            src={edition.heroPhoto}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            width={1400}
            height={1000}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={signalHeroReady}
            style={{ willChange: 'transform' }}
          />

          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                linear-gradient(to top, color-mix(in srgb, var(--dfta-bg) 88%, transparent) 0%, transparent 45%),
                linear-gradient(to right, color-mix(in srgb, var(--dfta-bg) 55%, transparent) 0%, transparent 55%)
              `,
            }}
          />

          <div className="absolute bottom-8 sm:bottom-12 left-[5vw] sm:left-[8vw] right-[5vw] z-10 max-w-3xl">
            <span
              className="block font-mono text-[10px] tracking-[0.25em] uppercase mb-3"
              style={{ color: 'color-mix(in srgb, var(--dfta-bone) 55%, transparent)' }}
            >
              {edition.label}
            </span>
            <h3
              className="font-display leading-[0.92] mb-3"
              style={{
                fontSize: 'clamp(32px, 5.5vw, 80px)',
                color: 'var(--dfta-bone)',
              }}
            >
              {edition.title}
            </h3>
            <span
              className="inline-block font-mono text-[9px] tracking-[0.22em] uppercase px-2.5 py-1 border"
              style={{
                color: 'var(--dfta-accent)',
                borderColor: 'color-mix(in srgb, var(--dfta-accent) 50%, transparent)',
              }}
            >
              {edition.creature}
            </span>
            {shots.length > 0 && (
              <p
                className="mt-4 font-mono text-[9px] tracking-[0.2em] uppercase"
                style={{ color: 'color-mix(in srgb, var(--dfta-bone) 50%, transparent)' }}
              >
                {shots.length} photos · Click to view
              </p>
            )}
          </div>
        </div>
      </section>

      <DftaLightbox
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndex={setLightboxIndex}
      />
    </>
  )
}
