import { motion } from 'framer-motion'
import { useContent } from '../context/ContentContext'

export default function Gigs() {
  const { content } = useContent()
  const gigs = content.vridianGigs

  return (
    <section id="gigs" className="relative min-h-[70vh] bg-void px-[8vw] py-[12vh]">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 20% 50%, rgba(26,58,26,0.12) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 max-w-3xl">
        <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-green-muted mb-6">
          Live
        </span>
        <h2
          className="font-display text-white/90 leading-[0.9] mb-12"
          style={{ fontSize: 'clamp(40px, 6vw, 90px)' }}
        >
          Gigs
        </h2>

        <div className="space-y-0">
          {gigs.length === 0 ? (
            <p className="font-mono text-[11px] tracking-widest uppercase text-green-muted py-8 border-t border-b border-green-dark">
              No upcoming gigs
            </p>
          ) : (
            gigs.map((ev, i) => (
              <motion.div
                key={ev.date + ev.venue}
                initial={{ y: 20 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.1, duration: 0.7 }}
                className={`flex items-center gap-6 py-5 border-b border-green-dark transition-colors duration-300 hover:border-acid-dim
                            ${ev.past ? 'opacity-40' : 'opacity-100'}
                            ${i === 0 ? 'border-t border-green-dark' : ''}`}
              >
                <span className="font-mono text-xs text-green-muted min-w-[72px]">{ev.date}</span>
                <div className="flex-1">
                  <p className="font-body font-semibold text-sm tracking-wide text-white/90">{ev.artists}</p>
                  <p className="font-mono text-[10px] text-green-muted mt-0.5">
                    {ev.venue}
                    {ev.time ? ` — ${ev.time}` : ''}
                  </p>
                </div>
                <span
                  className={`font-mono text-[9px] tracking-widest uppercase px-2 py-1 border
                                  ${
                                    ev.past
                                      ? 'text-green-dark border-green-dark/40'
                                      : 'text-acid border-acid/30'
                                  }`}
                >
                  {ev.past ? 'Past' : 'Upcoming'}
                </span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
