import { useEffect, useRef, type RefObject } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface CropOptions {
  scale?: number
  offsetY?: number
}

interface Props {
  sectionRef: RefObject<HTMLElement | null>
  pinRef: RefObject<HTMLDivElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  frames: HTMLImageElement[]
  totalFrames: number
  scrollDistance: string
  scrub?: number
  crop?: CropOptions
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  crop: CropOptions = {},
) {
  if (!img.complete || !img.naturalWidth) return

  const zoom = crop.scale ?? 1
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom
  const sw = img.naturalWidth * scale
  const sh = img.naturalHeight * scale
  const offsetY = crop.offsetY ?? 0

  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(img, (w - sw) / 2, (h - sh) / 2 + offsetY, sw, sh)
}

export function useFrameSequence({
  sectionRef,
  pinRef,
  canvasRef,
  frames,
  totalFrames,
  scrollDistance,
  scrub = 0.45,
  crop,
}: Props) {
  const currentFrameRef = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    const pin = pinRef.current
    const canvas = canvasRef.current
    if (!section || !pin || !canvas || frames.length === 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      drawCover(ctx, frames[currentFrameRef.current], canvas.width, canvas.height, crop)
    }

    let resizeRaf = 0
    const onResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(resize)
    }
    resize()
    window.addEventListener('resize', onResize, { passive: true })

    const state = { frame: 0 }
    drawCover(ctx, frames[0], canvas.width, canvas.height, crop)

    const tween = gsap.to(state, {
      frame: totalFrames - 1,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: `+=${scrollDistance}`,
        pin,
        scrub,
        onUpdate: (self) => {
          const idx = Math.min(
            totalFrames - 1,
            Math.round(self.progress * (totalFrames - 1)),
          )
          if (idx === currentFrameRef.current) return
          currentFrameRef.current = idx
          drawCover(ctx, frames[idx], canvas.width, canvas.height, crop)
        },
      },
    })

    return () => {
      window.removeEventListener('resize', onResize)
      if (resizeRaf) cancelAnimationFrame(resizeRaf)
      tween.scrollTrigger?.kill()
    }
  }, [sectionRef, pinRef, canvasRef, frames, totalFrames, scrollDistance, scrub, crop])
}

export function frameScrollEnd(scrollDistance: string) {
  return `+=${scrollDistance}`
}
