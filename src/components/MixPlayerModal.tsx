import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { canEmbed, detectPlatform, youTubeStartLabel } from '../lib/mediaEmbeds'
import { safeUrl } from '../lib/safeUrl'
import type { MixLink } from '../types/content'
import MediaEmbed from './MediaEmbed'

interface Props {
  mix: MixLink | null
  onClose: () => void
}

export default function MixPlayerModal({ mix, onClose }: Props) {
  useEffect(() => {
    if (!mix) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [mix, onClose])

  const embeddable = mix ? canEmbed(mix.href) : false
  const timestamp = mix ? youTubeStartLabel(mix.href) : null
  const isYouTube = mix ? detectPlatform(mix.href) === 'youtube' : false

  return (
    <AnimatePresence>
      {mix && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-[4vw]">
          <motion.button
            type="button"
            aria-label="Close player"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-void/92 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mix-player-title"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-[2001] w-full max-w-3xl border border-green-dark bg-deep shadow-[0_0_60px_rgba(0,0,0,0.6)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-green-dark">
              <div className="min-w-0 pr-2">
                {mix.type && (
                  <span className="block font-mono text-[9px] tracking-[0.2em] uppercase text-green-muted mb-1.5">
                    {mix.type}
                    {timestamp ? ` · starts @ ${timestamp}` : ''}
                  </span>
                )}
                <h3 id="mix-player-title" className="font-body text-sm sm:text-base text-white/90 leading-snug">
                  {mix.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 font-mono text-[10px] tracking-widest uppercase text-green-muted hover:text-acid border border-green-dark hover:border-acid px-3 py-1.5 transition-colors"
              >
                Close
              </button>
            </div>

            <div className="p-4 sm:p-5">
              {embeddable ? (
                <MediaEmbed
                  url={mix.href}
                  title={mix.title}
                  height={isYouTube ? undefined : 340}
                  visual={detectPlatform(mix.href) === 'soundcloud' && mix.href.includes('/sets/')}
                />
              ) : (
                <p className="font-mono text-[11px] text-green-muted py-8 text-center">
                  This mix opens on an external platform.
                </p>
              )}

              <a
                href={safeUrl(mix.href, '#')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 font-mono text-[9px] tracking-widest uppercase text-green-muted hover:text-acid transition-colors"
              >
                Open on platform ↗
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
