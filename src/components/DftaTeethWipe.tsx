import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { DFTA_EDITIONS } from '../lib/dftaMedia'

gsap.registerPlugin(ScrollTrigger)

interface Props {
  isMobile: boolean
}

/** Triangular fang path spanning full viewport width */
function buildJawPath(yBase: number, pointing: 'down' | 'up', count = 18): string {
  const toothW = 100 / count
  const height = 22
  const parts: string[] = [`M 0 ${yBase}`]
  for (let i = 0; i < count; i++) {
    const x0 = i * toothW
    const x1 = x0 + toothW / 2
    const x2 = x0 + toothW
    const tip = pointing === 'down' ? yBase + height : yBase - height
    parts.push(`L ${x0} ${yBase} L ${x1} ${tip} L ${x2} ${yBase}`)
  }
  parts.push(`L 100 ${yBase} L 100 ${pointing === 'down' ? 0 : 100} L 0 ${pointing === 'down' ? 0 : 100} Z`)
  return parts.join(' ')
}

export default function DftaTeethWipe({ isMobile }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const upperRef = useRef<SVGGElement>(null)
  const lowerRef = useRef<SVGGElement>(null)

  useEffect(() => {
    if (isMobile) return
    const upper = upperRef.current
    const lower = lowerRef.current
    if (!upper || !lower) return

    const mm = gsap.matchMedia()
    const triggers: ScrollTrigger[] = []

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      DFTA_EDITIONS.forEach((edition, i) => {
        if (i === 0) return
        const el = document.querySelector(`[data-edition="${edition.slug}"]`)
        if (!el) return

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'top 40%',
            scrub: 0.35,
          },
        })

        // Close to ~85%, then reopen as section settles
        tl.fromTo(upper, { yPercent: -100 }, { yPercent: -15, ease: 'none' }, 0)
        tl.fromTo(lower, { yPercent: 100 }, { yPercent: 15, ease: 'none' }, 0)
        tl.to(upper, { yPercent: -100, ease: 'none' }, 0.55)
        tl.to(lower, { yPercent: 100, ease: 'none' }, 0.55)

        if (tl.scrollTrigger) triggers.push(tl.scrollTrigger)
      })
    })

    return () => {
      triggers.forEach((t) => t.kill())
      mm.revert()
    }
  }, [isMobile])

  if (isMobile) return null

  const upperPath = buildJawPath(100, 'down')
  const lowerPath = buildJawPath(0, 'up')

  return (
    <svg
      ref={svgRef}
      className="fixed inset-0 z-[900] pointer-events-none w-full h-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <g ref={upperRef} style={{ transform: 'translateY(-100%)' }}>
        <path d={upperPath} fill="var(--dfta-bg)" />
      </g>
      <g ref={lowerRef} style={{ transform: 'translateY(100%)' }}>
        <path d={lowerPath} fill="var(--dfta-bg)" />
      </g>
    </svg>
  )
}
