import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { DFTA_BRAND, DFTA_CREATURE_NAMES } from '../lib/dftaMedia'

gsap.registerPlugin(ScrollTrigger)

export default function DftaMarquee() {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const mm = gsap.matchMedia()

    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        if (context.conditions?.reduce) return

        const loop = gsap.to(track, {
          xPercent: -50,
          duration: 20,
          ease: 'none',
          repeat: -1,
        })

        const st = ScrollTrigger.create({
          onUpdate: (self) => {
            const v = self.getVelocity()
            const scale = gsap.utils.clamp(-3, 3, v / 800)
            loop.timeScale(scale === 0 ? 1 : scale)
          },
        })

        return () => {
          loop.kill()
          st.kill()
        }
      },
    )

    return () => mm.revert()
  }, [])

  const items = [...DFTA_CREATURE_NAMES, ...DFTA_CREATURE_NAMES]

  return (
    <div
      className="relative overflow-hidden border-y py-4 md:py-6"
      style={{
        borderColor: 'color-mix(in srgb, var(--dfta-accent) 25%, transparent)',
        background: 'color-mix(in srgb, var(--dfta-bg) 80%, #000)',
      }}
      aria-hidden
    >
      <div ref={trackRef} className="flex w-max items-center gap-8 md:gap-12 will-change-transform">
        {items.map((name, i) => (
          <span key={`${name}-${i}`} className="flex items-center gap-8 md:gap-12 shrink-0">
            <span
              className="font-display leading-none"
              style={{
                fontSize: 'clamp(40px, 6vw, 90px)',
                WebkitTextStroke: '1px var(--dfta-accent)',
                color: 'transparent',
              }}
            >
              {name}
            </span>
            <img
              src={DFTA_BRAND.jawsPlain}
              alt=""
              className="w-7 h-7 md:w-9 md:h-9 opacity-70 object-contain"
              width={36}
              height={36}
            />
          </span>
        ))}
      </div>
    </div>
  )
}
