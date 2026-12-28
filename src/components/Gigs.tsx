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
      className={`grid grid-cols-[84px_minmax(0,1fr)_auto] sm:grid-cols-[104px_minmax(0,1fr)_auto] items-center gap-3 sm:gap-6
                  px-4 sm:px-6 py-4 border-b border-white/[0.07] last:border-b-0
                  ${ev.past ? 'opacity-60' : 'opacity-100'}
                  ${poster ? 'cursor-none' : ''}`}
    >
      <span className="font-mono text-[11px] sm:text-xs text-green-muted tabular-nums text-left whitespace-nowrap">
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
        {!ev.past && (
          <span className="font-mono text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-full border border-acid/30 text-acid whitespace-nowrap">
            Upcoming
          </span>
        )}
      </div>
    </motion.div>
  )
}

/** Past dates shown before the visitor asks for the rest. */
const PAST_SHOWN = 3

/** The one thing a visitor wants first: when and where is the next show. */
function NextUp({ gig, booking }: { gig?: Gig; booking: string }) {
  const tickets = gig ? safeUrl(gig.ticketUrl) : undefined

  if (!gig) {
    return (
      <div className="vr-glass w-full px-5 sm:px-8 py-8 sm:py-10 mb-6">
        <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-4">
          Next up
        </p>
        <p
          className="font-display text-white/85 leading-[0.95]"
          style={{ fontSize: 'clamp(26px, 3.6vw, 46px)' }}
        >
          Next date to be announced
        </p>
        {booking && (
          <a
            href={`mailto:${booking}`}
            data-cursor-label="Write"
            className="inline-block mt-5 font-mono text-[10px] tracking-[0.2em] uppercase
                       text-white/60 hover:text-acid border-b border-white/25 hover:border-acid
                       pb-1 transition-colors break-all"
          >
            Bookings — {booking} ↗
          </a>
        )}
      </div>
    )
  }

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7 }}
      className="vr-glass vr-glass--lit w-full px-5 sm:px-8 py-7 sm:py-9 mb-6
                 grid grid-cols-1 sm:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-5 sm:gap-8 text-left"
    >
      <div>
        <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-2">
          Next up
        </p>
        <p
          className="font-display text-acid leading-none tabular-nums whitespace-nowrap"
          style={{ fontSize: 'clamp(30px, 3.8vw, 52px)' }}
        >
          {formatGigDate(gig.date)}
        </p>
      </div>
      <div className="min-w-0">
        <p
          className="font-display text-white/95 leading-[0.95]"
          style={{ fontSize: 'clamp(24px, 3vw, 40px)' }}
        >
          {gig.artists}
        </p>
        <p className="font-mono text-[11px] tracking-[0.06em] text-white/50 mt-2">
          {gig.venue}
          {gig.time ? ` — ${gig.time}` : ''}
        </p>
      </div>
      {tickets && (
        <a
          href={tickets}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-label="Open"
          className="vr-btn justify-self-start sm:justify-self-end"
        >
          Get tickets
        </a>
      )}
    </motion.div>
  )
}

export default function Gigs() {
  const { content } = useContent()
  const [hover, setHover] = useState<{ poster: DftaPoster; x: number; y: number } | null>(null)
  const pos = useRef({ x: 0, y: 0 })
  const [showAllPast, setShowAllPast] = useState(false)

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
        <span className="block font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase text-acid/70 mb-4 sm:mb-5">
          Dates
        </span>
        <h2
          className="font-display text-white/90 leading-[0.9] mb-10 sm:mb-12"
          style={{ fontSize: 'clamp(36px, 7vw, 92px)' }}
        >
          Gigs
        </h2>

        <NextUp gig={upcoming[0]} booking={content.artist.booking} />

        <div className="vr-glass w-full min-w-0 overflow-hidden">
          {upcoming.length === 0 && past.length === 0 ? (
            <p className="font-mono text-[11px] tracking-widest uppercase text-green-muted py-8">
              No gigs listed
            </p>
          ) : (
            <>
              {/* The first date is shown above, in the Next up block. */}
              {upcoming.slice(1).map((ev, i) => (
                <GigRow
                  key={ev.date + ev.venue}
                  ev={ev}
                  i={i}
                  onHoverPoster={onHoverPoster}
                />
              ))}

              {past.length > 0 && (
                <>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/35 text-left px-4 sm:px-6 pt-5 pb-2">
                    Past dates
                  </p>
                  {(showAllPast ? past : past.slice(0, PAST_SHOWN)).map((ev, i) => (
                    <GigRow
                      key={ev.date + ev.venue}
                      ev={ev}
                      i={i}
                      onHoverPoster={() => {}}
                    />
                  ))}
                  {past.length > PAST_SHOWN && (
                    <button
                      type="button"
                      onClick={() => setShowAllPast((v) => !v)}
                      aria-expanded={showAllPast}
                      className="w-full px-4 sm:px-6 py-4 border-t border-white/[0.07] text-left
                                 font-mono text-[10px] tracking-[0.18em] uppercase
                                 text-white/50 hover:text-acid transition-colors"
                    >
                      {showAllPast ? 'Show fewer' : `Show all ${past.length} past dates`}
                    </button>
                  )}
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
