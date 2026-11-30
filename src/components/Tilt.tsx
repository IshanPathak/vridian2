import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'

interface Props {
  children: ReactNode
  /** Layout classes for the outer box (width, aspect, grid placement). */
  className?: string
  style?: CSSProperties
  /** Maximum rotation, in degrees. */
  max?: number
  /** How far the card rises toward the viewer on hover, in px. */
  lift?: number
  /** Light that follows the pointer across the card. */
  glare?: boolean
  /** Flip up from the floor the first time the card scrolls into view. */
  reveal?: boolean
  /** Entrance delay in seconds. Pass the grid index × a step to stagger. */
  delay?: number
}

/** How long the entrance takes before the card hands over to the pointer. */
const REVEAL_MS = 900

/**
 * 3D card.
 *
 * The outer box holds the perspective and never moves, so it gives a steady
 * hit area. The inner body rotates toward the pointer and rises on hover.
 * All motion runs through CSS variables (see `.vr-tilt` in index.css), so a
 * pointer move writes six numbers and causes no React render.
 *
 * Children can join in:
 *   className="vr-tilt-img"       image drifts against the pointer (far layer)
 *   className="vr-tilt-float"     text drifts with the pointer (near layer)
 *
 * Touch devices get the entrance only. Reduced-motion gets neither.
 */
export default function Tilt({
  children,
  className = '',
  style,
  max = 9,
  lift = 18,
  glare = true,
  reveal = true,
  delay = 0,
}: Props) {
  const outerRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const canTilt = useRef(false)

  useEffect(() => {
    const outer = outerRef.current
    if (!outer) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    canTilt.current =
      !still && window.matchMedia('(hover: hover) and (pointer: fine)').matches

    if (!reveal || still) {
      outer.classList.add('is-in', 'is-live')
      return
    }

    let timer = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        outer.classList.add('is-in')
        // The entrance uses a slow transition. Swap to the fast one after it
        // ends, or the card would trail far behind the pointer.
        timer = window.setTimeout(
          () => outer.classList.add('is-live'),
          REVEAL_MS + delay * 1000,
        )
      },
      { threshold: 0.15 },
    )
    io.observe(outer)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [reveal, delay])

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const outer = outerRef.current
    const body = bodyRef.current
    if (!canTilt.current || !outer || !body || e.pointerType === 'touch') return

    const r = outer.getBoundingClientRect()
    // 0 → 1 across the card, then −1 → 1 from its centre.
    const u = (e.clientX - r.left) / r.width
    const v = (e.clientY - r.top) / r.height
    const px = u * 2 - 1
    const py = v * 2 - 1

    const s = body.style
    s.setProperty('--rx', `${(-py * max).toFixed(2)}deg`)
    s.setProperty('--ry', `${(px * max).toFixed(2)}deg`)
    s.setProperty('--px', px.toFixed(3))
    s.setProperty('--py', py.toFixed(3))
    s.setProperty('--gx', `${(u * 100).toFixed(1)}%`)
    s.setProperty('--gy', `${(v * 100).toFixed(1)}%`)
    s.setProperty('--hover', '1')
    outer.classList.add('is-hot')
  }

  const onLeave = () => {
    const body = bodyRef.current
    if (!body) return
    const s = body.style
    s.setProperty('--rx', '0deg')
    s.setProperty('--ry', '0deg')
    s.setProperty('--px', '0')
    s.setProperty('--py', '0')
    s.setProperty('--hover', '0')
    outerRef.current?.classList.remove('is-hot')
  }

  return (
    <div
      ref={outerRef}
      className={`vr-tilt ${reveal ? 'vr-tilt--reveal' : ''} ${className}`}
      style={{ ...style, '--tilt-delay': `${delay}s`, '--lift': `${lift}px` } as CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerCancel={onLeave}
    >
      <div ref={bodyRef} className="vr-tilt__body">
        {children}
        {glare && <span aria-hidden className="vr-tilt__glare" />}
      </div>
    </div>
  )
}
