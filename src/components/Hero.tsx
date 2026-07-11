import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useScrollHero, heroScrollEnd } from '../hooks/useScrollHero'

gsap.registerPlugin(ScrollTrigger)

interface Props {
  isMobile: boolean
}

export default function Hero({ isMobile }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useScrollHero({
    sectionRef,
    pinRef,
    canvasRef,
    isMobile,
  })

  useEffect(() => {
    if (!sectionRef.current || !contentRef.current || !overlayRef.current) return

    const end = heroScrollEnd(isMobile)
    const base = {
      trigger: sectionRef.current,
      start: 'top top',
      end,
      scrub: 0.45,
    }

    gsap.fromTo(
      contentRef.current,
      { opacity: 1, y: 0 },
      { opacity: 0, y: -40, scrollTrigger: base },
    )

    gsap.fromTo(
      overlayRef.current,
      { opacity: 1 },
      { opacity: 0.4, scrollTrigger: base },
    )

    gsap.to('.hero-scroll-hint', {
      opacity: 0,
      scrollTrigger: {
        ...base,
        end: 'top top+=12%',
      },
    })
  }, [isMobile])

  return (
    <section ref={sectionRef} id="hero" className="relative bg-void">
      <div ref={pinRef} className="relative h-screen w-full overflow-hidden">
        {isMobile ? (
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse at 30% 50%, rgba(26,58,26,0.5) 0%, #050805 70%)',
            }}
          />
        ) : (
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
        )}

        <div
          ref={overlayRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              linear-gradient(to right, rgba(5,8,5,0.82) 0%, rgba(5,8,5,0.4) 45%, rgba(5,8,5,0.05) 100%),
              linear-gradient(to top, rgba(5,8,5,0.9) 0%, transparent 35%)
            `,
          }}
        />

        <div ref={contentRef} className="hero-content absolute bottom-[12vh] left-[8vw] z-10">
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-acid mb-4">
            New Delhi — Melodic Techno
          </span>
          <h1
            className="font-display leading-[0.85] tracking-wide text-white/90"
            style={{ fontSize: 'clamp(100px, 18vw, 260px)' }}
          >
            VRIDIAN
          </h1>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-green-muted mt-4">
            Melancholic Melodies / Driving Grooves
          </p>
        </div>

        <div className="hero-scroll-hint absolute bottom-10 right-[8vw] flex flex-col items-center gap-2.5 z-10">
          <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-green-muted">Scroll</span>
          <div
            className="w-px h-14 relative overflow-hidden"
            style={{ background: 'linear-gradient(to bottom, #7fff00, transparent)' }}
          />
        </div>
      </div>
    </section>
  )
}
