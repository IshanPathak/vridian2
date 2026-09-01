import { motion } from 'framer-motion'
import { useContent } from '../context/ContentContext'
import { safeUrl } from '../lib/safeUrl'
import SocialIcon from './SocialIcon'

export default function Social() {
  const { content } = useContent()
  const { artist, socialLinks, posts } = content

  return (
    <section id="social" className="relative min-h-screen bg-deep flex flex-col">
      <div className="flex-1 px-[5vw] sm:px-[6vw] pt-[14vh] pb-20 flex flex-col items-center justify-center text-center">
        <div className="w-full max-w-2xl flex flex-col items-center">
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-green-muted mb-5">
            Connect
          </span>

          <motion.h2
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-white/90 leading-[0.9] mb-12"
            style={{ fontSize: 'clamp(44px, 7.5vw, 100px)' }}
          >
            Social
          </motion.h2>

          {posts.length > 0 && (
            <div className="mb-14 space-y-6 w-full">
              {posts.map((post) => (
                <div key={post.id} className="border-l-2 border-acid-dim pl-4 text-left">
                  <p className="font-body text-white/80 text-sm">{post.title}</p>
                  {post.body && <p className="font-body text-white/50 text-sm mt-2">{post.body}</p>}
                  {safeUrl(post.url) && (
                    <a
                      href={safeUrl(post.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[9px] text-acid mt-2 inline-block"
                    >
                      Read more ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10 mb-14 w-full">
            {[
              { type: 'General', email: artist.email },
              { type: 'Bookings & Management', email: artist.booking },
            ].map((c) => (
              <motion.div
                key={c.type}
                initial={{ y: 16, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7 }}
                className="flex flex-col items-center"
              >
                <span className="block font-mono text-[9px] tracking-[0.25em] uppercase text-green-muted mb-2">
                  {c.type}
                </span>
                <a
                  href={`mailto:${c.email}`}
                  className="font-body text-white/85 hover:text-acid transition-colors border-b border-green-dark pb-1 hover:border-acid break-all"
                  style={{ fontSize: 'clamp(13px, 1.2vw, 17px)' }}
                >
                  {c.email}
                </a>
              </motion.div>
            ))}
          </div>

          <div
            className="grid gap-3 w-full justify-center"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(150px, 100%), 1fr))' }}
          >
            {socialLinks.map((l) => {
              const href = safeUrl(l.href)
              if (!href) return null
              return (
                <a
                  key={l.label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="Open"
                  className="group relative flex items-center gap-3 px-4 py-4 overflow-hidden
                             border border-green-dark hover:border-acid
                             font-mono text-[9px] tracking-[0.2em] uppercase
                             text-green-muted hover:text-acid
                             transition-colors duration-300"
                >
                  {/* wash that sweeps in from the left on hover */}
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-left scale-x-0 group-hover:scale-x-100
                               transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ background: 'rgba(127,255,0,0.07)' }}
                  />
                  {/* acid corner tick */}
                  <span
                    aria-hidden
                    className="absolute top-0 left-0 w-0 h-px bg-acid
                               group-hover:w-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  />

                  <SocialIcon
                    label={l.label}
                    className="relative opacity-60 group-hover:opacity-100
                               transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]
                               group-hover:-translate-y-px"
                  />
                  <span className="relative flex-1 text-left">{l.label}</span>
                  <span
                    aria-hidden
                    className="relative text-[10px] opacity-0 -translate-x-1
                               group-hover:opacity-100 group-hover:translate-x-0
                               transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  >
                    ↗
                  </span>
                </a>
              )
            })}
          </div>
        </div>
      </div>

      <footer
        className="border-t border-green-dark px-[5vw] sm:px-[6vw] py-6 flex flex-col sm:flex-row items-center justify-between gap-3
                   font-mono text-[10px] tracking-widest uppercase text-green-dark text-center"
      >
        <span>© 2025 VRIDIAN — All Rights Reserved</span>
        <span>{artist.city}</span>
      </footer>
    </section>
  )
}
