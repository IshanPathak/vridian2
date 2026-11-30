import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useScrollHero, heroScrollEnd } from '../hooks/useScrollHero'
import AsciiField from './AsciiField'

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
              radial-gradient(ellipse at 50% 58%, rgba(5,8,5,0.05) 0%, rgba(5,8,5,0.55) 82%),
              linear-gradient(to top, rgba(5,8,5,0.9) 0%, transparent 38%)
            `,
          }}
        />

        {/* Live layer: a large ASCII synth that plays itself */}
        <AsciiField className="absolute inset-0 pointer-events-none" />

        <div
          ref={contentRef}
          className="hero-content absolute inset-x-0 top-1/2 -translate-y-1/2 z-10
                     flex flex-col items-center justify-center text-center px-[6vw]"
        >
          <h1
            className="font-display leading-[0.85] tracking-wide text-white/90"
            style={{ fontSize: 'clamp(56px, 15vw, 240px)' }}
          >
            VRIDIAN
          </h1>
        </div>

      </div>
    </section>
  )
}
