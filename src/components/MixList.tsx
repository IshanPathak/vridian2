import { useState } from 'react'
import { useContent } from '../context/ContentContext'
import { canEmbed } from '../lib/mediaEmbeds'
import MixCard from './MixCard'
import MixPlayerModal from './MixPlayerModal'
import type { MixLink } from '../types/content'

/**
 * Mixes as cards — the grid reflows as the list grows, which it will.
 */
export default function MixList() {
  const { content } = useContent()
  const { artist, mixes } = content
  const [activeMix, setActiveMix] = useState<MixLink | null>(null)

  const open = (mix: MixLink) => {
    if (!canEmbed(mix.href)) {
      window.open(mix.href, '_blank', 'noopener,noreferrer')
      return
    }
    setActiveMix(mix)
  }

  return (
    <section id="mixes" className="relative bg-void px-[6vw] pt-[14vh] pb-[16vh]">
      <MixPlayerModal mix={activeMix} onClose={() => setActiveMix(null)} />

      <div className="flex items-end justify-between gap-6 flex-wrap mb-12">
        <div>
          <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-5">
            03 ———— Sets
          </p>
          <h2
            className="font-display text-white/95 leading-[0.9] tracking-tight"
            style={{ fontSize: 'clamp(40px, 6.6vw, 104px)' }}
          >
            Mixes
          </h2>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/35 tabular-nums">
            {mixes.length} recordings
          </p>
          <a
            href={artist.soundcloud}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Open"
            className="inline-block mt-3 font-mono text-[10px] tracking-[0.2em] uppercase
                       text-white/60 hover:text-acid border-b border-white/25 hover:border-acid
                       pb-1 transition-colors"
          >
            Full archive on SoundCloud ↗
          </a>
        </div>
      </div>

      <div
        className="grid gap-5"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))' }}
      >
        {mixes.map((mix, i) => (
          <div key={`${mix.title}-${mix.href}`} data-cursor-label={canEmbed(mix.href) ? 'Play' : 'Open'}>
            <MixCard
              mix={mix}
              index={i}
              active={activeMix?.href === mix.href}
              onSelect={() => open(mix)}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
