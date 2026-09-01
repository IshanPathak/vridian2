import { useEffect, useRef, useState } from 'react'

const SEGMENTS = 20
const HEAD_SIZE = 26
const TAIL_SIZE = 5
/** Lag per link. Lower = longer, looser tail. */
const CHASE = 0.44

/**
 * Square snake pointer.
 *
 * A chain of hard-edged squares, each chasing the one ahead of it and shrinking
 * toward the tail. No blur and no metaball filter — the segments stay square, so
 * it reads as a jointed trail rather than liquid. The layer is difference-blended,
 * so it inverts whatever is beneath it and never needs recolouring per section.
 */
export default function PointerSquare() {
  const boxes = useRef<(HTMLDivElement | null)[]>([])
  const labelRef = useRef<HTMLDivElement>(null)
  const points = useRef<{ x: number; y: number }[]>([])
  const target = useRef({ x: -300, y: -300 })
  const raf = useRef<number | null>(null)

  const [enabled, setEnabled] = useState(false)
  const [hidden, setHidden] = useState(true)
  const [label, setLabel] = useState<string | null>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setEnabled(fine && !still)
  }, [])

  useEffect(() => {
    if (!enabled) return

    points.current = Array.from({ length: SEGMENTS }, () => ({ x: -300, y: -300 }))

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX
      target.current.y = e.clientY
      setHidden(false)

      const el = e.target as HTMLElement | null
      if (!el || typeof el.closest !== 'function') return
      if (el.closest('[data-cursor="off"]')) {
        setHidden(true)
        setLabel(null)
        setActive(false)
        return
      }
      const tagged = el.closest('[data-cursor-label]') as HTMLElement | null
      setLabel(tagged?.dataset.cursorLabel ?? null)
      setActive(Boolean(el.closest('a, button, [data-cursor-label]')))
    }

    const onLeave = () => setHidden(true)

    const tick = () => {
      const pts = points.current
      for (let i = 0; i < pts.length; i++) {
        const lead = i === 0 ? target.current : pts[i - 1]
        pts[i].x += (lead.x - pts[i].x) * CHASE
        pts[i].y += (lead.y - pts[i].y) * CHASE
        const box = boxes.current[i]
        if (box) {
          box.style.transform =
            `translate3d(${pts[i].x}px, ${pts[i].y}px, 0) translate(-50%, -50%)`
        }
      }
      if (labelRef.current) {
        labelRef.current.style.transform =
          `translate3d(${pts[0].x + 26}px, ${pts[0].y + 18}px, 0)`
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
      <div
        aria-hidden
        className="fixed inset-0 z-[99] pointer-events-none mix-blend-difference"
        style={{ opacity: hidden ? 0 : 1, transition: 'opacity 220ms ease' }}
      >
        {Array.from({ length: SEGMENTS }).map((_, i) => {
          const t = i / (SEGMENTS - 1)
          const size = HEAD_SIZE - (HEAD_SIZE - TAIL_SIZE) * Math.pow(t, 0.75)
          const head = i === 0
          return (
            <div
              key={i}
              ref={(el) => {
                boxes.current[i] = el
              }}
              className="absolute top-0 left-0"
              style={{
                width: head && active ? size + 14 : size,
                height: head && active ? size + 14 : size,
                background: head && active ? 'transparent' : '#ffffff',
                border: head && active ? '2px solid #ffffff' : 'none',
                willChange: 'transform',
                transition:
                  'width 200ms cubic-bezier(0.16,1,0.3,1), height 200ms cubic-bezier(0.16,1,0.3,1)',
              }}
            />
          )
        })}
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
