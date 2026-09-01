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
  ctx.clearRect(0, 0, w, h)

  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#050805')
  bg.addColorStop(0.5 + progress * 0.15, '#0a120a')
  bg.addColorStop(1, '#080f08')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const cx = w * (0.55 + progress * 0.08)
  const cy = h * (0.42 - progress * 0.06)
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.45)
  glow.addColorStop(0, `rgba(74,124,74,${0.12 + progress * 0.06})`)
  glow.addColorStop(0.4, `rgba(30,61,30,${0.06 + progress * 0.03})`)
  glow.addColorStop(1, 'rgba(5,8,5,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  const lineCount = 12
  ctx.lineWidth = 1
  for (let i = 0; i < lineCount; i++) {
    const t = i / lineCount
    const offset = progress * w * 0.15
    const x = w * t + Math.sin(progress * Math.PI * 2 + i) * 40 - offset
    const alpha = 0.04 + t * 0.05

    ctx.strokeStyle = `rgba(74,124,74,${alpha})`
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x - w * 0.12, h)
    ctx.stroke()
  }

  const horizonY = h * (0.62 + progress * 0.08)
  const horizon = ctx.createLinearGradient(0, horizonY - h * 0.2, 0, h)
  horizon.addColorStop(0, 'rgba(127,255,0,0)')
  horizon.addColorStop(0.5, `rgba(127,255,0,${0.02 + progress * 0.02})`)
  horizon.addColorStop(1, 'rgba(5,8,5,0)')
  ctx.fillStyle = horizon
  ctx.fillRect(0, horizonY - h * 0.2, w, h * 0.4)

  const gridY = horizonY
  ctx.strokeStyle = `rgba(45,90,39,${0.06 + progress * 0.04})`
  for (let i = 0; i < 8; i++) {
    const gx = w * (i / 7) + progress * 30
    ctx.beginPath()
    ctx.moveTo(gx, gridY)
    ctx.lineTo(gx - w * 0.25, h)
    ctx.stroke()
  }
  for (let i = 0; i < 5; i++) {
    const gy = gridY + (h - gridY) * (i / 4)
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.lineTo(w, gy + progress * 20)
    ctx.stroke()
  }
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
