import { motion } from 'framer-motion'
import { useContent } from '../context/ContentContext'
import DftaHero from '../components/DftaHero'

interface Props {
  isMobile: boolean
}

export default function DftaPage({ isMobile }: Props) {
  const { content } = useContent()
  const gigs = content.dftaGigs

  return (
    <div className="relative bg-dfta-bg">
      <DftaHero isMobile={isMobile} />

      <div
        className="relative z-10 -mt-24 pt-32 pb-24 px-[8vw]"
        style={{
          background: 'linear-gradient(to bottom, transparent 0%, #0f0a05 12%, #0f0a05 100%)',
        }}
      >
        <div id="dfta-gigs" className="max-w-3xl">
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-amber/50 mb-4">
            Events
          </span>
          <h2
            className="font-display leading-[0.9] mb-12"
            style={{
              fontSize: 'clamp(48px, 8vw, 100px)',
              color: '#e05a1a',
              textShadow: '0 0 30px rgba(224,90,26,0.15)',
            }}
          >
            Gigs
          </h2>

          {gigs.length === 0 ? (
            <p className="font-mono text-[11px] tracking-widest uppercase text-amber/40 py-10 px-5 border border-dfta-warm/40">
              No gigs listed
            </p>
          ) : (
            <div className="space-y-3">
              {gigs.map((ev, i) => (
                <motion.article
                  key={ev.date + ev.venue}
                  initial={{ y: 16, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: i * 0.06, duration: 0.6 }}
                  className={`flex items-center gap-5 sm:gap-8 p-5 sm:p-6 border border-dfta-warm/50 bg-dfta-bg/80 backdrop-blur-sm
                              transition-colors duration-300 hover:border-dfta-orange/60
                              ${ev.past ? 'opacity-45' : ''}`}
                >
                  <time className="font-mono text-xs sm:text-sm text-amber shrink-0 min-w-[68px] sm:min-w-[80px]">
                    {ev.date}
                  </time>
                  <div className="flex-1 min-w-0">
                    <p className="font-body font-semibold text-sm sm:text-base tracking-wide text-white/90">
                      {ev.artists}
                    </p>
                    <p className="font-mono text-[10px] text-amber/50 mt-1 truncate">
                      {ev.venue}
                      {ev.time ? ` · ${ev.time}` : ''}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-[8px] sm:text-[9px] tracking-widest uppercase px-2.5 py-1 border shrink-0
                                ${
                                  ev.past
                                    ? 'text-amber/30 border-amber/15'
                                    : 'text-dfta-orange border-dfta-orange/50'
                                }`}
                  >
                    {ev.past ? 'Past' : 'Upcoming'}
                  </span>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
