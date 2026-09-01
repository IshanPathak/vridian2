import { useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useContent } from '../context/ContentContext'
import { parseGigDate, formatGigDate, gigDateToEventLabel } from '../lib/gigDates'
import { DFTA_POSTERS, type DftaPoster } from '../lib/dftaMedia'
import { safeUrl } from '../lib/safeUrl'
import type { Gig } from '../types/content'

function featuredPosterForGig(date: string): DftaPoster | undefined {
  const label = gigDateToEventLabel(date)
  if (!label) return undefined
  const posters = DFTA_POSTERS.filter((p) => p.event === label)
  if (posters.length === 0) return undefined
  const priority = ['Flyer', 'Poster', 'Event Cover', 'IG Post', 'District', 'IG Story', 'A3 Poster']
  for (const kind of priority) {
    const found = posters.find((p) => p.kind === kind)
    if (found) return found
  }
  return posters[0]
}

function GigRow({
  ev,
  i,
  onHoverPoster,
}: {
  ev: Gig
  i: number
  onHoverPoster: (poster: DftaPoster | null, x: number, y: number) => void
}) {
  const bundled = !ev.past ? featuredPosterForGig(ev.date) : undefined
  const poster: DftaPoster | undefined = bundled
    ? bundled
    : ev.posterUrl && !ev.past
      ? {
          src: ev.posterUrl,
          thumb: ev.posterUrl,
          kind: 'Poster',
          event: '',
          w: 1,
          h: 1,
        }
      : undefined

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: i * 0.06, duration: 0.6 }}
      onMouseEnter={(e) => {
        if (poster) onHoverPoster(poster, e.clientX, e.clientY)
      }}
      onMouseMove={(e) => {
        if (poster) onHoverPoster(poster, e.clientX, e.clientY)
      }}
      onMouseLeave={() => onHoverPoster(null, 0, 0)}
      className={`grid grid-cols-[minmax(72px,auto)_minmax(0,1fr)_auto] items-center gap-3 sm:gap-6
                  py-4 sm:py-5 border-b border-green-dark transition-colors duration-300 hover:border-acid-dim
                  ${ev.past ? 'opacity-45' : 'opacity-100'}
                  ${poster ? 'cursor-none' : ''}`}
    >
      <span className="font-mono text-[11px] sm:text-xs text-green-muted tabular-nums text-left shrink-0">
        {formatGigDate(ev.date)}
      </span>
      <div className="min-w-0 text-left overflow-hidden">
        <p className="font-body font-semibold text-sm tracking-wide text-white/90 truncate">
          {ev.artists}
        </p>
        <p className="font-mono text-[10px] text-green-muted mt-0.5 truncate">
          {ev.venue}
          {ev.time ? ` — ${ev.time}` : ''}
        </p>
        {ev.notes && !ev.past && (
          <p className="font-mono text-[10px] text-green-dark mt-1 truncate">{ev.notes}</p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1.5 sm:gap-2 shrink-0">
        {safeUrl(ev.ticketUrl) && !ev.past && (
          <a
            href={safeUrl(ev.ticketUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[10px] tracking-widest uppercase text-acid hover:underline min-h-8 inline-flex items-center"
            onClick={(e) => e.stopPropagation()}
          >
            Tickets
          </a>
        )}
        <span
          className={`font-mono text-[10px] tracking-widest uppercase px-2 py-1.5 border whitespace-nowrap
                      ${ev.past ? 'text-green-dark border-green-dark/40' : 'text-acid border-acid/30'}`}
        >
          {ev.past ? 'Past' : 'Upcoming'}
        </span>
      </div>
    </motion.div>
  )
}

export default function Gigs() {
  const { content } = useContent()
  const [hover, setHover] = useState<{ poster: DftaPoster; x: number; y: number } | null>(null)
  const pos = useRef({ x: 0, y: 0 })

  const { upcoming, past } = useMemo(() => {
    const byDateAsc = (a: Gig, b: Gig) =>
      (parseGigDate(a.date)?.getTime() ?? 0) - (parseGigDate(b.date)?.getTime() ?? 0)
    const gigs = content.vridianGigs
    return {
      upcoming: gigs.filter((g) => !g.past).sort(byDateAsc),
      past: gigs.filter((g) => g.past).sort((a, b) => byDateAsc(b, a)),
    }
  }, [content.vridianGigs])

  const onHoverPoster = (poster: DftaPoster | null, x: number, y: number) => {
    if (!poster) {
      setHover(null)
      return
    }
    pos.current = { x, y }
    setHover({ poster, x, y })
  }

  return (
    <section id="gigs" className="relative bg-void px-4 sm:px-[6vw] py-[12vh] overflow-x-clip max-w-[100vw]">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(26,58,26,0.14) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-3xl flex flex-col items-center text-center min-w-0">
        <span className="block font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase text-green-muted mb-4 sm:mb-5">
          Live
        </span>
        <h2
          className="font-display text-white/90 leading-[0.9] mb-10 sm:mb-12"
          style={{ fontSize: 'clamp(36px, 7vw, 92px)' }}
        >
          Gigs
        </h2>

        <div className="w-full min-w-0 border-t border-green-dark">
          {upcoming.length === 0 && past.length === 0 ? (
            <p className="font-mono text-[11px] tracking-widest uppercase text-green-muted py-8 border-b border-green-dark">
              No gigs listed
            </p>
          ) : (
            <>
              {upcoming.map((ev, i) => (
                <GigRow
                  key={ev.date + ev.venue}
                  ev={ev}
                  i={i}
                  onHoverPoster={onHoverPoster}
                />
              ))}

              {past.length > 0 && (
                <>
                  <p className="font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase text-green-dark pt-8 sm:pt-10 pb-3 sm:pb-4">
                    Past
                  </p>
                  {past.map((ev, i) => (
                    <GigRow
                      key={ev.date + ev.venue}
                      ev={ev}
                      i={i}
                      onHoverPoster={() => {}}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Cursor-follow poster — upcoming only, when a matching flyer exists */}
      {hover && (
        <div
          className="pointer-events-none fixed z-[90] hidden md:block"
          style={{
            left: hover.x + 24,
            top: hover.y - 20,
            width: 160,
            transform: 'translateY(-50%)',
          }}
        >
          <div
            className="relative overflow-hidden border border-acid/40 shadow-2xl shadow-black/60"
            style={{ aspectRatio: `${hover.poster.w} / ${hover.poster.h}` }}
          >
            <img
              src={hover.poster.thumb || hover.poster.src}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              draggable={false}
            />
          </div>
          <p className="mt-1.5 font-mono text-[8px] tracking-[0.16em] uppercase text-acid/70">
            {hover.poster.kind}
          </p>
        </div>
      )}
    </section>
  )
}
