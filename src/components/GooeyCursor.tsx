import { useEffect, useRef, useState } from 'react'

const BOX_COUNT = 60
const BOX_SIZE = 28
/** Higher = the tail snaps back faster. Each box chases the one ahead of it. */
const CHASE = 0.72

interface Point { x: number; y: number }

/**
 * Liquid trailing cursor.
 *
 * A stack of small squares each lagging the one ahead of it, fused into a single
 * blob by an SVG gaussian-blur + alpha-contrast filter. The whole layer is
 * mix-blend-mode: difference, so it inverts whatever is under it and never has
 * to be recoloured per section.
 */
export default function GooeyCursor() {
  const layerRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const boxRefs = useRef<HTMLDivElement[]>([])
  const points = useRef<Point[]>([])
  const target = useRef<Point>({ x: -300, y: -300 })
  const raf = useRef<number | null>(null)
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState<string | null>(null)
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setEnabled(fine && !still)
  }, [])

  useEffect(() => {
    if (!enabled) return

    points.current = Array.from({ length: BOX_COUNT }, () => ({ x: -300, y: -300 }))

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX
      target.current.y = e.clientY
      setHidden(false)

      const el = e.target as HTMLElement | null
      if (!el || typeof el.closest !== 'function') return
      const off = el.closest('[data-cursor="off"]')
      if (off) {
        setHidden(true)
        setLabel(null)
        return
      }
      const tagged = el.closest('[data-cursor-label]') as HTMLElement | null
      setLabel(tagged?.dataset.cursorLabel ?? null)
    }

    const onLeave = () => setHidden(true)

    const tick = () => {
      const pts = points.current
      for (let i = 0; i < pts.length; i++) {
        const lead = i === 0 ? target.current : pts[i - 1]
        pts[i].x += (lead.x - pts[i].x) * CHASE
        pts[i].y += (lead.y - pts[i].y) * CHASE
        const box = boxRefs.current[i]
        if (box) {
          // Squares taper toward the tail so the blob reads as a comet, not a snake.
          const s = 1 - Math.pow(i / pts.length, 0.8) * 0.8
          box.style.transform =
            `translate3d(${pts[i].x - BOX_SIZE / 2}px, ${pts[i].y - BOX_SIZE / 2}px, 0) scale(${s})`
        }
      }
      const head = pts[0]
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${head.x + 26}px, ${head.y + 18}px, 0)`
      }
      raf.current = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    raf.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.removeEventListener('pointerleave', onLeave)
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <svg width="0" height="0" aria-hidden className="absolute pointer-events-none">
        <defs>
          <filter id="vr-gooey">
            <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="8" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div
        ref={layerRef}
        aria-hidden
        className="fixed inset-0 z-[99] pointer-events-none mix-blend-difference"
        style={{ opacity: hidden ? 0 : 1, transition: 'opacity 260ms ease' }}
      >
        <div className="absolute inset-0" style={{ filter: 'url(#vr-gooey)' }}>
          {Array.from({ length: BOX_COUNT }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                if (el) boxRefs.current[i] = el
              }}
              className="absolute top-0 left-0"
              style={{
                width: BOX_SIZE,
                height: BOX_SIZE,
                background: '#ffffff',
                willChange: 'transform',
              }}
            />
          ))}
        </div>
      </div>

      <div
        ref={labelRef}
        aria-hidden
        className="fixed top-0 left-0 z-[100] pointer-events-none font-mono uppercase
                   text-[9px] tracking-[0.22em] text-white/85"
        style={{
          opacity: label && !hidden ? 1 : 0,
          transition: 'opacity 200ms ease',
          textShadow: '0 1px 8px rgba(0,0,0,0.85)',
        }}
      >
        {label}
      </div>
    </>
  )
}
