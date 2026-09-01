import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { setLenis } from '../lib/scrollTo'

gsap.registerPlugin(ScrollTrigger)

function isEmbeddedView() {
  try {
    return window.self !== window.top
  } catch {
    return true
  }
}

export function useLenis() {
  useEffect(() => {
    // Skip refreshes caused only by the mobile browser chrome hiding/showing —
    // same content, no need to re-measure every pinned/scrubbed section.
    ScrollTrigger.config({ ignoreMobileResize: true })

    if (isEmbeddedView()) {
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })
    setLenis(lenis)

    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    ScrollTrigger.scrollerProxy(document.documentElement, {
      scrollTop(value) {
        if (arguments.length && value !== undefined) {
          lenis.scrollTo(value, { immediate: true })
        }
        return lenis.scroll
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        }
      },
    })

    const onLenisRefresh = () => lenis.resize()
    ScrollTrigger.addEventListener('refresh', onLenisRefresh)

    const refresh = () => ScrollTrigger.refresh()
    refresh()
    window.addEventListener('load', refresh)

    return () => {
      window.removeEventListener('load', refresh)
      ScrollTrigger.removeEventListener('refresh', onLenisRefresh)
      ScrollTrigger.scrollerProxy(document.documentElement, {})
      setLenis(null)
      lenis.destroy()
      gsap.ticker.remove(raf)
    }
  }, [])
}

export function refreshScroll() {
  ScrollTrigger.refresh()
}
