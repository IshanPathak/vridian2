import { useRef, useEffect, useState } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import {
  DFTA_SCROLL_DISTANCE,
  DFTA_SCROLL_DISTANCE_MOBILE,
  DFTA_SCRUB,
  DFTA_TOTAL_FRAMES,
  DFTA_FRAME_CROP,
} from '../lib/constants'
import { preloadFrames, frameSrc } from '../lib/frameLoader'
import { frameScrollEnd, useFrameSequence } from '../hooks/useFrameSequence'
import { refreshScroll } from '../hooks/useLenis'

gsap.registerPlugin(ScrollTrigger)

interface Props {
  isMobile: boolean
  onLoadProgress?: (pct: number) => void
  onReady?: () => void
}

export default function DftaHero({ isMobile, onLoadProgress, onReady }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  const [frames, setFrames] = useState<HTMLImageElement[]>([])
  const [ready, setReady] = useState(false)

  const scrollDistance = isMobile ? DFTA_SCROLL_DISTANCE_MOBILE : DFTA_SCROLL_DISTANCE

  useEffect(() => {
    if (isMobile) {
      onLoadProgress?.(100)
      onReady?.()
      return
    }
    const cancel = preloadFrames(
      (pct) => onLoadProgress?.(Math.round(pct * 100)),
      (loaded) => {
        setFrames(loaded)
        setReady(true)
        onReady?.()
      },
    )
    return cancel
  }, [isMobile, onLoadProgress, onReady])

  useEffect(() => {
    if (!ready || isMobile) return
    requestAnimationFrame(() => refreshScroll())
  }, [ready, isMobile])

  useFrameSequence({
    sectionRef,
    pinRef,
    canvasRef,
    frames: isMobile ? [] : frames,
    totalFrames: DFTA_TOTAL_FRAMES,
    scrollDistance,
    scrub: DFTA_SCRUB,
    crop: DFTA_FRAME_CROP,
  })

  useEffect(() => {
    if (isMobile || !ready || !sectionRef.current || !contentRef.current || !overlayRef.current) return

    const end = frameScrollEnd(scrollDistance)
    const base = {
      trigger: sectionRef.current,
      start: 'top top',
      end,
      scrub: DFTA_SCRUB,
    }

    const t1 = gsap.fromTo(contentRef.current, { opacity: 1, y: 0 }, { opacity: 0, y: -36, scrollTrigger: base })
    const t2 = gsap.fromTo(overlayRef.current, { opacity: 1 }, { opacity: 0.55, scrollTrigger: base })
    const t3 = gsap.to('.dfta-scroll-hint', {
      opacity: 0,
      scrollTrigger: {
        ...base,
        end: 'top top+=12%',
      },
    })
    return () => {
      t1.scrollTrigger?.kill()
      t2.scrollTrigger?.kill()
      t3.scrollTrigger?.kill()
      t1.kill()
      t2.kill()
      t3.kill()
    }
  }, [ready, scrollDistance, isMobile])

  return (
    <section ref={sectionRef} className="relative bg-dfta-bg">
      <div ref={pinRef} className="relative h-screen w-full overflow-hidden">
        {isMobile ? (
          <img
            src={frameSrc(0)}
            alt=""
            className="absolute inset-0 w-full h-full object-cover scale-110 translate-y-3"
          />
        ) : (
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
        )}

        {!isMobile && !ready && (
          <div className="absolute inset-0 bg-dfta-bg flex items-center justify-center z-20">
            <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-amber/50">Loading</p>
          </div>
        )}

        <div
          ref={overlayRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              linear-gradient(to right, rgba(15,10,5,0.88) 0%, rgba(15,10,5,0.45) 42%, rgba(15,10,5,0.08) 100%),
              linear-gradient(to top, rgba(15,10,5,0.92) 0%, transparent 38%),
              radial-gradient(ellipse 60% 50% at 75% 55%, rgba(224,90,26,0.12) 0%, transparent 70%)
            `,
          }}
        />

        <div
          ref={contentRef}
          className={`absolute z-10 max-w-4xl ${
            isMobile
              ? 'bottom-[10vh] left-4 right-4'
              : 'bottom-[12vh] left-[8vw]'
          }`}
        >
          <h1
            className="font-display leading-[0.88] tracking-wide"
            style={{
              fontSize: isMobile ? 'clamp(44px, 12vw, 72px)' : 'clamp(52px, 10vw, 140px)',
              color: '#e05a1a',
              textShadow: '0 0 40px rgba(224,90,26,0.25)',
            }}
          >
            DON&apos;T FEED
            <br />
            THE ANIMALS
          </h1>
        </div>

        {!isMobile && (
          <div className="dfta-scroll-hint absolute bottom-10 right-[8vw] flex flex-col items-center gap-2.5 z-10">
            <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-amber/50">Scroll</span>
            <div
              className="w-px h-14 relative overflow-hidden"
              style={{ background: 'linear-gradient(to bottom, #e05a1a, transparent)' }}
            />
          </div>
        )}
      </div>
    </section>
  )
}
