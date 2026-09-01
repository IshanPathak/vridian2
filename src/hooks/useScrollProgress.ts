import { useEffect, useState, type RefObject } from 'react'

/**
 * 0 → 1 as the element travels from entering the bottom of the viewport to
 * leaving the top. Cheap alternative to a ScrollTrigger for pure translate work.
 */
export function useScrollProgress(ref: RefObject<HTMLElement>) {
  const [p, setP] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let queued = false

    const measure = () => {
      queued = false
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const total = r.height + vh
      const travelled = vh - r.top
      setP(Math.min(1, Math.max(0, travelled / total)))
    }

    const onScroll = () => {
      if (queued) return
      queued = true
      raf = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [ref])

  return p
}
