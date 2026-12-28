import { useContent } from '../context/ContentContext'
import { safeUrl } from '../lib/safeUrl'
import Tilt from './Tilt'

/**
 * Who he is, straight after the hero: the portrait, a short bio and the two
 * places to listen. The bio text comes from the content (Admin → Social → Bio).
 */
export default function Bio() {
  const { content } = useContent()
  const { artist } = content
  const spotify = safeUrl(artist.spotify)
  const soundcloud = safeUrl(artist.soundcloud)

  return (
    <section id="about" className="relative bg-void px-4 sm:px-[6vw] py-[12vh] overflow-x-clip">
      <div
        className="mx-auto w-full max-w-5xl grid items-center gap-8 md:gap-14
                   grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      >
        <Tilt max={5} className="w-full max-w-[420px] mx-auto md:mx-0" style={{ aspectRatio: '4 / 5' }}>
          <div className="vr-glass relative w-full h-full overflow-hidden">
            <img
              src="/assets/images/artist.png"
              alt="VRIDIAN"
              className="vr-tilt-img absolute inset-0 w-full h-full object-cover object-center"
              decoding="async"
            />
          </div>
        </Tilt>

        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-acid/80 mb-4">
            {artist.realName} · {artist.city}
          </p>
          <h2
            className="font-display text-white leading-[0.92] mb-6"
            style={{ fontSize: 'clamp(40px, 5.6vw, 84px)' }}
          >
            {artist.name}
          </h2>
          <p className="font-body text-white/70 text-base sm:text-[17px] leading-[1.7] max-w-[58ch]">
            {artist.bio || 'Bio coming soon.'}
          </p>

          <div className="flex flex-wrap gap-3 mt-8">
            {spotify && (
              <a href={spotify} target="_blank" rel="noopener noreferrer" className="vr-btn" data-cursor-label="Open">
                Listen on Spotify
              </a>
            )}
            {soundcloud && (
              <a href={soundcloud} target="_blank" rel="noopener noreferrer" className="vr-btn vr-btn--quiet" data-cursor-label="Open">
                SoundCloud
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
