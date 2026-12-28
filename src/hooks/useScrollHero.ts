import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { HERO_SCROLL_DISTANCE, HERO_SCROLL_DISTANCE_MOBILE } from '../lib/constants'

gsap.registerPlugin(ScrollTrigger)

interface Props {
  sectionRef: RefObject<HTMLElement | null>
  pinRef: RefObject<HTMLDivElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  isMobile?: boolean
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
) {
  // True black with one soft green light behind the title. The light drifts
  // and grows a little as the page scrolls.
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)

  const cx = w * (0.5 + progress * 0.04)
  const cy = h * (0.5 - progress * 0.05)
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6)
  glow.addColorStop(0, `rgba(60,150,40,${0.3 + progress * 0.08})`)
  glow.addColorStop(0.35, `rgba(28,80,24,${0.16 + progress * 0.04})`)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
}

export function useScrollHero({ sectionRef, pinRef, canvasRef, isMobile }: Props) {
  useEffect(() => {
    const section = sectionRef.current
    const pin = pinRef.current
    if (!section || !pin) return

    const canvas = canvasRef.current
    const scrollDistance = isMobile ? HERO_SCROLL_DISTANCE_MOBILE : HERO_SCROLL_DISTANCE

    const scrollConfig = {
      trigger: section,
      start: 'top top',
      end: `+=${scrollDistance}`,
      pin,
      scrub: 0.45,
    }

    let tween: gsap.core.Tween | null = null

    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const resize = () => {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }
      let resizeRaf = 0
      const onResize = () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf)
        resizeRaf = requestAnimationFrame(resize)
      }
      resize()
      window.addEventListener('resize', onResize, { passive: true })

      const state = { progress: 0 }
      drawFrame(ctx, canvas.width, canvas.height, 0)

      tween = gsap.to(state, {
        progress: 1,
        ease: 'none',
        scrollTrigger: {
          ...scrollConfig,
          onUpdate: (self) => {
            drawFrame(ctx, canvas.width, canvas.height, self.progress)
          },
        },
      })

      return () => {
        window.removeEventListener('resize', onResize)
        if (resizeRaf) cancelAnimationFrame(resizeRaf)
        tween?.scrollTrigger?.kill()
      }
    }

    const pinOnly = ScrollTrigger.create(scrollConfig)
    return () => pinOnly.kill()
  }, [sectionRef, pinRef, canvasRef, isMobile])
}

export function heroScrollEnd(isMobile: boolean) {
  return `+=${isMobile ? HERO_SCROLL_DISTANCE_MOBILE : HERO_SCROLL_DISTANCE}`
}
