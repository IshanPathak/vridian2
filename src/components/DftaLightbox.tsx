import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getLenis } from '../lib/scrollTo'

export interface LightboxItem {
  src: string
  w: number
  h: number
  caption?: string
}

interface Props {
  items: LightboxItem[]
  index: number | null
  onClose: () => void
  onIndex: (i: number) => void
}

export default function DftaLightbox({ items, index, onClose, onIndex }: Props) {
  const open = index !== null && items.length > 0
  const current = open ? items[index] : null

  useEffect(() => {
    if (!open) return

    const lenis = getLenis()
    lenis?.stop()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && index !== null) {
        onIndex((index - 1 + items.length) % items.length)
      }
      if (e.key === 'ArrowRight' && index !== null) {
        onIndex((index + 1) % items.length)
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      lenis?.start()
    }
  }, [open, index, items.length, onClose, onIndex])

  useEffect(() => {
    if (index === null || items.length === 0) return
    const preload = (i: number) => {
      const img = new Image()
      img.src = items[i].src
    }
    preload((index + 1) % items.length)
    preload((index - 1 + items.length) % items.length)
  }, [index, items])

  return (
    <AnimatePresence>
      {open && current && index !== null && (
        <motion.div
          className="fixed inset-0 z-[1100] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-dfta-ink/95 backdrop-blur-md"
            onClick={onClose}
          />

          <button
            type="button"
            aria-label="Previous"
            className="absolute left-0 top-0 bottom-0 w-[20vw] z-20"
            onClick={() => onIndex((index - 1 + items.length) % items.length)}
          />
          <button
            type="button"
            aria-label="Next"
            className="absolute right-0 top-0 bottom-0 w-[20vw] z-20"
            onClick={() => onIndex((index + 1) % items.length)}
          />

          <button
            type="button"
            aria-label="Previous"
            className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 z-30
                       w-10 h-10 items-center justify-center font-mono text-lg
                       text-[color:var(--dfta-bone)]/70 hover:text-[color:var(--dfta-bone)]"
            onClick={() => onIndex((index - 1 + items.length) % items.length)}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next"
            className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 z-30
                       w-10 h-10 items-center justify-center font-mono text-lg
                       text-[color:var(--dfta-bone)]/70 hover:text-[color:var(--dfta-bone)]"
            onClick={() => onIndex((index + 1) % items.length)}
          >
            ›
          </button>

          <motion.img
            key={current.src}
            src={current.src}
            alt={current.caption ?? ''}
            width={current.w}
            height={current.h}
            className="relative z-10 max-h-[86vh] max-w-[92vw] object-contain"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />

          <div className="absolute bottom-8 left-0 right-0 z-30 flex flex-col items-center gap-2 pointer-events-none">
            {current.caption && (
              <p className="font-mono text-[10px] tracking-widest uppercase text-[color:var(--dfta-bone)]/60">
                {current.caption}
              </p>
            )}
            <p className="font-mono text-[10px] tabular-nums text-[color:var(--dfta-bone)]/45">
              {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
