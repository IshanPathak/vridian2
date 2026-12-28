import { useRef, useState } from 'react'
import { useScrollProgress } from '../hooks/useScrollProgress'
import Tilt from './Tilt'

/**
 * Drop files at these paths and they appear. Until then each tile renders as a
 * labelled placeholder, so the section is safe to ship half-filled.
 * Live shots only — DFTA has its own page.
 */
const SHOTS = [
  { src: '/assets/images/live/live-01.jpg', caption: 'Summer House Café · New Delhi' },
  { src: '/assets/images/live/live-02.jpg', caption: 'Afterlight by Rêve · Delhi NCR' },
  { src: '/assets/images/live/live-03.jpg', caption: 'Bud&Loft · New Delhi' },
  { src: '/assets/images/live/live-04.jpg', caption: 'Khar Social · Mumbai' },
  { src: '/assets/images/live/live-05.jpg', caption: 'The Daily All Day · Pune' },
  { src: '/assets/images/live/live-06.jpg', caption: 'Studio · New Delhi' },
]

function Shot({ src, caption, index }: { src: string; caption: string; index: number }) {
  const [failed, setFailed] = useState(false)

  return (
    <Tilt max={6} className="shrink-0 w-[68vw] sm:w-[46vw] lg:w-[32vw] max-w-[560px] aspect-[4/3]">
      <figure
        className="relative w-full h-full rounded-2xl border border-white/10 overflow-hidden bg-white/[0.03]"
        data-cursor-label="Live"
      >
        {failed ? (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{
              background:
                'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 10px, transparent 10px 20px)',
            }}
          >
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/35">
              Photo {String(index + 1).padStart(2, '0')}
            </span>
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/20">
              Awaiting asset
            </span>
          </div>
        ) : (
          <img
            src={src}
            alt={caption}
            onError={() => setFailed(true)}
            loading="lazy"
            decoding="async"
            className="vr-tilt-img absolute inset-0 w-full h-full object-cover"
          />
        )}

        <figcaption
          className="absolute inset-x-0 bottom-0 px-4 py-3 font-mono text-[9px] tracking-[0.2em]
                     uppercase text-white/70"
          style={{ background: 'linear-gradient(to top, rgba(5,8,5,0.9), transparent)' }}
        >
          <span className="text-acid/80 mr-3">{String(index + 1).padStart(2, '0')}</span>
          {caption}
        </figcaption>
      </figure>
    </Tilt>
  )
}

export default function PhotoStrip() {
  const holdRef = useRef<HTMLDivElement>(null)
  const p = useScrollProgress(holdRef)

  // Held for two screens, so the strip has room to travel.
  const shift = -p * 62

  return (
    <section className="relative bg-void">
      <div ref={holdRef} className="relative h-[240vh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-center">
          <div className="px-[6vw] flex items-baseline justify-between mb-8">
            <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70">
              On stage
            </p>
            <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/25 tabular-nums">
              {String(Math.min(SHOTS.length, Math.floor(p * SHOTS.length) + 1)).padStart(2, '0')} /{' '}
              {String(SHOTS.length).padStart(2, '0')}
            </p>
          </div>

          <div
            className="flex gap-5 sm:gap-7 px-[6vw] w-max will-change-transform"
            style={{ transform: `translate3d(${shift}vw, 0, 0)` }}
          >
            {SHOTS.map((s, i) => (
              <Shot key={s.src} src={s.src} caption={s.caption} index={i} />
            ))}
          </div>

          <div className="px-[6vw] mt-8">
            <div className="h-px bg-white/10 relative">
              <div
                className="absolute left-0 top-0 h-px bg-acid origin-left"
                style={{ width: `${Math.round(p * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
