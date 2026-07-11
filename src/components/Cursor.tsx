import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.innerWidth < 768) return

    let mouseX = 0
    let mouseY = 0
    let ringX = 0
    let ringY = 0
    let raf = 0

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      if (dotRef.current) {
        dotRef.current.style.left = `${mouseX}px`
        dotRef.current.style.top = `${mouseY}px`
      }
    }
    document.addEventListener('mousemove', onMove)

    const tick = () => {
      ringX += (mouseX - ringX) * 0.12
      ringY += (mouseY - ringY) * 0.12
      if (ringRef.current) {
        ringRef.current.style.left = `${ringX}px`
        ringRef.current.style.top = `${ringY}px`
      }
      raf = requestAnimationFrame(tick)
    }
    tick()

    const addHover = () => document.body.classList.add('cursor-hover')
    const rmHover = () => document.body.classList.remove('cursor-hover')
    const hoverables = document.querySelectorAll('a, button, [data-hover]')
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', addHover)
      el.addEventListener('mouseleave', rmHover)
    })

    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
      hoverables.forEach((el) => {
        el.removeEventListener('mouseenter', addHover)
        el.removeEventListener('mouseleave', rmHover)
      })
    }
  }, [])

  if (typeof window !== 'undefined' && window.innerWidth < 768) return null

  return (
    <>
      <div
        ref={dotRef}
        className="fixed w-1.5 h-1.5 rounded-full pointer-events-none z-[10000] -translate-x-1/2 -translate-y-1/2 hidden md:block"
        style={{
          background: '#7fff00',
          boxShadow: '0 0 8px #7fff00, 0 0 20px rgba(127,255,0,0.4)',
        }}
      />
      <div
        ref={ringRef}
        className="cursor-ring fixed w-8 h-8 rounded-full border pointer-events-none z-[10000]
                   -translate-x-1/2 -translate-y-1/2 transition-[width,height,opacity] duration-300 hidden md:block"
        style={{ borderColor: 'rgba(127,255,0,0.5)' }}
      />
    </>
  )
}
