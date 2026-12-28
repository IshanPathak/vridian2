import { useState } from 'react'
import { canEmbed, youTubeStartLabel } from '../lib/mediaEmbeds'
import type { MixLink } from '../types/content'
import Tilt from './Tilt'

interface Props {
  mix: MixLink
  active: boolean
  onSelect: () => void
  /** Position in the grid. Staggers the entrance. */
  index?: number
}

export default function MixCard({ mix, active, onSelect, index = 0 }: Props) {
  const [imgFailed, setImgFailed] = useState(false)
  const timestamp = youTubeStartLabel(mix.href)
  const embeddable = canEmbed(mix.href)

  return (
    <article className="group">
      <Tilt delay={(index % 4) * 0.08}>
        <button
          type="button"
          onClick={onSelect}
          className={`w-full text-left border rounded-2xl overflow-hidden transition-all duration-300
            ${active
              ? 'border-acid shadow-[0_0_24px_rgba(127,255,0,0.12)]'
              : 'border-white/10 hover:border-acid/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
            }`}
        >
          <div className="relative aspect-square bg-deep overflow-hidden">
            {mix.imageUrl && !imgFailed ? (
              <img
                src={mix.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed(true)}
                className="vr-tilt-img absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #1a3a1a 0%, #050805 70%)',
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-transparent" />

            {mix.type && (
              <span className="absolute top-3 right-3 font-mono text-[8px] tracking-widest uppercase px-2 py-1 border border-green-muted/40 text-green-muted bg-void/70 backdrop-blur-sm">
                {mix.type}
              </span>
            )}

            {timestamp && (
              <span className="absolute top-3 left-3 font-mono text-[8px] tracking-widest uppercase px-2 py-1 bg-void/70 text-acid border border-acid/30">
                @ {timestamp}
              </span>
            )}

            <div className="vr-tilt-float absolute inset-x-0 bottom-0 p-4">
              <p className="font-body text-sm text-white/90 leading-snug line-clamp-3 group-hover:text-acid transition-colors">
                {mix.title}
              </p>
              <p className="font-mono text-[8px] tracking-widest uppercase text-green-muted mt-2">
                {active ? 'Now playing' : embeddable ? 'Tap to play' : 'Open link ↗'}
              </p>
            </div>
          </div>
        </button>
      </Tilt>
    </article>
  )
}
