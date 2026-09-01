import { useState } from 'react'
import { useContent } from '../context/ContentContext'
import { canEmbed, SOUNDCLOUD } from '../lib/mediaEmbeds'
import type { MixLink } from '../types/content'
import MediaEmbed from './MediaEmbed'
import MixCard from './MixCard'
import MixPlayerModal from './MixPlayerModal'

export default function Mixes() {
  const { content } = useContent()
  const { artist, mixes } = content
  const [activeMix, setActiveMix] = useState<MixLink | null>(null)

  const openMix = (mix: MixLink) => {
    if (!canEmbed(mix.href)) {
      window.open(mix.href, '_blank', 'noopener,noreferrer')
      return
    }
    setActiveMix(mix)
  }

  return (
    <section className="relative bg-void overflow-hidden pb-[12vh] pt-8">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 30% 50%, rgba(26,58,26,0.12) 0%, transparent 60%)',
        }}
      />

      <MixPlayerModal mix={activeMix} onClose={() => setActiveMix(null)} />

      <div className="relative z-10 px-[5vw] sm:px-[6vw] w-full max-w-5xl mx-auto flex flex-col items-center text-center">
        <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-green-muted mb-4">
          Mixes
        </span>
        <h2
          className="font-display text-white/90 leading-[0.9] mb-4"
          style={{ fontSize: 'clamp(38px, 7vw, 92px)' }}
        >
          Mixes
        </h2>
        <p className="font-mono text-[11px] text-green-muted tracking-wide mb-10 max-w-xl">
          Podcasts, DJ sets &amp; live recordings —{' '}
          <a href={artist.soundcloud} target="_blank" rel="noreferrer" className="text-acid hover:underline">
            SoundCloud
          </a>
          {' · '}
          <a href={artist.linktree} target="_blank" rel="noreferrer" className="text-acid hover:underline">
            Linktree
          </a>
        </p>

        <div className="mb-12 w-full">
          <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-green-muted mb-3">
            Full archive — SoundCloud playlist
          </p>
          <MediaEmbed
            url={SOUNDCLOUD.playlists.podcastsMixes}
            title="Vridian podcasts and mixes on SoundCloud"
            visual
            height={380}
          />
        </div>

        <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-green-muted mb-5">
          Sets &amp; recordings
        </p>

        <div
          className="grid gap-5 w-full justify-center"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))' }}
        >
          {mixes.map((mix) => (
            <MixCard
              key={`${mix.title}-${mix.href}`}
              mix={mix}
              active={activeMix?.href === mix.href}
              onSelect={() => openMix(mix)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
