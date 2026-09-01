import { useEffect, useRef, useState, type ElementType } from 'react'

interface Props {
  text: string
  as?: ElementType
  className?: string
  /** Seconds added per character. Lower = snappier. */
  step?: number
  /** Split by word instead of character — right for long body copy. */
  by?: 'char' | 'word'
  delay?: number
}

/**
 * Splits text into spans carrying --i, so the reveal staggers through the line.
 * Same idea as Splitting.js: the DOM carries the index, CSS carries the timing.
 */
export default function SplitText({
  text,
  as: Tag = 'span',
  className = '',
  step = 0.016,
  by = 'char',
  delay = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.18 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const units = by === 'char' ? Array.from(text) : text.split(/(\s+)/)

  return (
    <Tag ref={ref} className={`vr-split ${shown ? 'is-in' : ''} ${className}`}>
      {units.map((u, i) => (
        <span
          key={`${u}-${i}`}
          className="vr-split__u"
          style={{ transitionDelay: `${delay + i * step}s` }}
          aria-hidden={false}
        >
          {u === ' ' ? ' ' : u}
        </span>
      ))}
    </Tag>
  )
}
