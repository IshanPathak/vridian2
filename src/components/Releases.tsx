import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useContent } from '../context/ContentContext'
import { getReleaseUrl } from '../lib/musicLinks'
import ReleaseCover from './ReleaseCover'
import type { Release } from '../types/content'

function ReleaseCard({ release, index }: { release: Release; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null)

  const onMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const r = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    cardRef.current.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(8px)`
  }

  const onLeave = () => {
    if (!cardRef.current) return
    cardRef.current.style.transform = 'perspective(800px) rotateY(0) rotateX(0) translateZ(0)'
  }

  const link = getReleaseUrl(release)

  return (
    <motion.article
      ref={cardRef}
      initial={{ y: 32, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      data-hover
      className="group relative aspect-[3/4] border border-green-dark bg-void overflow-hidden cursor-pointer transition-[border-color,box-shadow] duration-300 hover:border-acid hover:shadow-[0_0_30px_rgba(127,255,0,0.08)]"
      style={{ transformStyle: 'preserve-3d', transition: 'transform 0.2s ease, border-color 0.3s, box-shadow 0.3s' }}
      onClick={() => window.open(link, '_blank', 'noopener,noreferrer')}
    >
      <ReleaseCover title={release.title} index={index} imageUrl={release.imageUrl} />

      <span className="absolute top-4 right-4 z-10 font-mono text-[9px] tracking-widest uppercase px-2 py-1 border border-green-muted/40 text-green-muted bg-void/70 backdrop-blur-sm group-hover:border-acid group-hover:text-acid transition-colors">
        {release.type}
      </span>

      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-void via-void/95 to-transparent pt-20 pb-5 px-5">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-green-muted mb-2">
          {release.label}
          <span className="text-white/30 mx-2">·</span>
          {release.year}
        </p>
        <h3 className="font-display text-[clamp(28px,4vw,36px)] leading-none tracking-wide text-white group-hover:text-acid transition-colors duration-300">
          {release.title}
        </h3>
        {release.collab && (
          <p className="font-mono text-[10px] text-amber mt-2 tracking-wide">{release.collab}</p>
        )}
        <div className="mt-4 flex items-center justify-between border-t border-green-dark/80 pt-3 group-hover:border-acid/30 transition-colors">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-green-muted group-hover:text-acid transition-colors">
            Listen ↗
          </span>
          <span className="font-mono text-[9px] tracking-widest uppercase text-green-dark group-hover:text-green-muted transition-colors">
            {release.type}
          </span>
        </div>
      </div>
    </motion.article>
  )
}

export default function Releases() {
  const { content } = useContent()
  const { artist, releases } = content

  return (
    <section id="releases" className="bg-deep px-[8vw] pt-[15vh] pb-[10vh]">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
        <div>
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-acid mb-3">
            Discography
          </span>
          <h2 className="font-display text-white leading-[0.9]" style={{ fontSize: 'clamp(40px, 6vw, 90px)' }}>
            Music
          </h2>
          <p className="font-mono text-[11px] text-green-muted mt-4 max-w-md tracking-wide">
            Releases &amp; records — click any card to listen
          </p>
        </div>
        <a
          href={artist.bandcamp}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-[10px] tracking-widest uppercase text-green-muted hover:text-acid transition-colors border border-green-dark hover:border-acid px-4 py-2 self-start"
        >
          All on Bandcamp ↗
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
        {releases.map((r, i) => (
          <ReleaseCard key={r.title} release={r} index={i} />
        ))}
      </div>
    </section>
  )
}
