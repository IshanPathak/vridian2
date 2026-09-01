import { useEffect, useRef, useState } from 'react'
import SplitText from './SplitText'

/**
 * Cold open. The wordmark sits still and fades out as the page moves under it —
 * no marquee, no ticker. The only motion is the fade and a small lift.
 */
export default function HeroMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(0)

  useEffect(() => {
    let queued = false

    const measure = () => {
      queued = false
      const h = window.innerHeight || 1
      setP(Math.min(1, Math.max(0, window.scrollY / (h * 0.75))))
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
  }, [])

  return (
    <section id="hero" className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-void">
      {/* Ambient field */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(120% 90% at 50% 8%, #16301a 0%, #0a1410 42%, #050805 78%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 42% at 50% 34%, rgba(127,255,0,0.10) 0%, transparent 70%)',
          opacity: 1 - p * 0.8,
        }}
      />

      {/* Wordmark — fades and lifts away */}
      <div
        ref={wrapRef}
        className="absolute inset-x-0 top-[38%] -translate-y-1/2 flex justify-center px-[5vw]"
        style={{
          opacity: 1 - p,
          transform: `translate3d(0, ${-p * 70}px, 0)`,
          willChange: 'transform, opacity',
        }}
      >
        <h1
          className="font-display leading-[0.82] tracking-[-0.012em] text-white/[0.94] text-center whitespace-nowrap"
          style={{ fontSize: 'clamp(64px, 16.5vw, 280px)' }}
        >
          VRIDIAN
        </h1>
      </div>

      {/* Hairline register */}
      <div
        className="absolute top-[59%] left-0 right-0 h-px bg-white/12"
        style={{ opacity: 1 - p * 0.9 }}
      />

      {/* Terminal intro */}
      <div
        className="absolute right-[6vw] bottom-[14vh] max-w-[46ch] hidden sm:block"
        style={{ opacity: 1 - p * 1.15 }}
      >
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-acid/70 mb-3">
          V.03 ———————— New Delhi, India
        </p>
        <SplitText
          as="p"
          by="word"
          step={0.022}
          className="font-mono text-[11.5px] leading-[1.85] tracking-[0.06em] uppercase text-white/70"
          text="Melodic techno, live and DJ. Records on Manjumasi, Traum Schallplatten, Qilla and Air Texture. Founder of Don't Feed The Animals, a Delhi club night running since 2022."
        />
      </div>
    </section>
  )
}
